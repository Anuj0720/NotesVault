const STYLES = {
  approved: "bg-status-approvedBg text-status-approved",
  pending: "bg-status-pendingBg text-status-pending",
  rejected: "bg-status-rejectedBg text-status-rejected",
  locked: "bg-status-neutralBg text-muted",
};

const LABELS = {
  approved: "Approved",
  pending: "Pending",
  rejected: "Rejected",
  locked: "Request access",
};

export default function Badge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${STYLES[status] ?? STYLES.locked}`}
    >
      {LABELS[status] ?? LABELS.locked}
    </span>
  );
}
