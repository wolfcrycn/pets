import { FormEvent, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Heart, MapPin, Search } from "lucide-react";
import { api, type Cat } from "../lib/api";

const filters = [
  { label: "全部", value: "" },
  { label: "幼猫", value: "kitten" },
  { label: "老龄猫", value: "senior" },
  { label: "特殊照顾", value: "special-care" },
  { label: "离我最近", value: "nearby" },
];

function CatResultCard({ cat }: { cat: Cat }) {
  return (
    <Link
      to={`/cat/${cat.slug}`}
      className="bg-surface rounded-[2rem] p-4 shadow-ambient hover:shadow-ambient-hover transition-all hover:scale-[1.01] border border-surface-container group"
    >
      <div className="relative rounded-3xl overflow-hidden aspect-[4/3] mb-4">
        <img
          src={cat.imageUrl}
          alt={cat.displayName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3 w-10 h-10 bg-surface/80 backdrop-blur-sm rounded-full flex items-center justify-center text-primary">
          <Heart className="w-5 h-5" />
        </div>
      </div>
      <div className="space-y-3">
        <div className="flex justify-between items-start gap-3">
          <div>
            <h3 className="font-heading text-xl font-bold text-on-surface">{cat.displayName}</h3>
            <p className="text-sm text-on-surface-variant">{cat.breed}</p>
          </div>
          <span className="text-xs font-semibold text-on-surface-variant bg-surface-container px-3 py-1 rounded-full shrink-0">
            {cat.ageLabel}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {cat.traits.slice(0, 3).map((trait) => (
            <span
              key={trait}
              className="bg-secondary-container/80 text-on-secondary-container text-xs font-semibold px-3 py-1 rounded-full"
            >
              {trait}
            </span>
          ))}
        </div>
        <p className="text-sm text-on-surface-variant flex items-center gap-1">
          <MapPin className="w-4 h-4 text-primary" />
          距离 {cat.distanceKm}km
        </p>
      </div>
    </Link>
  );
}

export default function Discover() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const queryFromUrl = searchParams.get("q") || "";
  const [query, setQuery] = useState(queryFromUrl);
  const [cats, setCats] = useState<Cat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setQuery(queryFromUrl);
  }, [queryFromUrl]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    api
      .getCats({ category, q: queryFromUrl })
      .then((data) => {
        if (!cancelled) {
          setCats(data.cats);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "猫咪数据加载失败");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, queryFromUrl]);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (query.trim()) next.set("q", query.trim());
    else next.delete("q");
    setSearchParams(next);
  };

  const setCategory = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("category", value);
    else next.delete("category");
    setSearchParams(next);
  };

  return (
    <main className="max-w-[1200px] mx-auto px-5 md:px-10 py-8 space-y-8">
      <section className="bg-surface rounded-[2rem] p-5 md:p-8 shadow-ambient border border-surface-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-heading text-3xl md:text-[40px] font-bold text-on-surface mb-2">
              发现您的新朋友
            </h1>
            <p className="text-on-surface-variant text-base max-w-xl">
              按年龄、照顾需求和距离筛选正在等待领养的猫咪。
            </p>
          </div>
          <form onSubmit={submitSearch} className="relative w-full md:w-[340px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-on-surface-variant" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索名字或品种"
              className="w-full bg-surface-container rounded-full pl-12 pr-4 py-3 text-base text-on-surface outline-none focus:ring-2 focus:ring-primary"
            />
          </form>
        </div>

        <div className="flex overflow-x-auto hide-scrollbar gap-3 mt-6 pb-1">
          {filters.map((filter) => {
            const active = category === filter.value;
            return (
              <button
                key={filter.label}
                onClick={() => setCategory(filter.value)}
                className={`px-4 py-2 rounded-full font-semibold text-sm shrink-0 transition-colors ${
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </section>

      {error && <div className="bg-error/10 text-error rounded-2xl p-4 text-sm font-medium">{error}</div>}

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading
          ? [1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="h-[360px] bg-surface-container rounded-[2rem] animate-pulse" />
            ))
          : cats.map((cat) => (
              <div key={cat.id}>
                <CatResultCard cat={cat} />
              </div>
            ))}
      </section>

      {!loading && !error && cats.length === 0 && (
        <section className="py-16 flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center text-primary mb-6 shadow-ambient">
            <Search className="w-10 h-10" />
          </div>
          <h2 className="font-heading text-3xl font-bold text-on-surface mb-3">暂时没有匹配的猫咪</h2>
          <p className="text-on-surface-variant text-center text-base max-w-md">
            换一个关键词或筛选条件，可能会遇到新的缘分。
          </p>
        </section>
      )}
    </main>
  );
}
