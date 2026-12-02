"use client";

import { fmt } from "@/lib/utils";
import { DownloadPdfButton } from "./DownloadPdfButton";
import type { CommercialRankingData } from "@/lib/data/reports.repository";

type Props = { data: CommercialRankingData; year: number; month: number };

const MEDALS = ["🥇", "🥈", "🥉"];

export function ComercialRankingReport({ data, year, month }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Comparativa por comercial</h2>
        <DownloadPdfButton type="ranking" year={year} month={month} />
      </div>

      {/* Closers */}
      <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <span className="text-sm font-bold text-slate-800">Ranking Closers</span>
          <span className="text-xs text-slate-400 font-medium">— contratos firmados en el mes</span>
        </div>
        {data.closers.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-400">Sin datos de closers para este mes</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide w-12">#</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Closer</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ventas</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ganancia</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ticket medio</th>
              </tr>
            </thead>
            <tbody>
              {data.closers.map((c, i) => (
                <tr key={c.name} className={i < data.closers.length - 1 ? "border-b border-slate-50" : ""}>
                  <td className="px-5 py-3.5 text-sm">
                    {i < 3 ? MEDALS[i] : <span className="text-slate-400 font-bold">{i + 1}</span>}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-800">{c.name}</td>
                  <td className="px-4 py-3.5 text-right text-slate-700">{c.ventas}</td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-900">{fmt(c.revenue)}</td>
                  <td className="px-5 py-3.5 text-right text-slate-600">{fmt(c.ticketMedio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Setters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <span className="text-sm font-bold text-slate-800">Ranking Setters</span>
          <span className="text-xs text-slate-400 font-medium">— leads cualificados en el mes</span>
        </div>
        {data.setters.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-400">Sin datos de setters para este mes</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide w-12">#</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Setter</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Leads asignados</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Citas agendadas</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Tasa cualif.</th>
              </tr>
            </thead>
            <tbody>
              {data.setters.map((s, i) => (
                <tr key={s.name} className={i < data.setters.length - 1 ? "border-b border-slate-50" : ""}>
                  <td className="px-5 py-3.5 text-sm">
                    {i < 3 ? MEDALS[i] : <span className="text-slate-400 font-bold">{i + 1}</span>}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-800">{s.name}</td>
                  <td className="px-4 py-3.5 text-right text-slate-700">{s.leadsAsignados}</td>
                  <td className="px-4 py-3.5 text-right font-semibold text-slate-900">{s.citasAgendadas}</td>
                  <td className="px-5 py-3.5 text-right">
                    <span className={`font-semibold ${s.tasaCualificacion >= 20 ? "text-green-600" : s.tasaCualificacion >= 10 ? "text-amber-600" : "text-slate-600"}`}>
                      {s.tasaCualificacion.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
