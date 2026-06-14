import type { AdoptionApplication, Pet } from "../lib/api";

type Status = Pet["status"] | AdoptionApplication["status"];

const labels: Record<Status, string> = {
  available: "可领养",
  pending: "待审核",
  reviewing: "审核中",
  approved: "已通过",
  rejected: "未通过",
  adopted: "已领养",
};

export default function StatusPill({ status }: { status: Status }) {
  return <span className={`status-pill status-${status}`}>{labels[status]}</span>;
}
