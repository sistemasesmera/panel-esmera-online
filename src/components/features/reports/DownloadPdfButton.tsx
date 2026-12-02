"use client";

import { FileDown } from "lucide-react";

type Props = {
  type: "general" | "canal" | "cursos" | "comercial" | "ranking";
  year: number;
  month: number;
};

export function DownloadPdfButton({ type, year, month }: Props) {
  const href = `/api/reports/${type}?year=${year}&month=${month}`;

  return (
    <a
      href={href}
      download
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors no-underline"
    >
      <FileDown className="h-3.5 w-3.5" />
      Descargar PDF
    </a>
  );
}
