import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle, Heart, MapPin, MessageSquare, Share2 } from "lucide-react";
import { api, type Cat } from "../lib/api";

export default function CatDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [cat, setCat] = useState<Cat | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [contactBusy, setContactBusy] = useState(false);
  const [contactStatus, setContactStatus] = useState("");

  useEffect(() => {
    if (!id) {
      setError("缺少猫咪信息");
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    api
      .getCat(id)
      .then((data) => {
        if (!cancelled) {
          setCat(data.cat);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "猫咪详情加载失败");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const toggleFavorite = async () => {
    if (!cat || favoriteBusy) return;
    setFavoriteBusy(true);
    try {
      const data = await api.toggleFavorite(cat.slug);
      setCat({ ...cat, favorited: data.favorited });
    } catch (err) {
      setError(err instanceof Error ? err.message : "收藏失败，请稍后再试");
    } finally {
      setFavoriteBusy(false);
    }
  };

  const contactRescuer = async () => {
    if (!cat || contactBusy) return;
    setContactBusy(true);
    try {
      await api.contactRescuer(cat.slug);
      setContactStatus("联系请求已发送，消息中心可查看后续回复。");
    } catch (err) {
      setContactStatus(err instanceof Error ? err.message : "联系失败，请稍后再试");
    } finally {
      setContactBusy(false);
    }
  };

  const favoriteIconClass = cat?.favorited ? "w-6 h-6 text-error fill-current" : "w-6 h-6";

  if (loading) {
    return (
      <main className="max-w-[1200px] mx-auto md:px-10 md:pt-8 md:pb-24">
        <div className="h-[680px] bg-surface-container rounded-3xl animate-pulse mx-5 md:mx-0 mt-6" />
      </main>
    );
  }

  if (error || !cat) {
    return (
      <main className="max-w-[760px] mx-auto px-5 py-16">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 bg-surface-container rounded-full w-12 h-12 flex items-center justify-center text-primary shadow-sm"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="bg-error/10 text-error rounded-2xl p-5 font-medium">{error || "没有找到这只猫咪"}</div>
      </main>
    );
  }

  const heroImage = cat.galleryUrls[0] || cat.imageUrl;

  return (
    <main className="max-w-[1200px] mx-auto md:px-10 md:pt-8 md:pb-24">
      <div className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-4 py-4 md:px-10 bg-gradient-to-b from-black/20 to-transparent pointer-events-none md:hidden">
        <button
          onClick={() => navigate(-1)}
          className="pointer-events-auto bg-surface-container/80 backdrop-blur-md rounded-full w-12 h-12 flex items-center justify-center text-primary shadow-sm hover:bg-surface-container transition-colors active:scale-95"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex gap-2">
          <button
            onClick={toggleFavorite}
            disabled={favoriteBusy}
            className="pointer-events-auto bg-surface-container/80 backdrop-blur-md rounded-full w-12 h-12 flex items-center justify-center text-primary shadow-sm hover:bg-surface-container transition-colors active:scale-95"
          >
            <Heart className={favoriteIconClass} />
          </button>
          <button className="pointer-events-auto bg-surface-container/80 backdrop-blur-md rounded-full w-12 h-12 flex items-center justify-center text-primary shadow-sm hover:bg-surface-container transition-colors active:scale-95">
            <Share2 className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 relative">
        <div className="hidden md:flex absolute top-6 left-6 z-50 pointer-events-auto items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="bg-surface-container/80 backdrop-blur-md rounded-full w-12 h-12 flex items-center justify-center text-primary shadow-sm hover:bg-surface-container transition-colors active:scale-95"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
        </div>
        <div className="hidden md:flex absolute top-6 right-[44%] z-50 pointer-events-auto gap-2">
          <button
            onClick={toggleFavorite}
            disabled={favoriteBusy}
            className="bg-surface-container/80 backdrop-blur-md rounded-full w-12 h-12 flex items-center justify-center text-primary shadow-sm hover:bg-surface-container transition-colors active:scale-95"
          >
            <Heart className={favoriteIconClass} />
          </button>
          <button className="bg-surface-container/80 backdrop-blur-md rounded-full w-12 h-12 flex items-center justify-center text-primary shadow-sm hover:bg-surface-container transition-colors active:scale-95">
            <Share2 className="w-6 h-6" />
          </button>
        </div>

        <div className="md:col-span-7 relative h-[442px] md:h-[600px] w-full bg-surface-container-high md:rounded-3xl overflow-hidden group">
          <img
            src={heroImage}
            alt={cat.displayName}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/0 to-surface md:hidden"></div>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            <div className="w-8 h-2 rounded-full bg-primary"></div>
            {cat.galleryUrls.slice(1, 3).map((url) => (
              <div key={url} className="w-2 h-2 rounded-full bg-surface-container/70"></div>
            ))}
          </div>
        </div>

        <div className="md:col-span-5 px-5 md:px-0 -mt-6 md:mt-0 relative z-10 flex flex-col gap-8 pb-32 md:pb-0">
          <div className="bg-surface rounded-3xl shadow-ambient p-6 flex flex-col gap-4">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="font-heading text-3xl md:text-[40px] font-bold text-on-surface">
                  {cat.displayName}
                </h1>
                <p className="text-base text-on-surface-variant flex items-center gap-1 mt-1 font-medium">
                  <MapPin className="w-4 h-4 text-primary" />
                  距离 {cat.distanceKm}km
                </p>
              </div>
              <div className="bg-secondary-container text-on-secondary-container px-4 py-2 rounded-full flex items-center gap-1">
                <span className="font-semibold text-sm">
                  {cat.sexLabel} {cat.ageLabel}
                </span>
              </div>
            </div>

            <div className="w-full h-px bg-surface-container-high my-2"></div>

            <div className="grid grid-cols-3 gap-4 text-center">
              {[
                ["品种", cat.breed],
                ["体型", cat.size],
                ["花色", cat.coatColor],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col items-center p-3 bg-surface-container rounded-2xl">
                  <span className="font-semibold text-xs text-on-surface-variant mb-1">{label}</span>
                  <span className="text-sm text-on-surface font-semibold">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-heading text-2xl font-bold text-on-surface mb-4">关于{cat.name}</h2>
            <div className="flex flex-wrap gap-2">
              {cat.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-secondary/10 text-secondary border border-secondary/20 px-4 py-2 rounded-full font-semibold text-sm flex items-center gap-1"
                >
                  ✓ {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-surface-container-low rounded-3xl p-6">
            <p className="text-lg text-on-surface leading-relaxed">{cat.bio}</p>
          </div>

          <div>
            <h3 className="font-heading text-2xl font-bold text-on-surface mb-4">领养要求</h3>
            <ul className="flex flex-col gap-3">
              {cat.requirements.map((requirement) => (
                <li key={requirement} className="flex items-center gap-3 bg-surface rounded-2xl p-4 shadow-ambient">
                  <CheckCircle className="w-5 h-5 text-primary shrink-0" />
                  <span className="text-base text-on-surface">{requirement}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 w-full bg-surface/90 backdrop-blur-lg border-t border-surface-variant p-4 z-40 md:relative md:bg-transparent md:border-none md:max-w-[1200px] md:mx-auto md:p-0 md:mt-8">
        {contactStatus && (
          <p className="max-w-md mx-auto md:max-w-none md:text-right text-sm font-medium text-primary mb-3">
            {contactStatus}
          </p>
        )}
        <div className="flex flex-col md:flex-row gap-3 max-w-md mx-auto md:max-w-none md:justify-end">
          <button
            onClick={contactRescuer}
            disabled={contactBusy}
            className="w-full md:w-auto bg-surface text-primary border-2 border-primary font-bold text-sm py-4 px-8 rounded-full flex justify-center items-center gap-2 hover:bg-surface-variant transition-colors active:scale-95 disabled:opacity-60"
          >
            <MessageSquare className="w-5 h-5" />
            {contactBusy ? "发送中..." : "联系救助人"}
          </button>
          <Link to={`/adopt/${cat.slug}`} className="w-full md:w-auto">
            <button className="w-full bg-primary text-on-primary font-bold text-sm py-4 px-12 rounded-full flex justify-center items-center hover:bg-primary-container transition-colors active:scale-95 shadow-ambient">
              立即领养
            </button>
          </Link>
        </div>
      </div>
    </main>
  );
}
