import { PageHeader } from "@/components/ui/PageHeader";
import { uz } from "@/lib/i18n/uz";

type PlaceholderPageProps = {
  title: string;
};

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <div>
      <PageHeader title={title} subtitle={uz.common.comingSoonSubtitle} />
      <div className="rounded-card border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-16 text-center">
        <span className="material-symbols-outlined text-4xl text-outline">
          construction
        </span>
        <p className="mt-3 text-sm text-on-surface-variant">
          {uz.common.comingSoonBody}
        </p>
      </div>
    </div>
  );
}
