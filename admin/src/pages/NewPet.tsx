import { FormEvent, useMemo, useState } from "react";
import { ImagePlus, Save, UploadCloud, X } from "lucide-react";
import { api, type NewPetInput } from "../lib/api";

const initialForm: NewPetInput = {
  slug: "",
  name: "",
  englishName: "",
  ageLabel: "",
  ageMonths: 0,
  breed: "",
  sex: "unknown",
  size: "",
  coatColor: "",
  distanceKm: 0,
  imageUrl: "",
  galleryUrls: [],
  traits: [],
  tags: [],
  requirements: [],
  bio: "",
  status: "available",
  featured: false,
  displayOrder: 10,
};

const splitList = (value: string) =>
  value
    .split(/[\n,，]/)
    .map((item) => item.trim())
    .filter(Boolean);

const joinList = (value: string[]) => value.join("\n");

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function NewPet({ onCreated }: { onCreated: () => void }) {
  const [form, setForm] = useState<NewPetInput>(initialForm);
  const [slugEdited, setSlugEdited] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const previewImages = useMemo(() => form.galleryUrls.filter(Boolean), [form.galleryUrls]);

  const update = <Key extends keyof NewPetInput>(key: Key, value: NewPetInput[Key]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const updateEnglishName = (value: string) => {
    setForm((current) => ({
      ...current,
      englishName: value,
      slug: slugEdited ? current.slug : slugify(value),
    }));
  };

  const uploadImages = async () => {
    if (selectedFiles.length === 0) {
      setError("请先选择图片");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");
    try {
      const data = await api.uploadImages(selectedFiles);
      setForm((current) => ({
        ...current,
        imageUrl: current.imageUrl || data.urls[0] || "",
        galleryUrls: [...current.galleryUrls, ...data.urls],
      }));
      setSelectedFiles([]);
      setSuccess("图片已上传到 Supabase Storage");
    } catch (err) {
      setError(err instanceof Error ? err.message : "图片上传失败");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (url: string) => {
    setForm((current) => {
      const galleryUrls = current.galleryUrls.filter((item) => item !== url);
      return {
        ...current,
        galleryUrls,
        imageUrl: current.imageUrl === url ? galleryUrls[0] || "" : current.imageUrl,
      };
    });
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await api.createPet(form);
      setSuccess("宠物信息已保存");
      setForm(initialForm);
      setSlugEdited(false);
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="panel intro-panel">
        <div>
          <p className="section-label">New Pet</p>
          <h2>录入宠物信息</h2>
          <p>先上传图片获取 Supabase Storage URL，再保存宠物资料到数据库。</p>
        </div>
        <div className="intro-icon">
          <ImagePlus size={30} />
        </div>
      </section>

      <form className="form-grid" onSubmit={submit}>
        <section className="panel form-section">
          <div className="panel-header compact">
            <div>
              <p className="section-label">Basic</p>
              <h2>基础资料</h2>
            </div>
          </div>

          <div className="field-grid two">
            <label>
              中文名
              <input value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="麻薯" />
            </label>
            <label>
              英文名
              <input
                value={form.englishName}
                onChange={(event) => updateEnglishName(event.target.value)}
                placeholder="Mochi"
              />
            </label>
            <label>
              URL 标识
              <input
                value={form.slug}
                onChange={(event) => {
                  setSlugEdited(true);
                  update("slug", event.target.value.toLowerCase());
                }}
                placeholder="mochi"
              />
            </label>
            <label>
              状态
              <select value={form.status} onChange={(event) => update("status", event.target.value as NewPetInput["status"])}>
                <option value="available">可领养</option>
                <option value="pending">待处理</option>
                <option value="adopted">已领养</option>
              </select>
            </label>
            <label>
              年龄展示
              <input value={form.ageLabel} onChange={(event) => update("ageLabel", event.target.value)} placeholder="2 岁" />
            </label>
            <label>
              年龄（月）
              <input
                type="number"
                min={0}
                value={form.ageMonths}
                onChange={(event) => update("ageMonths", Number(event.target.value))}
              />
            </label>
            <label>
              品种
              <input value={form.breed} onChange={(event) => update("breed", event.target.value)} placeholder="中华田园猫" />
            </label>
            <label>
              性别
              <select value={form.sex} onChange={(event) => update("sex", event.target.value as NewPetInput["sex"])}>
                <option value="female">母</option>
                <option value="male">公</option>
                <option value="unknown">未知</option>
              </select>
            </label>
            <label>
              体型
              <input value={form.size} onChange={(event) => update("size", event.target.value)} placeholder="中型" />
            </label>
            <label>
              花色
              <input value={form.coatColor} onChange={(event) => update("coatColor", event.target.value)} placeholder="橘色" />
            </label>
            <label>
              距离（km）
              <input
                type="number"
                min={0}
                step="0.1"
                value={form.distanceKm}
                onChange={(event) => update("distanceKm", Number(event.target.value))}
              />
            </label>
            <label>
              展示排序
              <input
                type="number"
                value={form.displayOrder}
                onChange={(event) => update("displayOrder", Number(event.target.value))}
              />
            </label>
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => update("featured", event.target.checked)}
            />
            首页明星猫咪推荐
          </label>
        </section>

        <section className="panel form-section">
          <div className="panel-header compact">
            <div>
              <p className="section-label">Images</p>
              <h2>图片上传</h2>
            </div>
          </div>

          <div className="upload-box">
            <UploadCloud size={28} />
            <div>
              <strong>上传到 Supabase Storage</strong>
              <span>支持多张图片，第一张会作为封面图。</span>
            </div>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => setSelectedFiles(Array.from(event.target.files || []))}
            />
          </div>

          <div className="upload-actions">
            <span>{selectedFiles.length > 0 ? `已选择 ${selectedFiles.length} 张图片` : "尚未选择图片"}</span>
            <button type="button" className="secondary-button" onClick={uploadImages} disabled={uploading}>
              {uploading ? "上传中..." : "上传图片"}
            </button>
          </div>

          {previewImages.length > 0 && (
            <div className="image-grid">
              {previewImages.map((url) => (
                <div className="image-tile" key={url}>
                  <img src={url} alt="宠物图片" />
                  <button type="button" onClick={() => removeImage(url)}>
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel form-section wide">
          <div className="panel-header compact">
            <div>
              <p className="section-label">Profile</p>
              <h2>标签与领养要求</h2>
            </div>
          </div>

          <div className="field-grid three">
            <label>
              性格标签
              <textarea
                value={joinList(form.traits)}
                onChange={(event) => update("traits", splitList(event.target.value))}
                placeholder={"温柔\n喜欢抱抱"}
              />
            </label>
            <label>
              详情标签
              <textarea
                value={joinList(form.tags)}
                onChange={(event) => update("tags", splitList(event.target.value))}
                placeholder={"已接种疫苗\n已绝育"}
              />
            </label>
            <label>
              领养要求
              <textarea
                value={joinList(form.requirements)}
                onChange={(event) => update("requirements", splitList(event.target.value))}
                placeholder={"窗户/阳台已封网\n仅限室内生活"}
              />
            </label>
          </div>

          <label>
            简介
            <textarea
              className="bio-field"
              value={form.bio}
              onChange={(event) => update("bio", event.target.value)}
              placeholder="介绍猫咪的救助背景、性格和适合的家庭。"
            />
          </label>

          {error && <p className="form-error">{error}</p>}
          {success && <p className="form-success">{success}</p>}

          <div className="form-footer">
            <button type="submit" className="primary-button" disabled={saving}>
              <Save size={18} />
              {saving ? "保存中..." : "保存宠物信息"}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
