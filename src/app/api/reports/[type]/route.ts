import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import React from "react";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import {
  getGeneralReport,
  getChannelReport,
  getCourseReportData,
  getFormationReportData,
  getCommercialFunnelData,
  getCommercialRankingData,
} from "@/lib/data/reports.repository";
import {
  buildGeneralReportPdf,
  buildChannelReportPdf,
  buildCourseReportPdf,
  buildCommercialFunnelPdf,
  buildCommercialRankingPdf,
} from "@/lib/pdf/reports-pdf";

const REPORT_TYPES = ["general", "canal", "cursos", "comercial", "ranking"] as const;
type ReportType = (typeof REPORT_TYPES)[number];

const FILENAMES: Record<ReportType, string> = {
  general:   "informe-general",
  canal:     "informe-canal",
  cursos:    "informe-cursos",
  comercial: "informe-comercial",
  ranking:   "informe-por-comercial",
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ type: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "administracion") {
    return NextResponse.json({ error: "Sin permisos" }, { status: 401 });
  }

  const { type } = await params;
  if (!REPORT_TYPES.includes(type as ReportType)) {
    return NextResponse.json({ error: "Tipo de informe no válido" }, { status: 400 });
  }

  const sp = req.nextUrl.searchParams;
  const now = new Date();
  const year  = Number(sp.get("year"))  || now.getFullYear();
  const month = Number(sp.get("month")) || (now.getMonth() + 1);

  const reportType = type as ReportType;

  let doc: React.ReactElement<DocumentProps>;

  if (reportType === "general") {
    const data = await getGeneralReport(year, month);
    doc = buildGeneralReportPdf(data, year, month);
  } else if (reportType === "canal") {
    const data = await getChannelReport(year, month);
    doc = buildChannelReportPdf(data, year, month);
  } else if (reportType === "cursos") {
    const [data, formations] = await Promise.all([
      getCourseReportData(year, month),
      getFormationReportData(year, month),
    ]);
    doc = buildCourseReportPdf(data, formations, year, month);
  } else if (reportType === "comercial") {
    const data = await getCommercialFunnelData(year, month);
    doc = buildCommercialFunnelPdf(data, year, month);
  } else {
    const data = await getCommercialRankingData(year, month);
    doc = buildCommercialRankingPdf(data, year, month);
  }

  const buffer = await renderToBuffer(doc);
  const filename = `${FILENAMES[reportType]}-${year}-${String(month).padStart(2, "0")}.pdf`;

  return new NextResponse(buffer as unknown as BodyInit, {
    headers: {
      "Content-Type":        "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
