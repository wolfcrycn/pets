import { Link, useLocation } from "react-router-dom";
import { Home, Search, MessageCircle, User, Bell, Menu } from "lucide-react";

export default function Navigation() {
  const location = useLocation();
  const path = location.pathname;

  // Don't show global nav in adopt flow or cat detail
  if (path.startsWith("/adopt") || path.startsWith("/cat")) return null;

  return (
    <>
      {/* Desktop Header */}
      <header className="hidden md:flex justify-between items-center px-10 h-20 w-full z-50 bg-surface shadow-ambient sticky top-0">
        <div className="flex items-center gap-4 text-primary">
          <Menu className="w-8 h-8 cursor-pointer hover:bg-surface-container-high rounded-full p-1 transition-colors" />
          <Link to="/" className="font-heading text-2xl font-bold tracking-tight">心与胡须</Link>
        </div>
        <nav className="flex gap-8">
          <Link to="/" className={`font-medium ${path === "/" ? "text-primary border-b-2 border-primary pb-1" : "text-on-surface-variant hover:text-primary transition-colors"}`}>首页</Link>
          <Link to="/discover" className={`font-medium ${path === "/discover" ? "text-primary border-b-2 border-primary pb-1" : "text-on-surface-variant hover:text-primary transition-colors"}`}>发现</Link>
          <Link to="/messages" className={`font-medium ${path === "/messages" ? "text-primary border-b-2 border-primary pb-1" : "text-on-surface-variant hover:text-primary transition-colors"}`}>消息</Link>
          <Link to="/profile" className={`font-medium ${path === "/profile" ? "text-primary border-b-2 border-primary pb-1" : "text-on-surface-variant hover:text-primary transition-colors"}`}>个人中心</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Bell className="w-6 h-6 text-primary cursor-pointer hover:opacity-80 transition-opacity" />
          <Link to="/profile">
            <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-primary font-bold overflow-hidden border-2 border-primary cursor-pointer active:scale-95 transition-transform">
              <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuAt5DLaq_7Nr65iNHm9xehE5pYqnYvWfvtV8vmf86A5wc-P7OrGrHGDgVkAeBiXIlCqLunI41pml82eGemuxoTCgVI7rZkC_QeN2tZYV_ashEWeMUUQXql_6O83pgMB6AiitbSVz09VyeC6Yl7MQS8plbKJDh3dI5O74v4MYyAhFv_5oVI68hnS76NTv03Y4SjaDt2IErVQeBL8SQdwZB6Et0laDkgyEQFL5-ypXo25ubYEJHmoRhgqad4UsibDmoL2D0yipUs6jaZd" alt="Sarah Miller Profile Picture" className="w-full h-full object-cover" />
            </div>
          </Link>
        </div>
      </header>

      {/* Mobile Header (simplified) */}
      <header className="md:hidden flex justify-between items-center px-4 h-16 w-full z-50 bg-surface shadow-ambient sticky top-0">
        <Menu className="w-7 h-7 text-primary cursor-pointer active:scale-95 transition-transform" />
        <Link to="/" className="font-heading text-xl font-bold text-primary tracking-tight">心与胡须</Link>
        <Bell className="w-6 h-6 text-primary cursor-pointer active:scale-95 transition-transform" />
      </header>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-4 pt-2 bg-surface-container shadow-[0_-10px_40px_rgba(151,67,36,0.05)] rounded-t-xl">
        <Link to="/" className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-xl active:scale-90 transition-all duration-200 ${path === "/" ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant hover:bg-surface-container-high"}`}>
          <Home className={`w-6 h-6 mb-1 ${path === "/" ? "fill-current" : ""}`} strokeWidth={path === "/" ? 2 : 1.5} />
          <span className={`text-[12px] font-heading ${path === "/" ? "font-bold" : ""}`}>首页</span>
        </Link>
        <Link to="/discover" className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-xl active:scale-90 transition-all duration-200 ${path === "/discover" ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant hover:bg-surface-container-high"}`}>
          <Search className={`w-6 h-6 mb-1 ${path === "/discover" ? "fill-current" : ""}`} strokeWidth={path === "/discover" ? 2 : 1.5} />
          <span className={`text-[12px] font-heading ${path === "/discover" ? "font-bold" : ""}`}>发现</span>
        </Link>
        <Link to="/messages" className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-xl active:scale-90 transition-all duration-200 relative ${path === "/messages" ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant hover:bg-surface-container-high"}`}>
          <div className="absolute top-1.5 right-6 w-2 h-2 bg-primary rounded-full" />
          <MessageCircle className={`w-6 h-6 mb-1 ${path === "/messages" ? "fill-current" : ""}`} strokeWidth={path === "/messages" ? 2 : 1.5} />
          <span className={`text-[12px] font-heading ${path === "/messages" ? "font-bold" : ""}`}>消息</span>
        </Link>
        <Link to="/profile" className={`flex flex-col items-center justify-center px-4 py-1.5 rounded-xl active:scale-90 transition-all duration-200 ${path === "/profile" ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant hover:bg-surface-container-high"}`}>
          <User className={`w-6 h-6 mb-1 ${path === "/profile" ? "fill-current" : ""}`} strokeWidth={path === "/profile" ? 2 : 1.5} />
          <span className={`text-[12px] font-heading ${path === "/profile" ? "font-bold" : ""}`}>我的</span>
        </Link>
      </nav>
    </>
  );
}
