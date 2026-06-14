import { useEffect, useState } from "react";
import Layout, { type AdminView } from "./components/Layout";
import { api, type Session } from "./lib/api";
import Applications from "./pages/Applications";
import Login from "./pages/Login";
import NewPet from "./pages/NewPet";
import Pets from "./pages/Pets";

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [view, setView] = useState<AdminView>("pets");
  const [loading, setLoading] = useState(true);

  const refreshSession = async () => {
    const data = await api.getSession();
    setSession(data);
  };

  useEffect(() => {
    refreshSession()
      .catch(() => setSession({ authenticated: false, supabaseConfigured: false, adminConfigured: false }))
      .finally(() => setLoading(false));
  }, []);

  const logout = async () => {
    await api.logout().catch(() => undefined);
    setSession((current) =>
      current ? { ...current, authenticated: false } : { authenticated: false, supabaseConfigured: false, adminConfigured: false },
    );
  };

  if (loading) {
    return (
      <main className="loading-screen">
        <div className="loading-card">正在连接管理后台...</div>
      </main>
    );
  }

  if (!session?.authenticated) {
    return <Login onLogin={refreshSession} />;
  }

  return (
    <Layout currentView={view} onViewChange={setView} onLogout={logout} session={session}>
      {view === "pets" && <Pets />}
      {view === "new-pet" && <NewPet onCreated={() => setView("pets")} />}
      {view === "applications" && <Applications />}
    </Layout>
  );
}
