const STYLES: Record<string, string> = {
  ready: "bg-green-100 text-green-900",
  failed: "bg-red-100 text-red-900",
  pending: "bg-amber-100 text-amber-900",
  open: "bg-blue-100 text-blue-900",
  complete: "bg-gray-200 text-gray-900",
  entered: "bg-green-100 text-green-900",
};


function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const colorClass = STYLES[status] ?? STYLES.pending;

  return (
    <span
      className={`inline-block shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${colorClass}`}
    >
      {label ?? status}
    </span>
  );
}

export default StatusBadge;
