import { ReportDetailPage } from "@/components/reports/ReportDetailPage";

export const dynamic = "force-dynamic";

type Props = { params: { id: string } };

export default function ReportDetailRoute({ params }: Props) {
  return <ReportDetailPage reportId={params.id} />;
}
