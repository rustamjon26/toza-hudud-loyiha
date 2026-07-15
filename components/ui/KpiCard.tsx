type KpiCardProps = {
  label: string;
  value: React.ReactNode;
  icon: string;
  tone?: "default" | "warning" | "critical" | "success";
  delta?: string;
  deltaTone?: "up" | "down" | "neutral";
  hint?: string;
};

const ICON_TONES = {
  default: "bg-surface-container-high text-secondary",
  warning: "bg-secondary-container/30 text-secondary",
  critical: "bg-error-container/20 text-error",
  success: "bg-primary-fixed/30 text-primary",
} as const;

export function KpiCard({
  label,
  value,
  icon,
  tone = "default",
  delta,
  deltaTone = "neutral",
  hint,
}: KpiCardProps) {
  return (
    <div className="rounded-xl border border-surface-container bg-white p-stack-lg shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-2 flex items-start justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg ${ICON_TONES[tone]}`}
        >
          <span className="material-symbols-outlined">{icon}</span>
        </div>
        {delta ? (
          <span
            className={`flex items-center gap-1 text-label-md ${
              deltaTone === "up"
                ? "text-primary"
                : deltaTone === "down"
                  ? "text-error"
                  : "text-on-surface-variant"
            }`}
          >
            {deltaTone !== "neutral" ? (
              <span className="material-symbols-outlined text-[14px]">
                {deltaTone === "up" ? "arrow_upward" : "arrow_downward"}
              </span>
            ) : null}
            {delta}
          </span>
        ) : hint ? (
          <span className="text-label-md text-on-surface-variant">{hint}</span>
        ) : null}
      </div>
      <p className="text-display-lg text-on-surface">{value}</p>
      <p className="text-label-md text-on-surface-variant">{label}</p>
    </div>
  );
}
