import { CheckCircle2, Clock3, RefreshCw, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import StatusPill from "../components/StatusPill";
import { api, type AdoptionApplication } from "../lib/api";

const statusOptions = [
  { label: "全部", value: "" },
  { label: "待审核", value: "pending" },
  { label: "审核中", value: "reviewing" },
  { label: "已通过", value: "approved" },
  { label: "未通过", value: "rejected" },
];

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

export default function Applications() {
  const [applications, setApplications] = useState<AdoptionApplication[]>([]);
  const [status, setStatus] = useState("");
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadApplications = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getApplications();
      setApplications(data.applications);
    } catch (err) {
      setError(err instanceof Error ? err.message : "申请列表加载失败");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadApplications();
  }, []);

  const filteredApplications = useMemo(() => {
    if (!status) return applications;
    return applications.filter((application) => application.status === status);
  }, [applications, status]);

  const action = async (
    application: AdoptionApplication,
    handler: (id: string) => Promise<{ application: AdoptionApplication }>,
    message: string,
  ) => {
    setBusyId(application.id);
    setError("");
    setSuccess("");
    try {
      await handler(application.id);
      setSuccess(message);
      await loadApplications();
    } catch (err) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setBusyId("");
    }
  };

  const totals = {
    pending: applications.filter((item) => item.status === "pending").length,
    reviewing: applications.filter((item) => item.status === "reviewing").length,
    approved: applications.filter((item) => item.status === "approved").length,
  };

  return (
    <div className="page-stack">
      <section className="metric-grid">
        <div className="metric-card">
          <span>待审核</span>
          <strong>{totals.pending}</strong>
        </div>
        <div className="metric-card">
          <span>审核中</span>
          <strong>{totals.reviewing}</strong>
        </div>
        <div className="metric-card">
          <span>已通过</span>
          <strong>{totals.approved}</strong>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="section-label">Applications</p>
            <h2>领养申请审批</h2>
          </div>
          <div className="toolbar">
            <div className="segmented">
              {statusOptions.map((option) => (
                <button
                  key={option.label}
                  className={status === option.value ? "active" : ""}
                  onClick={() => setStatus(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <button className="secondary-button" onClick={loadApplications} disabled={loading}>
              <RefreshCw size={17} />
              刷新
            </button>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success">{success}</p>}

        <div className="application-list">
          {loading ? (
            <div className="empty-state">加载中...</div>
          ) : filteredApplications.length > 0 ? (
            filteredApplications.map((application) => (
              <article className="application-card" key={application.id}>
                <div className="application-main">
                  {application.cat?.imageUrl && <img src={application.cat.imageUrl} alt={application.cat.name} />}
                  <div>
                    <div className="application-title">
                      <h3>{application.cat?.name || "未知猫咪"}</h3>
                      <StatusPill status={application.status} />
                    </div>
                    <p>
                      申请人：{application.applicantName} · {application.phone}
                    </p>
                    <p>提交时间：{formatDate(application.createdAt)}</p>
                  </div>
                </div>

                <div className="application-detail">
                  <span>住址：{application.address}</span>
                  <span>住房：{application.housingType}</span>
                  <span>面积：{application.homeSize}</span>
                  <span>封窗：{application.enclosedBalcony ? "是" : "否"}</span>
                  <span>其他宠物：{application.otherPets ? "有" : "无"}</span>
                  <span>经验：{application.experience}</span>
                </div>

                <div className="review-row">
                  <input
                    value={rejectReasons[application.id] || ""}
                    onChange={(event) =>
                      setRejectReasons((current) => ({ ...current, [application.id]: event.target.value }))
                    }
                    placeholder="拒绝原因，可选"
                  />
                  <div className="review-actions">
                    <button
                      className="secondary-button"
                      disabled={busyId === application.id}
                      onClick={() =>
                        action(application, api.reviewApplication, "申请已标记为审核中")
                      }
                    >
                      <Clock3 size={17} />
                      审核中
                    </button>
                    <button
                      className="danger-button"
                      disabled={busyId === application.id}
                      onClick={() =>
                        action(
                          application,
                          (id) => api.rejectApplication(id, rejectReasons[application.id] || ""),
                          "已拒绝申请，并通知用户",
                        )
                      }
                    >
                      <XCircle size={17} />
                      拒绝
                    </button>
                    <button
                      className="primary-button small"
                      disabled={busyId === application.id}
                      onClick={() =>
                        action(application, api.approveApplication, "已通过申请，宠物已在 APP 下线并通知用户")
                      }
                    >
                      <CheckCircle2 size={17} />
                      通过
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">暂无匹配的申请</div>
          )}
        </div>
      </section>
    </div>
  );
}
