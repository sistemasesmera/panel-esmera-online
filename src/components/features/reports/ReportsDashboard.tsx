"use client";

import { useState } from "react";
import { MonthSelector } from "@/components/features/dashboard/month-selector";
import { GeneralReport } from "./GeneralReport";
import { CourseReport } from "./CourseReport";
import { CommercialFunnelReport } from "./CommercialFunnelReport";
import { ComercialRankingReport } from "./ComercialRankingReport";
import type {
  GeneralReportData,
  CourseReportItem,
  FormationReportItem,
  CommercialFunnelData,
  CommercialRankingData,
} from "@/lib/data/reports.repository";

type Tab = "general" | "cursos" | "comercial" | "ranking";

const TABS: { id: Tab; label: string }[] = [
  { id: "general",   label: "General" },
  { id: "cursos",    label: "Por curso y formación" },
  { id: "comercial", label: "Comercial" },
  { id: "ranking",   label: "Por comercial" },
];

type Props = {
  year:       number;
  month:      number;
  general:    GeneralReportData;
  courses:    CourseReportItem[];
  formations: FormationReportItem[];
  funnel:     CommercialFunnelData;
  ranking:    CommercialRankingData;
};

export function ReportsDashboard({ year, month, general, courses, formations, funnel, ranking }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("general");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Informes</h1>
          <p className="text-sm text-slate-500 mt-0.5">Análisis de rendimiento mensual</p>
        </div>
        <MonthSelector year={year} month={month} />
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "general"   && <GeneralReport key={`${year}-${month}`} data={general} year={year} month={month} />}
      {activeTab === "cursos"    && <CourseReport courses={courses} formations={formations} year={year} month={month} />}
      {activeTab === "comercial" && <CommercialFunnelReport data={funnel} year={year} month={month} />}
      {activeTab === "ranking"   && <ComercialRankingReport data={ranking} year={year} month={month} />}
    </div>
  );
}
