import { Router, type NextFunction, type Request, type Response } from "express";
import { defaultProfileId, getSupabase, HttpError, isSupabaseConfigured } from "./supabase";

const router = Router();

const asyncRoute =
  (handler: (req: Request, res: Response, next: NextFunction) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    void handler(req, res, next).catch(next);
  };

const cleanText = (value: unknown) =>
  typeof value === "string" ? value.trim().slice(0, 500) : "";

const requireText = (body: Record<string, unknown>, key: string, label: string) => {
  const value = cleanText(body[key]);
  if (!value) {
    throw new HttpError(400, `请填写${label}`);
  }
  return value;
};

const requireBoolean = (body: Record<string, unknown>, key: string, label: string) => {
  if (typeof body[key] !== "boolean") {
    throw new HttpError(400, `请选择${label}`);
  }
  return body[key] as boolean;
};

function mapCat(row: any) {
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
    sexLabel: row.sex === "female" ? "♀" : row.sex === "male" ? "♂" : "未知",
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
  };
}

function mapStory(row: any) {
  return {
    id: row.id,
    title: row.title,
    excerpt: row.excerpt,
    catName: row.cat_name,
    imageUrl: row.image_url,
    adopterName: row.adopter_name,
    adopterAvatarUrl: row.adopter_avatar_url,
    adoptedAt: row.adopted_at,
  };
}

function mapProfile(row: any, favoriteCount = 0, applicationCount = 0) {
  return {
    id: row.id,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    bio: row.bio,
    verified: Boolean(row.verified),
    donationTotal: Number(row.donation_total ?? 0),
    favoriteCount,
    applicationCount,
  };
}

function mapMessage(row: any) {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    senderName: row.sender_name,
    read: Boolean(row.read),
    createdAt: row.created_at,
    cat: row.cats ? { slug: row.cats.slug, name: row.cats.name } : null,
  };
}

function mapApplication(row: any) {
  return {
    id: row.id,
    status: row.status,
    applicantName: row.applicant_name,
    phone: row.phone,
    createdAt: row.created_at,
  };
}

async function getCatBySlug(slug: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase.from("cats").select("*").eq("slug", slug).maybeSingle();

  if (error) {
    throw new HttpError(500, error.message);
  }

  if (!data) {
    throw new HttpError(404, "没有找到这只猫咪");
  }

  return data;
}

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    supabaseConfigured: isSupabaseConfigured(),
  });
});

router.get(
  "/home",
  asyncRoute(async (_req, res) => {
    const supabase = getSupabase();
    const [catsResult, storyResult] = await Promise.all([
      supabase
        .from("cats")
        .select("*")
        .eq("status", "available")
        .eq("featured", true)
        .order("display_order", { ascending: true })
        .limit(6),
      supabase
        .from("success_stories")
        .select("*")
        .order("published_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (catsResult.error) {
      throw new HttpError(500, catsResult.error.message);
    }
    if (storyResult.error) {
      throw new HttpError(500, storyResult.error.message);
    }

    res.json({
      featuredCats: (catsResult.data ?? []).map(mapCat),
      story: storyResult.data ? mapStory(storyResult.data) : null,
    });
  }),
);

router.get(
  "/cats",
  asyncRoute(async (req, res) => {
    const supabase = getSupabase();
    const category = cleanText(req.query.category);
    const search = cleanText(req.query.q).replace(/[(),]/g, "");

    let query = supabase.from("cats").select("*").eq("status", "available");

    if (category === "kitten") {
      query = query.lte("age_months", 12);
    } else if (category === "senior") {
      query = query.gte("age_months", 84);
    } else if (category === "special-care") {
      query = query.contains("traits", ["特殊照顾"]);
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,english_name.ilike.%${search}%,breed.ilike.%${search}%`);
    }

    query =
      category === "nearby"
        ? query.order("distance_km", { ascending: true })
        : query.order("display_order", { ascending: true });

    const { data, error } = await query.limit(40);

    if (error) {
      throw new HttpError(500, error.message);
    }

    res.json({ cats: (data ?? []).map(mapCat) });
  }),
);

router.get(
  "/cats/:slug",
  asyncRoute(async (req, res) => {
    const supabase = getSupabase();
    const cat = await getCatBySlug(req.params.slug);
    const { data: favorite, error } = await supabase
      .from("favorites")
      .select("id")
      .eq("profile_id", defaultProfileId)
      .eq("cat_id", cat.id)
      .maybeSingle();

    if (error) {
      throw new HttpError(500, error.message);
    }

    res.json({ cat: { ...mapCat(cat), favorited: Boolean(favorite) } });
  }),
);

router.post(
  "/cats/:slug/favorite",
  asyncRoute(async (req, res) => {
    const supabase = getSupabase();
    const cat = await getCatBySlug(req.params.slug);
    const { data: existing, error: existingError } = await supabase
      .from("favorites")
      .select("id")
      .eq("profile_id", defaultProfileId)
      .eq("cat_id", cat.id)
      .maybeSingle();

    if (existingError) {
      throw new HttpError(500, existingError.message);
    }

    if (existing) {
      const { error } = await supabase.from("favorites").delete().eq("id", existing.id);
      if (error) {
        throw new HttpError(500, error.message);
      }
      res.json({ favorited: false });
      return;
    }

    const { error } = await supabase
      .from("favorites")
      .insert({ profile_id: defaultProfileId, cat_id: cat.id });

    if (error) {
      throw new HttpError(500, error.message);
    }

    res.status(201).json({ favorited: true });
  }),
);

router.post(
  "/cats/:slug/contact",
  asyncRoute(async (req, res) => {
    const supabase = getSupabase();
    const cat = await getCatBySlug(req.params.slug);
    const { data, error } = await supabase
      .from("messages")
      .insert({
        profile_id: defaultProfileId,
        cat_id: cat.id,
        title: `已联系 ${cat.name} 的救助人`,
        body: "我们已经把你的联系意向发送给救助人。对方回复后，消息会出现在这里。",
        sender_name: "心与胡须团队",
      })
      .select("*, cats(slug, name)")
      .single();

    if (error) {
      throw new HttpError(500, error.message);
    }

    res.status(201).json({ message: mapMessage(data) });
  }),
);

router.get(
  "/profile",
  asyncRoute(async (_req, res) => {
    const supabase = getSupabase();
    const [profileResult, favoriteResult, applicationResult] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", defaultProfileId).maybeSingle(),
      supabase
        .from("favorites")
        .select("id", { count: "exact", head: true })
        .eq("profile_id", defaultProfileId),
      supabase
        .from("adoption_applications")
        .select("id", { count: "exact", head: true })
        .eq("profile_id", defaultProfileId),
    ]);

    if (profileResult.error) {
      throw new HttpError(500, profileResult.error.message);
    }
    if (!profileResult.data) {
      throw new HttpError(404, "没有找到默认用户资料，请先运行 Supabase schema.sql");
    }
    if (favoriteResult.error) {
      throw new HttpError(500, favoriteResult.error.message);
    }
    if (applicationResult.error) {
      throw new HttpError(500, applicationResult.error.message);
    }

    res.json({
      profile: mapProfile(
        profileResult.data,
        favoriteResult.count ?? 0,
        applicationResult.count ?? 0,
      ),
    });
  }),
);

router.get(
  "/messages",
  asyncRoute(async (_req, res) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("messages")
      .select("*, cats(slug, name)")
      .eq("profile_id", defaultProfileId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      throw new HttpError(500, error.message);
    }

    res.json({ messages: (data ?? []).map(mapMessage) });
  }),
);

router.post(
  "/adoptions",
  asyncRoute(async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const catSlug = requireText(body, "catSlug", "猫咪信息");
    const applicantName = requireText(body, "applicantName", "姓名");
    const phone = requireText(body, "phone", "手机号码");
    const address = requireText(body, "address", "家庭住址");
    const housingType = requireText(body, "housingType", "住房类型");
    const otherPets = requireBoolean(body, "otherPets", "是否有其他宠物");
    const homeSize = requireText(body, "homeSize", "居住面积");
    const enclosedBalcony = requireBoolean(body, "enclosedBalcony", "是否已封窗/封闭阳台");
    const experience = requireText(body, "experience", "养宠经验");
    const commitmentAccepted = body.commitmentAccepted === true;

    if (!enclosedBalcony) {
      throw new HttpError(400, "为了猫咪安全，领养申请需要确认窗户/阳台已封网");
    }
    if (!commitmentAccepted) {
      throw new HttpError(400, "请先确认领养承诺");
    }

    const supabase = getSupabase();
    const cat = await getCatBySlug(catSlug);
    if (cat.status !== "available") {
      throw new HttpError(400, "这只猫咪当前不可申请领养");
    }

    const { data, error } = await supabase
      .from("adoption_applications")
      .insert({
        profile_id: defaultProfileId,
        cat_id: cat.id,
        applicant_name: applicantName,
        phone,
        address,
        housing_type: housingType,
        other_pets: otherPets,
        home_size: homeSize,
        enclosed_balcony: enclosedBalcony,
        experience,
        commitment_accepted: commitmentAccepted,
      })
      .select()
      .single();

    if (error) {
      throw new HttpError(500, error.message);
    }

    await supabase.from("messages").insert({
      profile_id: defaultProfileId,
      cat_id: cat.id,
      title: `${cat.name} 的领养申请已提交`,
      body: "申请已进入初审。救助人通常会在 1-2 天内与你联系并确认回访时间。",
      sender_name: "心与胡须团队",
    });

    res.status(201).json({ application: mapApplication(data) });
  }),
);

export default router;
