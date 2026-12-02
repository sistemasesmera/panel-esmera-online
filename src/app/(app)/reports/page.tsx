import type { Metadata } from "next";
import { requireRole } from "@/lib/auth/require-role";
import {
  getGeneralReport,
  getCourseReportData,
  getFormationReportData,
  getCommercialFunnelData,
  getCommercialRankingData,
} from "@/lib/data/reports.repository";
import { ReportsDashboard } from "@/components/features/reports/ReportsDashboard";

export const metadata: Metadata = { title: "Informes" };

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  await requireRole("administracion");
  const params = await searchParams;

  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth() + 1;
  if (params.mes) {
    const [y, m] = params.mes.split("-").map(Number);
    if (!isNaN(y) && !isNaN(m) && m >= 1 && m <= 12) { year = y; month = m; }
  }

  const [general, courses, formations, funnel, ranking] = await Promise.all([
    getGeneralReport(year, month),
    getCourseReportData(year, month),
    getFormationReportData(year, month),
    getCommercialFunnelData(year, month),
    getCommercialRankingData(year, month),
  ]);

  return (
    <ReportsDashboard
      year={year}
      month={month}
      general={general}
      courses={courses}
      formations={formations}
      funnel={funnel}
      ranking={ranking}
    />
  );
}
