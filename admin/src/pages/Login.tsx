import { FormEvent, useState } from "react";
import { HeartHandshake, LockKeyhole } from "lucide-react";
import { api } from "../lib/api";

export default function Login({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api.login(password);
      onLogin();
    } catch (err) {
      setError(err instanceof Error ? err.message : "登录失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-screen">
      <section className="login-panel">
        <div className="login-brand">
          <div className="brand-mark large">
            <HeartHandshake size={30} />
          </div>
          <div>
            <p className="brand-name">心与胡须</p>
            <p className="brand-subtitle">PC 管理后台</p>
          </div>
        </div>

        <div className="login-copy">
          <h1>守护领养流程的每一步</h1>
          <p>录入猫咪、管理图片、审批申请，并把结果同步通知到用户 APP。</p>
        </div>

        <form onSubmit={submit} className="login-form">
          <label>
            管理员密码
            <div className="input-with-icon">
              <LockKeyhole size={18} />
              <input
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                placeholder="输入 ADMIN_PASSWORD"
                autoFocus
              />
            </div>
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" disabled={loading || !password.trim()}>
            {loading ? "登录中..." : "进入后台"}
          </button>
        </form>
      </section>
    </main>
  );
}
