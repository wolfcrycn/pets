import { useEffect, useState } from "react";
import { Heart, FileText, History, Settings, ChevronRight, UserPen, LogOut, BookOpen, Receipt, Bookmark } from "lucide-react";
import { api, type Profile as ProfileData } from "../lib/api";

export default function Profile() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    api
      .getProfile()
      .then((data) => {
        if (!cancelled) {
          setProfile(data.profile);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "个人资料加载失败");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const avatarUrl =
    profile?.avatarUrl ||
    "https://lh3.googleusercontent.com/aida-public/AB6AXuCYhVvRDqFBIBAm_Dd7o7s_7ENIvZKekIoImJkw-2KkPVmN9GXsc8mjobY2QMa8QLboTnOOGTd2rR-KnQDBCc90U4GOQZ-5C-AFzf9ZmRcSRekphcEMTvoKaN9YgaWabX2HrFJYiNr9RD_cGB83U3Z6dH73M6eXPWEuEkG6uwCJHi1CwqaqiPcYaD5c8aZBVB4VWJN9cDPv3SulNsi2PQY4uTfDuBihTcZyvbda4VNxPINX38D-nmHTYiZMUyg0Dhygekm0gZX0idRS";

  return (
    <main className="max-w-[1200px] mx-auto px-5 md:px-10 py-8 grid grid-cols-1 md:grid-cols-12 gap-8">
      {error && <div className="md:col-span-12 bg-error/10 text-error rounded-2xl p-4 text-sm font-medium">{error}</div>}
      {/* Profile Overview Column */}
      <div className="md:col-span-4 lg:col-span-4 space-y-6">
        
        {/* Hero Card */}
        <section className="glass-card rounded-[2rem] p-6 shadow-ambient flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary-fixed rounded-full opacity-50 blur-2xl"></div>
          
          <div className="relative w-32 h-32 mb-6">
            <div className="absolute inset-0 bg-primary-container rounded-[2rem] rotate-6 opacity-20"></div>
            <img 
              src={avatarUrl}
              alt={profile?.displayName || "领养人头像"}
              className="w-full h-full object-cover rounded-[2rem] relative z-10 border-4 border-surface shadow-lg" 
            />
            <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform z-20 border-2 border-surface">
              <UserPen className="w-4 h-4" />
            </button>
          </div>
          
          <h2 className="font-heading text-[28px] font-bold text-on-background mb-2">
            {loading ? "加载中..." : profile?.displayName || "领养人"}
          </h2>
          
          {profile?.verified && (
            <div className="flex items-center gap-1.5 bg-tertiary-fixed/30 text-on-tertiary-fixed-variant px-4 py-1.5 rounded-full mb-6">
              <span className="font-semibold text-sm text-tertiary">✓ 认证领养人</span>
            </div>
          )}
          
          <p className="text-base text-on-surface-variant mb-6 px-4">
            {profile?.bio || "完善资料后，救助人会更快了解您的领养条件。"}
          </p>
          
          <button className="w-full bg-surface-container-high text-on-surface-variant font-semibold text-sm py-3 px-6 rounded-full hover:bg-surface-container-highest transition-colors flex items-center justify-center gap-2">
            <UserPen className="w-5 h-5" />
            编辑资料
          </button>
        </section>

        {/* Stats Bento */}
        <section className="grid grid-cols-2 gap-2">
          <div className="bg-surface-container rounded-3xl p-4 flex flex-col items-center justify-center shadow-sm text-center hover:scale-[1.02] transition-transform cursor-pointer group">
            <div className="w-12 h-12 bg-secondary-container rounded-full flex items-center justify-center mb-3 group-hover:bg-secondary transition-colors">
              <Heart className="text-on-secondary-container group-hover:text-on-secondary transition-colors w-6 h-6 fill-current" />
            </div>
            <span className="font-heading text-3xl font-bold text-on-background leading-none mb-1">
              {loading ? "..." : profile?.favoriteCount ?? 0}
            </span>
            <span className="text-xs font-semibold text-on-surface-variant">已收藏</span>
          </div>
          
          <div className="bg-surface-container rounded-3xl p-4 flex flex-col items-center justify-center shadow-sm text-center hover:scale-[1.02] transition-transform cursor-pointer group">
            <div className="w-12 h-12 bg-primary-fixed rounded-full flex items-center justify-center mb-3 group-hover:bg-primary-container transition-colors">
              <FileText className="text-on-primary-fixed group-hover:text-on-primary-container transition-colors w-6 h-6" />
            </div>
            <span className="font-heading text-3xl font-bold text-on-background leading-none mb-1">
              {loading ? "..." : profile?.applicationCount ?? 0}
            </span>
            <span className="text-xs font-semibold text-on-surface-variant">领养申请</span>
          </div>
          
          <div className="col-span-2 bg-surface-container-low border border-surface-variant rounded-3xl p-5 flex items-center justify-between shadow-sm hover:bg-surface-container transition-colors cursor-pointer group">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-tertiary-fixed rounded-full flex items-center justify-center group-hover:bg-tertiary-container transition-colors">
                {/* Custom icon or generic */}
                 <span className="text-on-tertiary-fixed group-hover:text-on-tertiary-container text-lg leading-none font-bold">♥</span>
              </div>
              <div>
                <p className="font-semibold text-sm text-on-surface-variant">累计捐赠</p>
                <p className="font-heading text-2xl font-bold text-on-background leading-none mt-1">
                  ¥{loading ? "..." : profile?.donationTotal ?? 0}
                </p>
              </div>
            </div>
            <ChevronRight className="text-on-surface-variant group-hover:translate-x-1 transition-transform w-5 h-5" />
          </div>
        </section>
      </div>

      {/* Menu Navigation Column */}
      <div className="md:col-span-8 lg:col-span-8 space-y-6">
        <section className="bg-surface rounded-[2rem] p-6 shadow-ambient">
          <h3 className="text-lg text-on-background font-semibold mb-4 px-2">账户动态</h3>
          <ul className="space-y-2">
            {[
              { icon: <History className="w-5 h-5" />, colorClass: "text-primary group-hover:bg-primary group-hover:text-on-primary", chevronClass: "group-hover:text-primary", title: "申请记录", subtitle: "追踪您当前和过往的领养进度" },
              { icon: <Bookmark className="w-5 h-5" />, colorClass: "text-secondary group-hover:bg-secondary group-hover:text-on-secondary", chevronClass: "group-hover:text-secondary", title: "已收藏", subtitle: "查看您收藏的毛孩子们" },
              { icon: <Receipt className="w-5 h-5" />, colorClass: "text-tertiary group-hover:bg-tertiary group-hover:text-on-tertiary", chevronClass: "group-hover:text-tertiary", title: "捐赠记录", subtitle: "查看收据和对救助站的影响" },
            ].map((item, i) => (
              <li key={i}>
                <div className="flex flex-col items-stretch cursor-pointer"> 
                  <div className="flex items-center p-4 rounded-xl hover:bg-surface-container-high transition-colors group active:scale-[0.98]">
                    <div className={`w-10 h-10 bg-surface-container flex items-center justify-center rounded-lg mr-4 transition-colors ${item.colorClass}`}>
                      {item.icon}
                    </div>
                    <div className="flex-1">
                      <span className="text-base text-on-background font-medium block">{item.title}</span>
                      <span className="text-xs text-on-surface-variant block">{item.subtitle}</span>
                    </div>
                    <ChevronRight className={`text-on-surface-variant transition-colors w-5 h-5 ${item.chevronClass}`} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-surface rounded-[2rem] p-6 shadow-ambient">
          <h3 className="text-lg text-on-background font-semibold mb-4 px-2">资源与设置</h3>
          <ul className="space-y-2">
            <li>
               <div className="flex items-center p-4 rounded-xl hover:bg-surface-container-high transition-colors group active:scale-[0.98] cursor-pointer">
                <div className="w-10 h-10 bg-surface-container flex items-center justify-center rounded-lg mr-4 text-on-surface-variant group-hover:bg-primary-container group-hover:text-on-primary-container transition-colors">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <span className="text-base text-on-background font-medium block">领养指南</span>
                </div>
                <ChevronRight className="text-on-surface-variant group-hover:text-primary transition-colors w-5 h-5" />
              </div>
            </li>
            <li>
               <div className="flex items-center p-4 rounded-xl hover:bg-surface-container-high transition-colors group active:scale-[0.98] cursor-pointer">
                <div className="w-10 h-10 bg-surface-container flex items-center justify-center rounded-lg mr-4 text-on-surface-variant group-hover:bg-surface-variant group-hover:text-on-surface transition-colors">
                  <Settings className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <span className="text-base text-on-background font-medium block">设置</span>
                </div>
                <ChevronRight className="text-on-surface-variant group-hover:text-on-surface transition-colors w-5 h-5" />
              </div>
            </li>
             <li>
               <div className="flex items-center p-4 rounded-xl hover:bg-error-container/50 transition-colors group active:scale-[0.98] mt-4 cursor-pointer">
                <div className="w-10 h-10 flex items-center justify-center rounded-lg mr-4 text-error">
                  <LogOut className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <span className="text-base text-error font-medium block">退出登录</span>
                </div>
              </div>
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
