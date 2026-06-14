import { ClipboardCheck, HeartHandshake, LogOut, PlusCircle, Rows3, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import type { Session } from "../lib/api";

export type AdminView = "pets" | "new-pet" | "applications";

const navItems: Array<{ id: AdminView; label: string; icon: ReactNode }> = [
  { id: "pets", label: "宠物信息", icon: <Rows3 size={20} /> },
  { id: "new-pet", label: "录入宠物", icon: <PlusCircle size={20} /> },
  { id: "applications", label: "领养审批", icon: <ClipboardCheck size={20} /> },
];

export default function Layout({
  currentView,
  onViewChange,
  onLogout,
  session,
  children,
}: {
  currentView: AdminView;
  onViewChange: (view: AdminView) => void;
  onLogout: () => void;
  session: Session | null;
  children: ReactNode;
}) {
  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-mark">
            <HeartHandshake size={24} />
          </div>
          <div>
            <p className="brand-name">心与胡须</p>
            <p className="brand-subtitle">管理后台</p>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${currentView === item.id ? "active" : ""}`}
              onClick={() => onViewChange(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-card">
          <div className="sidebar-card-icon">
            <ShieldCheck size={19} />
          </div>
          <div>
            <p>服务端安全连接</p>
            <span>Supabase service role 仅在后台使用</span>
          </div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div>
            <p className="topbar-label">Admin Console</p>
            <h1>流浪猫领养运营台</h1>
          </div>
          <div className="topbar-actions">
            <span className={`connection-dot ${session?.supabaseConfigured ? "ready" : ""}`} />
            <span className="connection-text">
              {session?.supabaseConfigured ? "Supabase 已连接" : "等待 Supabase 配置"}
            </span>
            <button className="ghost-button" onClick={onLogout}>
              <LogOut size={18} />
              退出
            </button>
          </div>
        </header>

        <main className="content-area">{children}</main>
      </div>
    </div>
  );
}
