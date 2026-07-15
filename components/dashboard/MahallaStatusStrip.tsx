import Link from "next/link";
import type { MahallaStripItem } from "@/lib/kpi";
import { t, uz } from "@/lib/i18n/uz";

type MahallaStatusStripProps = {
  mahallas: MahallaStripItem[];
};

function scoreDot(score: number): string {
  if (score >= 80) return "bg-primary";
  if (score >= 50) return "bg-secondary-container";
  return "bg-error";
}

function scoreText(score: number): string {
  if (score >= 80) return "text-primary";
  if (score >= 50) return "text-secondary";
  return "text-error";
}

export function MahallaStatusStrip({ mahallas }: MahallaStatusStripProps) {
  const green = mahallas.filter((m) => m.score >= 80).length;
  const amber = mahallas.filter((m) => m.score >= 50 && m.score < 80).length;
  const red = mahallas.filter((m) => m.score < 50).length;
  const total = Math.max(1, mahallas.length);
  const attention = [...mahallas]
    .sort((a, b) => a.score - b.score || b.openReports - a.openReports)
    .slice(0, 3);

  return (
    <section className="rounded-xl border border-surface-container bg-white p-6 shadow-sm">
      <h3 className="mb-2 text-headline-md text-on-surface">
        {uz.dashboard.mahallaStatus}
      </h3>
      <p className="mb-6 text-label-sm text-on-surface-variant">
        {uz.dashboard.mahallaSubtitle}
      </p>

      <div className="mb-8 flex h-8 w-full overflow-hidden rounded-full">
        <div
          className="h-full bg-primary"
          style={{ width: `${(green / total) * 100}%` }}
        />
        <div
          className="h-full bg-secondary-container"
          style={{ width: `${(amber / total) * 100}%` }}
        />
        <div
          className="h-full bg-error"
          style={{ width: `${(red / total) * 100}%` }}
        />
      </div>

      <div className="space-y-4">
        <h4 className="text-label-md uppercase text-on-surface">
          {uz.dashboard.attentionZones}
        </h4>
        {attention.map((mahalla) => (
          <div
            key={mahalla.id}
            className="flex items-center justify-between rounded-lg bg-surface-container-low p-3"
          >
            <div className="flex items-center gap-3">
              <span className={`h-2 w-2 rounded-full ${scoreDot(mahalla.score)}`} />
              <span className="text-body-md">{mahalla.name} MFY</span>
            </div>
            <div className="flex items-center gap-4">
              <span className={`text-label-sm ${scoreText(mahalla.score)}`}>
                {t(uz.dashboard.reportsCount, { count: mahalla.openReports })}
              </span>
              <Link
                href={`/mahallas`}
                className="text-label-md text-primary hover:underline"
              >
                {uz.dashboard.view}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
