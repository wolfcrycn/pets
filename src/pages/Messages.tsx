import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { api, type Message } from "../lib/api";

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

export default function Messages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    api
      .getMessages()
      .then((data) => {
        if (!cancelled) {
          setMessages(data.messages);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "消息加载失败");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="max-w-[900px] mx-auto px-5 md:px-10 py-8 space-y-6">
      <section className="bg-surface rounded-[2rem] p-6 md:p-8 shadow-ambient border border-surface-container">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-surface-container rounded-full flex items-center justify-center text-primary shadow-ambient">
            <MessageCircle className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-heading text-3xl font-bold text-on-surface">消息中心</h1>
            <p className="text-on-surface-variant text-base mt-1">领养申请和救助人回复会出现在这里。</p>
          </div>
        </div>
      </section>

      {error && <div className="bg-error/10 text-error rounded-2xl p-4 text-sm font-medium">{error}</div>}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-28 bg-surface-container rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : messages.length > 0 ? (
        <section className="space-y-4">
          {messages.map((message) => (
            <article
              key={message.id}
              className="bg-surface rounded-2xl p-5 shadow-ambient border border-surface-container flex gap-4"
            >
              <div className="w-11 h-11 rounded-full bg-primary-fixed flex items-center justify-center text-primary shrink-0">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <h2 className="font-heading text-lg font-bold text-on-surface">{message.title}</h2>
                  <span className="text-xs font-medium text-on-surface-variant shrink-0">
                    {formatDate(message.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">{message.body}</p>
                {message.cat && (
                  <Link
                    to={`/cat/${message.cat.slug}`}
                    className="inline-flex mt-3 text-sm font-semibold text-primary hover:underline"
                  >
                    查看 {message.cat.name}
                  </Link>
                )}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="py-16 flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-surface-container rounded-full flex items-center justify-center text-primary mb-6 shadow-ambient">
            <MessageCircle className="w-10 h-10" />
          </div>
          <h2 className="font-heading text-3xl font-bold text-on-surface mb-3">目前没有新的消息</h2>
          <p className="text-on-surface-variant text-center text-base max-w-md">
            当您申请领养或联系救助人后，回复将出现在这里。
          </p>
        </section>
      )}
    </main>
  );
}
