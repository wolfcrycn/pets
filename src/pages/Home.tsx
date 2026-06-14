import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Cat as CatIcon, Heart, HeartHandshake, MapPin } from "lucide-react";
import { api, type Cat, type SuccessStory } from "../lib/api";

const categories = [
  { icon: <CatIcon className="w-8 h-8 md:w-10 md:h-10" />, label: "幼猫", to: "/discover?category=kitten" },
  { icon: <Heart className="w-8 h-8 md:w-10 md:h-10" />, label: "老龄猫", to: "/discover?category=senior" },
  {
    icon: <HeartHandshake className="w-8 h-8 md:w-10 md:h-10" />,
    label: "特殊照顾",
    to: "/discover?category=special-care",
  },
  { icon: <MapPin className="w-8 h-8 md:w-10 md:h-10" />, label: "离我最近", to: "/discover?category=nearby" },
];

function FeaturedCatCard({ cat }: { cat: Cat }) {
  const trait = cat.traits[0] || "待领养";

  return (
    <Link
      to={`/cat/${cat.slug}`}
      className="min-w-[240px] md:min-w-0 bg-surface rounded-[2rem] p-4 shadow-ambient hover:shadow-ambient-hover transition-all hover:scale-[1.02] cursor-pointer group border border-surface-container"
    >
      <div className="relative rounded-3xl overflow-hidden aspect-[4/5] mb-4">
        <img
          src={cat.imageUrl}
          alt={cat.displayName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3 w-10 h-10 bg-surface/80 backdrop-blur-sm rounded-full flex items-center justify-center text-primary">
          <Heart className="w-5 h-5" />
        </div>
        <div className="absolute bottom-3 left-3 flex gap-2">
          <span className="bg-secondary-container/90 backdrop-blur-sm text-on-secondary-container text-xs font-semibold px-3 py-1 rounded-full">
            {trait}
          </span>
        </div>
      </div>
      <div className="px-2">
        <div className="flex justify-between items-center mb-1 gap-3">
          <h3 className="font-heading text-xl font-bold text-on-surface leading-tight truncate">
            {cat.displayName}
          </h3>
          <span className="text-xs font-medium text-on-surface-variant shrink-0">{cat.ageLabel}</span>
        </div>
        <p className="text-sm text-on-surface-variant mb-4">{cat.breed}</p>
        <div className="w-full border-2 border-primary text-primary font-semibold text-sm py-2 rounded-full hover:bg-primary hover:text-on-primary transition-colors text-center">
          了解 {cat.englishName || cat.name}
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  const [featuredCats, setFeaturedCats] = useState<Cat[]>([]);
  const [story, setStory] = useState<SuccessStory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    api
      .getHome()
      .then((data) => {
        if (!cancelled) {
          setFeaturedCats(data.featuredCats);
          setStory(data.story);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "首页数据加载失败");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="max-w-[1200px] mx-auto px-5 md:px-10 pt-6 space-y-12">
      <section
        className="relative rounded-[2rem] overflow-hidden shadow-ambient h-[300px] md:h-[400px] flex items-center group"
        style={{
          backgroundImage:
            "url('https://lh3.googleusercontent.com/aida-public/AB6AXuChTssjXX4SCskkrZAoVmTUGUxPrVaTeTDwI5Bi-KOhk6z25icTpzQpVp0kyT6LRMEeg6YsebKUBF9m0BUs2TkAITAq5_s2d-IHIkO0MwzTtcBTmvS915DY7fYAErcoBkzE33sHTp9_h4hcDx6WVq9rzlowkI2am6F8yTBUCmGVHuEQOtSkV5GIIOM2_4QRZ4vY45q1hx21T8uBxjgx1A-V05RKFLRi9ACr3AkCs7lz8Vp8OaKwnzrC7efT9Nk3YvUvzduf6wjIQjMU')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-surface/90 via-surface/60 to-transparent"></div>
        <div className="relative z-10 px-6 md:px-12 max-w-md space-y-4">
          <h1 className="font-heading text-3xl md:text-[40px] leading-tight font-bold text-on-surface">
            给它一个家，<br />
            <span className="text-primary">拯救一个生命。</span>
          </h1>
          <p className="text-base text-on-surface-variant">
            每一次呼噜都是一份承诺。今天就找到您最好的朋友，让家庭更完整。
          </p>
          <Link
            to="/discover"
            className="inline-flex bg-primary text-on-primary font-semibold text-sm px-6 py-3 rounded-full hover:bg-primary-container transition-colors shadow-lg active:scale-95 mt-4"
          >
            去见见猫咪
          </Link>
        </div>
      </section>

      <section>
        <h2 className="font-heading text-[28px] font-semibold text-on-surface mb-6">寻找你的缘分</h2>
        <div className="grid grid-cols-4 gap-4 md:gap-8">
          {categories.map((category) => (
            <Link key={category.label} to={category.to} className="flex flex-col items-center gap-2 group">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-surface-container flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-on-primary transition-all shadow-ambient group-hover:-translate-y-1">
                {category.icon}
              </div>
              <span className="font-heading font-semibold text-sm text-on-surface-variant text-center max-w-[4rem]">
                {category.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex justify-between items-end mb-6">
          <h2 className="font-heading text-[28px] font-semibold text-on-surface">明星猫咪</h2>
          <Link to="/discover" className="font-semibold text-sm text-primary hover:underline">
            查看全部
          </Link>
        </div>

        {error && (
          <div className="bg-error/10 text-error rounded-2xl p-4 mb-6 text-sm font-medium">{error}</div>
        )}

        <div className="flex overflow-x-auto hide-scrollbar gap-6 pb-8 -mx-5 px-5 md:mx-0 md:px-0 md:grid md:grid-cols-3">
          {loading
            ? [1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="min-w-[240px] md:min-w-0 h-[390px] bg-surface-container rounded-[2rem] animate-pulse"
                />
              ))
            : featuredCats.map((cat) => (
                <div key={cat.id} className="min-w-[240px] md:min-w-0">
                  <FeaturedCatCard cat={cat} />
                </div>
              ))}
        </div>
      </section>

      {story && (
        <section className="bg-surface-container rounded-[2rem] p-6 md:p-10 shadow-ambient flex flex-col md:flex-row gap-8 items-center border border-surface-container-high mb-10">
          <div className="w-full md:w-1/2 rounded-[1.5rem] overflow-hidden aspect-video md:aspect-[4/3] shadow-lg relative">
            <img src={story.imageUrl} alt={story.catName} className="w-full h-full object-cover" />
            <div className="absolute top-4 left-4 bg-primary text-on-primary font-semibold text-sm px-3 py-1 rounded-full shadow-md flex items-center gap-1">
              <Heart className="w-4 h-4 fill-current" />
              成功故事
            </div>
          </div>
          <div className="w-full md:w-1/2 space-y-4">
            <h2 className="font-heading text-[28px] font-semibold text-on-surface">{story.title}</h2>
            <p className="text-base text-on-surface-variant leading-relaxed">{story.excerpt}</p>
            <div className="flex items-center gap-3 pt-2">
              {story.adopterAvatarUrl && (
                <img
                  src={story.adopterAvatarUrl}
                  alt={story.adopterName}
                  className="w-12 h-12 rounded-full object-cover border-2 border-surface"
                />
              )}
              <div>
                <p className="font-semibold text-sm text-on-surface">由 {story.adopterName} 领养</p>
                <p className="text-xs font-medium text-on-surface-variant">2 天前</p>
              </div>
            </div>
            <Link to="/discover" className="mt-4 text-primary font-semibold text-sm hover:underline flex items-center gap-1">
              阅读更多故事 <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
