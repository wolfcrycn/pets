import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import crypto from "node:crypto";
import { clearSession, isAuthenticated, requireAdmin, setSession } from "./auth";
import { getSupabase, HttpError, isAdminConfigured, isSupabaseConfigured, storageBucket } from "./supabase";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024,
    files: 8,
  },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      callback(new HttpError(400, "只能上传图片文件"));
      return;
    }
    callback(null, true);
  },
});

const asyncRoute =
  (handler: (req: Request, res: Response, next: NextFunction) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    void handler(req, res, next).catch(next);
  };

const cleanText = (value: unknown, maxLength = 800) =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

const requiredText = (body: Record<string, unknown>, key: string, label: string, maxLength = 800) => {
  const value = cleanText(body[key], maxLength);
  if (!value) {
    throw new HttpError(400, `请填写${label}`);
  }
  return value;
};

const numberValue = (value: unknown, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const textList = (value: unknown) => {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanText(item, 120))
    .filter(Boolean);
};

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function mapCat(row: Record<string, any>) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    englishName: row.english_name,
    displayName: row.english_name ? `${row.name} (${row.english_name})` : row.name,
    ageLabel: row.age_label,
    ageMonths: row.age_months,
    breed: row.breed,
    sex: row.sex,
    size: row.size,
    coatColor: row.coat_color,
    distanceKm: Number(row.distance_km ?? 0),
    imageUrl: row.image_url,
    galleryUrls: row.gallery_urls ?? [],
    traits: row.traits ?? [],
    tags: row.tags ?? [],
    requirements: row.requirements ?? [],
    bio: row.bio,
    status: row.status,
    featured: Boolean(row.featured),
    displayOrder: row.display_order,
    createdAt: row.created_at,
  };
}

function mapApplication(row: Record<string, any>) {
  const cat = row.cats;
  const profile = row.profiles;

  return {
    id: row.id,
    status: row.status,
    applicantName: row.applicant_name,
    phone: row.phone,
    address: row.address,
    housingType: row.housing_type,
    otherPets: Boolean(row.other_pets),
    homeSize: row.home_size,
    enclosedBalcony: Boolean(row.enclosed_balcony),
    experience: row.experience,
    commitmentAccepted: Boolean(row.commitment_accepted),
    createdAt: row.created_at,
    cat: cat
      ? {
          id: cat.id,
          slug: cat.slug,
          name: cat.name,
          englishName: cat.english_name,
          status: cat.status,
          imageUrl: cat.image_url,
        }
      : null,
    profile: profile
      ? {
          id: profile.id,
          displayName: profile.display_name,
          avatarUrl: profile.avatar_url,
        }
      : null,
  };
}

async function getApplication(id: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("adoption_applications")
    .select("*, cats(id, slug, name, english_name, status, image_url), profiles(id, display_name, avatar_url)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new HttpError(500, error.message);
  if (!data) throw new HttpError(404, "没有找到这条领养申请");

  return data as Record<string, any>;
}

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    supabaseConfigured: isSupabaseConfigured(),
    adminConfigured: isAdminConfigured(),
    storageBucket,
  });
});

router.post(
  "/login",
  asyncRoute(async (req, res) => {
    const password = cleanText((req.body as Record<string, unknown>).password, 200);
    if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_COOKIE_SECRET) {
      throw new HttpError(500, "管理员登录未配置。请设置 ADMIN_PASSWORD 和 ADMIN_COOKIE_SECRET。");
    }

    if (!password || password !== process.env.ADMIN_PASSWORD) {
      throw new HttpError(401, "管理员密码不正确");
    }

    setSession(res);
    res.json({ authenticated: true });
  }),
);

router.post("/logout", (_req, res) => {
  clearSession(res);
  res.json({ authenticated: false });
});

router.get("/session", (req, res) => {
  res.json({
    authenticated: isAuthenticated(req),
    supabaseConfigured: isSupabaseConfigured(),
    adminConfigured: isAdminConfigured(),
  });
});

router.use(requireAdmin);

router.get(
  "/pets",
  asyncRoute(async (_req, res) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("cats")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw new HttpError(500, error.message);

    res.json({ pets: (data ?? []).map((row) => mapCat(row as Record<string, any>)) });
  }),
);

router.post(
  "/pets",
  asyncRoute(async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const slug = requiredText(body, "slug", "URL 标识", 80).toLowerCase();
    if (!slugPattern.test(slug)) {
      throw new HttpError(400, "URL 标识只能包含小写字母、数字和中划线");
    }

    const imageUrls = textList(body.galleryUrls);
    const imageUrl = cleanText(body.imageUrl, 1000) || imageUrls[0];
    if (!imageUrl) {
      throw new HttpError(400, "请至少上传一张宠物图片");
    }

    const payload = {
      slug,
      name: requiredText(body, "name", "中文名", 80),
      english_name: cleanText(body.englishName, 80) || null,
      age_label: requiredText(body, "ageLabel", "年龄展示", 40),
      age_months: Math.max(0, Math.round(numberValue(body.ageMonths))),
      breed: requiredText(body, "breed", "品种", 100),
      sex: ["female", "male", "unknown"].includes(cleanText(body.sex, 20)) ? cleanText(body.sex, 20) : "unknown",
      size: requiredText(body, "size", "体型", 40),
      coat_color: requiredText(body, "coatColor", "花色", 80),
      distance_km: Math.max(0, numberValue(body.distanceKm)),
      image_url: imageUrl,
      gallery_urls: imageUrls.length > 0 ? imageUrls : [imageUrl],
      traits: textList(body.traits),
      tags: textList(body.tags),
      requirements: textList(body.requirements),
      bio: requiredText(body, "bio", "简介", 2000),
      status: ["available", "pending", "adopted"].includes(cleanText(body.status, 20))
        ? cleanText(body.status, 20)
        : "available",
      featured: body.featured === true,
      display_order: Math.round(numberValue(body.displayOrder)),
    };

    const supabase = getSupabase();
    const { data, error } = await supabase.from("cats").insert(payload).select("*").single();

    if (error) throw new HttpError(500, error.message);

    res.status(201).json({ pet: mapCat(data as Record<string, any>) });
  }),
);

router.post(
  "/uploads",
  upload.array("images", 8),
  asyncRoute(async (req, res) => {
    const files = req.files as Express.Multer.File[] | undefined;
    if (!files || files.length === 0) {
      throw new HttpError(400, "请选择要上传的图片");
    }

    const supabase = getSupabase();
    const urls: string[] = [];

    for (const file of files) {
      const extension = file.originalname.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const objectPath = `cats/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage.from(storageBucket).upload(objectPath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

      if (error) throw new HttpError(500, error.message);

      const { data } = supabase.storage.from(storageBucket).getPublicUrl(objectPath);
      urls.push(data.publicUrl);
    }

    res.status(201).json({ urls });
  }),
);

router.get(
  "/applications",
  asyncRoute(async (_req, res) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("adoption_applications")
      .select("*, cats(id, slug, name, english_name, status, image_url), profiles(id, display_name, avatar_url)")
      .order("created_at", { ascending: false });

    if (error) throw new HttpError(500, error.message);

    res.json({ applications: (data ?? []).map((row) => mapApplication(row as Record<string, any>)) });
  }),
);

router.post(
  "/applications/:id/review",
  asyncRoute(async (req, res) => {
    const supabase = getSupabase();
    const application = await getApplication(req.params.id);
    const { data, error } = await supabase
      .from("adoption_applications")
      .update({ status: "reviewing" })
      .eq("id", application.id)
      .select("*, cats(id, slug, name, english_name, status, image_url), profiles(id, display_name, avatar_url)")
      .single();

    if (error) throw new HttpError(500, error.message);

    res.json({ application: mapApplication(data as Record<string, any>) });
  }),
);

router.post(
  "/applications/:id/approve",
  asyncRoute(async (req, res) => {
    const supabase = getSupabase();
    const application = await getApplication(req.params.id);
    const catName = application.cats?.name || "猫咪";

    const { error } = await supabase
      .from("adoption_applications")
      .update({ status: "approved" })
      .eq("id", application.id)
      .select("id")
      .single();

    if (error) throw new HttpError(500, error.message);

    const catUpdate = await supabase.from("cats").update({ status: "adopted" }).eq("id", application.cat_id);
    if (catUpdate.error) throw new HttpError(500, catUpdate.error.message);

    const message = await supabase.from("messages").insert({
      profile_id: application.profile_id,
      cat_id: application.cat_id,
      title: `${catName} 的领养申请已通过`,
      body: "恭喜！救助人已经通过你的领养申请。请留意后续交接和回访安排。",
      sender_name: "心与胡须管理后台",
    });
    if (message.error) throw new HttpError(500, message.error.message);

    const freshApplication = await getApplication(req.params.id);
    res.json({ application: mapApplication(freshApplication) });
  }),
);

router.post(
  "/applications/:id/reject",
  asyncRoute(async (req, res) => {
    const supabase = getSupabase();
    const application = await getApplication(req.params.id);
    const body = req.body as Record<string, unknown>;
    const reason = cleanText(body.reason, 500);
    const catName = application.cats?.name || "猫咪";

    const { data, error } = await supabase
      .from("adoption_applications")
      .update({ status: "rejected" })
      .eq("id", application.id)
      .select("*, cats(id, slug, name, english_name, status, image_url), profiles(id, display_name, avatar_url)")
      .single();

    if (error) throw new HttpError(500, error.message);

    const message = await supabase.from("messages").insert({
      profile_id: application.profile_id,
      cat_id: application.cat_id,
      title: `${catName} 的领养申请未通过`,
      body: reason || "很遗憾，这次申请暂未通过。你仍然可以继续了解其他正在等待家庭的猫咪。",
      sender_name: "心与胡须管理后台",
    });
    if (message.error) throw new HttpError(500, message.error.message);

    res.json({ application: mapApplication(data as Record<string, any>) });
  }),
);

export default router;
