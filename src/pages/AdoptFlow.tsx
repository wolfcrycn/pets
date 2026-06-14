import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, CheckCircle, ChevronDown } from "lucide-react";
import { api, type AdoptionApplicationInput, type Cat } from "../lib/api";

type FormState = Omit<AdoptionApplicationInput, "catSlug">;

const initialForm: FormState = {
  applicantName: "",
  phone: "",
  address: "",
  housingType: "",
  otherPets: null,
  homeSize: "",
  enclosedBalcony: null,
  experience: "",
  commitmentAccepted: false,
};

const housingLabels: Record<string, string> = {
  apartment: "公寓",
  house: "独立屋",
};

const homeSizeLabels: Record<string, string> = {
  "under-30": "30平米以下",
  "30-50": "30-50平米",
  "50-80": "50-80平米",
  "over-80": "80平米以上",
};

const experienceLabels: Record<string, string> = {
  experienced: "有经验",
  beginner: "无经验 (新手)",
};

export default function AdoptFlow() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(initialForm);
  const [cat, setCat] = useState<Cat | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    api
      .getCat(id)
      .then((data) => {
        if (!cancelled) setCat(data.cat);
      })
      .catch(() => {
        if (!cancelled) setCat(null);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const updateField = <Key extends keyof FormState>(key: Key, value: FormState[Key]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const validateStep = (targetStep: number) => {
    if (targetStep === 1) {
      if (!form.applicantName.trim()) return "请填写姓名";
      if (!form.phone.trim()) return "请填写手机号码";
      if (!form.address.trim()) return "请填写家庭住址";
      if (!form.housingType) return "请选择住房类型";
      if (form.otherPets === null) return "请选择是否有其他宠物";
    }

    if (targetStep === 2) {
      if (!form.homeSize) return "请选择居住面积";
      if (form.enclosedBalcony === null) return "请选择是否已封窗/封闭阳台";
      if (!form.enclosedBalcony) return "为了猫咪安全，领养申请需要确认窗户/阳台已封网";
      if (!form.experience) return "请选择是否有养宠经验";
    }

    if (targetStep === 3 && !form.commitmentAccepted) {
      return "请先确认领养承诺";
    }

    return "";
  };

  const nextStep = () => {
    const validationError = validateStep(step);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setStep((current) => Math.min(3, current + 1));
  };

  const prevStep = () => {
    setError("");
    setStep((current) => Math.max(1, current - 1));
  };

  const submitApplication = async () => {
    const validationError = validateStep(3);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (!id) {
      setError("缺少猫咪信息，无法提交申请");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await api.createAdoptionApplication({ ...form, catSlug: id });
      navigate("/messages");
    } catch (err) {
      setError(err instanceof Error ? err.message : "提交失败，请稍后再试");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-background min-h-screen relative overflow-x-hidden flex flex-col">
      <header className="flex justify-between items-center px-4 md:px-10 h-16 w-full z-50 sticky top-0 bg-surface/90 backdrop-blur-md shadow-ambient">
        <button
          onClick={() => navigate(-1)}
          className="text-on-surface-variant hover:bg-surface-container-high transition-colors active:scale-95 p-2 rounded-full"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="font-heading text-xl md:text-2xl font-bold text-primary text-center flex-1 pr-10">
          {cat ? `${cat.name}的领养申请` : "领养申请"}
        </h1>
      </header>

      <div className="flex-1 w-full max-w-3xl mx-auto px-5 md:px-0 pt-8 pb-32">
        <div className="mb-12 px-4 w-full">
          <div className="flex items-center justify-between relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-surface-variant rounded-full -z-10"></div>
            <div
              className={`absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary rounded-full -z-10 transition-all duration-500 ${
                step === 1 ? "w-0" : step === 2 ? "w-1/2" : "w-full"
              }`}
            ></div>

            {[
              ["1", "个人详情"],
              ["2", "家庭环境"],
              ["3", "审核确认"],
            ].map(([number, label], index) => {
              const currentStep = index + 1;
              const done = step > currentStep;
              const active = step === currentStep;
              return (
                <div key={number} className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm z-10 transition-all ${
                      done
                        ? "bg-primary text-on-primary shadow-ambient"
                        : active
                          ? "bg-primary text-on-primary shadow-[0_0_0_4px_rgba(182,90,58,0.2)] scale-110"
                          : "bg-surface-variant text-on-surface-variant border-2 border-surface-background"
                    }`}
                  >
                    {done ? <Check className="w-5 h-5" /> : number}
                  </div>
                  <span
                    className={`mt-2 text-xs font-semibold ${
                      step >= currentStep ? "text-primary" : "text-on-surface-variant"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {error && <div className="bg-error/10 text-error rounded-2xl p-4 mb-5 text-sm font-medium">{error}</div>}

        <div className="bg-surface rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-ambient w-full">
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="font-heading text-2xl font-bold text-on-surface mb-2">第一步：个人详情</h2>
              <p className="text-base text-on-surface-variant mb-6">
                请提供您的基本联系方式，以便我们与您沟通领养事宜。
              </p>

              <div className="space-y-6">
                <div>
                  <label className="block font-semibold text-sm text-on-surface mb-2">姓名</label>
                  <input
                    value={form.applicantName}
                    onChange={(event) => updateField("applicantName", event.target.value)}
                    type="text"
                    placeholder="张温柔"
                    className="w-full bg-surface-container rounded-xl px-4 py-3 text-base text-on-surface border-transparent focus:border-primary focus:ring-0 transition-colors placeholder:text-on-surface-variant/50 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-sm text-on-surface mb-2">手机号码</label>
                  <input
                    value={form.phone}
                    onChange={(event) => updateField("phone", event.target.value)}
                    type="tel"
                    placeholder="138 0000 1234"
                    className="w-full bg-surface-container rounded-xl px-4 py-3 text-base text-on-surface border-transparent focus:border-primary focus:ring-0 transition-colors placeholder:text-on-surface-variant/50 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-sm text-on-surface mb-2">家庭住址</label>
                  <textarea
                    value={form.address}
                    onChange={(event) => updateField("address", event.target.value)}
                    placeholder="所在城市、小区或街道"
                    rows={2}
                    className="w-full bg-surface-container rounded-xl px-4 py-3 text-base text-on-surface border-transparent focus:border-primary focus:ring-0 transition-colors resize-none placeholder:text-on-surface-variant/50 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-sm text-on-surface mb-2">住房类型</label>
                  <div className="relative">
                    <select
                      value={form.housingType}
                      onChange={(event) => updateField("housingType", event.target.value)}
                      className="w-full bg-surface-container rounded-xl px-4 py-3 text-base text-on-surface border-transparent focus:border-primary focus:ring-0 transition-colors appearance-none cursor-pointer outline-none"
                    >
                      <option value="" disabled>
                        选择住房类型
                      </option>
                      <option value="apartment">公寓</option>
                      <option value="house">独立屋</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-sm text-on-surface mb-3">
                    您目前是否有其他宠物？
                  </label>
                  <div className="flex gap-6">
                    {[
                      ["是", true],
                      ["否", false],
                    ].map(([label, value]) => (
                      <label key={label as string} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="radio"
                          name="otherPets"
                          checked={form.otherPets === value}
                          onChange={() => updateField("otherPets", value as boolean)}
                          className="w-5 h-5 text-primary border-outline focus:ring-primary focus:ring-offset-surface bg-transparent"
                        />
                        <span className="text-base text-on-surface group-hover:text-primary transition-colors">
                          {label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="font-heading text-2xl font-bold text-on-surface mb-2">第二步：家庭环境</h2>
              <p className="text-base text-on-surface-variant mb-6">
                让我们了解一下猫咪未来的居住环境，以确保这是最适合它的家。
              </p>

              <div className="space-y-6">
                <div>
                  <label className="block font-semibold text-sm text-on-surface mb-2">居住面积</label>
                  <div className="relative">
                    <select
                      value={form.homeSize}
                      onChange={(event) => updateField("homeSize", event.target.value)}
                      className="w-full bg-surface-container rounded-xl px-4 py-3 text-base text-on-surface border-transparent focus:border-primary focus:ring-0 transition-colors appearance-none cursor-pointer outline-none"
                    >
                      <option value="" disabled>
                        请选择居住面积
                      </option>
                      <option value="under-30">30平米以下</option>
                      <option value="30-50">30-50平米</option>
                      <option value="50-80">50-80平米</option>
                      <option value="over-80">80平米以上</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant w-5 h-5 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-sm text-on-surface mb-3">
                    是否安装防盗网/封闭阳台？ <span className="text-error">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      ["是", true],
                      ["否", false],
                    ].map(([label, value]) => (
                      <label key={label as string} className="relative cursor-pointer group">
                        <input
                          type="radio"
                          name="enclosedBalcony"
                          checked={form.enclosedBalcony === value}
                          onChange={() => updateField("enclosedBalcony", value as boolean)}
                          className="peer sr-only"
                        />
                        <div className="bg-surface-container rounded-xl p-4 flex items-center justify-between border-2 border-transparent peer-checked:bg-primary-fixed peer-checked:border-primary transition-colors">
                          <span className="text-base text-on-surface font-medium">{label}</span>
                          <CheckCircle className="w-5 h-5 text-primary opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-on-surface-variant mt-2">为了猫咪安全，这是领养的必要条件。</p>
                </div>

                <div>
                  <label className="block font-semibold text-sm text-on-surface mb-3">是否有养宠经验？</label>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      ["有经验", "experienced"],
                      ["无经验 (新手)", "beginner"],
                    ].map(([label, value]) => (
                      <label key={value} className="relative cursor-pointer group">
                        <input
                          type="radio"
                          name="experience"
                          checked={form.experience === value}
                          onChange={() => updateField("experience", value)}
                          className="peer sr-only"
                        />
                        <div className="bg-surface-container rounded-xl p-4 flex items-center justify-between border-2 border-transparent peer-checked:bg-primary-fixed peer-checked:border-primary transition-colors">
                          <span className="text-base text-on-surface font-medium">{label}</span>
                          <CheckCircle className="w-5 h-5 text-primary opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="text-center mb-8">
                <h2 className="font-heading text-2xl font-bold text-on-surface mb-2">最后一步：确认信息</h2>
                <p className="text-base text-on-surface-variant">请仔细核对您的申请信息，确认无误后提交。</p>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-surface-container flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-primary border-b border-surface-variant pb-2">
                    <h3 className="font-bold text-sm text-on-surface">个人信息摘要</h3>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-on-surface-variant text-base">姓名</span>
                    <span className="text-on-surface font-medium text-base text-right">{form.applicantName}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-on-surface-variant text-base">电话</span>
                    <span className="text-on-surface font-medium text-base text-right">{form.phone}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-on-surface-variant text-base">住房</span>
                    <span className="text-on-surface font-medium text-base text-right">
                      {housingLabels[form.housingType] || "未填写"}
                    </span>
                  </div>
                </div>

                <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-surface-container flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-primary border-b border-surface-variant pb-2">
                    <h3 className="font-bold text-sm text-on-surface">家庭环境摘要</h3>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-on-surface-variant text-base">居住面积</span>
                    <span className="text-on-surface font-medium text-base text-right">
                      {homeSizeLabels[form.homeSize] || "未填写"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-on-surface-variant text-base">已封窗</span>
                    <span className="text-on-surface font-medium text-base text-right">
                      {form.enclosedBalcony ? "是" : "否"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-on-surface-variant text-base">养宠经验</span>
                    <span className="text-on-surface font-medium text-base text-right">
                      {experienceLabels[form.experience] || "未填写"}
                    </span>
                  </div>
                </div>

                <label className="flex items-start gap-3 bg-surface-container p-4 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.commitmentAccepted}
                    onChange={(event) => updateField("commitmentAccepted", event.target.checked)}
                    className="mt-1 w-5 h-5 text-primary rounded outline-none accent-primary"
                  />
                  <span className="text-base text-on-surface leading-snug">
                    我承诺将科学喂养，不离不弃，生病就医，并接受领养组织的定期回访。
                  </span>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 w-full bg-surface/90 backdrop-blur-md border-t border-surface-variant p-4 z-50">
        <div className="max-w-3xl mx-auto flex gap-4">
          {step > 1 && (
            <button
              onClick={prevStep}
              disabled={submitting}
              className="flex-1 py-3 px-6 rounded-full border-2 border-primary text-primary font-bold text-sm hover:bg-primary-fixed-dim transition-colors active:scale-95 disabled:opacity-60"
            >
              上一步
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={nextStep}
              className="flex-1 py-3 px-6 rounded-full bg-primary text-on-primary font-bold text-sm shadow-ambient hover:bg-surface-tint transition-colors active:scale-95 flex items-center justify-center gap-2"
            >
              下一步
            </button>
          ) : (
            <button
              onClick={submitApplication}
              disabled={submitting}
              className="flex-1 py-3 px-6 rounded-full bg-primary text-on-primary font-bold text-sm shadow-ambient hover:bg-surface-tint transition-colors active:scale-95 disabled:opacity-60"
            >
              {submitting ? "提交中..." : "提交申请"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
