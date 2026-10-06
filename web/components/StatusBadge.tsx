type StatusBadgeProps = {
  active: boolean;
};

export function StatusBadge({ active }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
        active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-600"
      }`}
    >
      <span className={`size-1.5 rounded-full ${active ? "bg-green-600" : "bg-gray-500"}`} />
      {active ? "Activo" : "Inactivo"}
    </span>
  );
}
