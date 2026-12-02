"use client";

import { fmt } from "@/lib/utils";
import { DownloadPdfButton } from "./DownloadPdfButton";
import type { ChannelData } from "@/lib/data/reports.repository";

type Props = { data: ChannelData[]; year: number; month: number };

const CANAL_COLORS: Record<string, string> = {
  "Meta Ads": "bg-blue-500",
  "Orgánico": "bg-green-500",
  "Web": "bg-violet-500",
  "Sin origen": "bg-slate-400",
};

function colorFor(canal: string) {
  return CANAL_COLORS[canal] ?? "bg-orange-400";
}

export function ChannelReport({ data, year, month }: Props) {
  const totalLeads = data.reduce((s, c) => s + c.leadsNuevos, 0);
  const totalConv = data.reduce((s, c) => s + c.conversiones, 0);
  const totalGanancia = data.reduce((s, c) => s + c.revenue, 0);
  const maxGanancia = Math.max(...data.map(c => c.revenue), 1);

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow p-10 text-center text-slate-400 text-sm">
        Sin datos de canal para este mes
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Rendimiento por canal</h2>
        <DownloadPdfButton type="canal" year={year} month={month} />
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Leads nuevos", value: totalLeads },
          { label: "Conversiones", value: totalConv },
          { label: "Tasa global", value: totalLeads > 0 ? (totalConv / totalLeads * 100).toFixed(1) + "%" : "—" },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200/80 card-shadow px-5 py-4">
            <p className="text-xl font-black text-slate-900">{k.value}</p>
            <p className="text-xs font-semibold text-slate-500 mt-1">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Channel table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Canal</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Leads</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Conversiones</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Conv. %</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ganancia</th>
              <th className="px-5 py-3 w-32"></th>
            </tr>
          </thead>
          <tbody>
            {data.map((c, i) => (
              <tr key={c.canal} className={i < data.length - 1 ? "border-b border-slate-50" : ""}>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${colorFor(c.canal)}`} />
                    <span className="font-medium text-slate-800">{c.canal}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-right text-slate-700">{c.leadsNuevos}</td>
                <td className="px-4 py-3.5 text-right text-slate-700">{c.conversiones}</td>
                <td className="px-4 py-3.5 text-right">
                  <span className={`font-semibold ${c.tasaConversion >= 10 ? "text-green-600" : c.tasaConversion >= 5 ? "text-amber-600" : "text-red-500"}`}>
                    {c.tasaConversion.toFixed(1)}%
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right font-semibold text-slate-900">{fmt(c.revenue)}</td>
                <td className="px-5 py-3.5">
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden w-full">
                    <div className={`h-full rounded-full ${colorFor(c.canal)}`} style={{ width: `${(c.revenue / maxGanancia) * 100}%` }} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-slate-200 bg-slate-50">
              <td className="px-5 py-3 text-xs font-bold text-slate-600">Total</td>
              <td className="px-4 py-3 text-right text-xs font-bold text-slate-700">{totalLeads}</td>
              <td className="px-4 py-3 text-right text-xs font-bold text-slate-700">{totalConv}</td>
              <td className="px-4 py-3 text-right text-xs font-bold text-slate-700">
                {totalLeads > 0 ? (totalConv / totalLeads * 100).toFixed(1) : 0}%
              </td>
              <td className="px-4 py-3 text-right text-xs font-bold text-slate-900">{fmt(totalGanancia)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
