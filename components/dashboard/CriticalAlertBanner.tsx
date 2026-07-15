import Link from "next/link";
import { t, uz } from "@/lib/i18n/uz";

type CriticalAlertBannerProps = {
  count: number;
};

export function CriticalAlertBanner({ count }: CriticalAlertBannerProps) {
  if (count <= 0) {
    return null;
  }

  return (
    <div className="flex animate-pulse flex-col items-center justify-between gap-4 rounded-xl border border-error/20 bg-error/10 p-4 md:flex-row">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-error text-white">
          <span className="material-symbols-outlined">warning</span>
        </div>
        <div>
          <p className="text-headline-md leading-tight text-error">
            {t(uz.dashboard.criticalTitle, { count })}
          </p>
          <p className="text-body-md text-on-surface-variant">
            {uz.dashboard.criticalBody}
          </p>
        </div>
      </div>
      <Link
        href="/reports?status=OPEN"
        className="whitespace-nowrap rounded-lg bg-error px-6 py-2.5 text-label-md text-white transition-opacity hover:opacity-90"
      >
        {uz.dashboard.criticalCta}
      </Link>
    </div>
  );
}
