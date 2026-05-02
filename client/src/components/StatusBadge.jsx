const STATUS_CLASS = {
  Reported: "badge badge-reported",
  Acknowledged: "badge badge-ack",
  "In Progress": "badge badge-progress",
  Resolved: "badge badge-resolved",
  Rejected: "badge badge-rejected",
};

export default function StatusBadge({ status }) {
  return <span className={STATUS_CLASS[status] || "badge"}>{status}</span>;
}
