"use client";

import { useState } from "react";
import { TrendingUp, Euro, BookMarked, Receipt, Percent } from "lucide-react";
import { fmt } from "@/lib/utils";
import { saveMonthlyCostAction } from "@/app/(app)/reports/actions";
import { DownloadPdfButton } from "./DownloadPdfButton";
import type { GeneralReportData } from "@/lib/data/reports.repository";

type Props = { data: GeneralReportData; year: number; month: number };

function KpiCard({ label, value, sub, icon: Icon, accent, bg }: { label: string; value: string; sub?: string; icon: React.ComponentType<{ className?: string }>; accent: string; bg: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 px-5 py-5 card-shadow flex flex-col gap-3">
      <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ background: bg, color: accent }}>
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-2xl font-black text-slate-900 leading-none">{value}</p>
        <p className="text-xs font-semibold text-slate-500 mt-1">{label}</p>
        {sub && <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export function GeneralReport({ data, year, month }: Props) {
  const [investmentInput, setInvestmentInput] = useState(data.investment?.toString() ?? "");
  const [localInvestment, setLocalInvestment] = useState<number | null>(data.investment);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const margin = localInvestment !== null ? data.revenue - localInvestment : null;
  const roi = localInvestment !== null && localInvestment > 0 ? ((data.revenue - localInvestment) / localInvestment) * 100 : null;

  const handleSave = async () => {
    const amount = parseFloat(investmentInput.replace(",", "."));
    if (isNaN(amount) || amount < 0) return;
    setPending(true);
    setSaveError(null);
    try {
      const result = await saveMonthlyCostAction(year, month, amount);
      if (result.ok) {
        setLocalInvestment(amount);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      } else {
        setSaveError(result.error);
      }
    } finally {
      setPending(false);
    }
  };

  const maxWeekRevenue = Math.max(...data.weeklyBreakdown.map(w => w.revenue), 1);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Resumen general</h2>
        <DownloadPdfButton type="general" year={year} month={month} />
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Ganancia" value={fmt(data.revenue)} sub={`${data.firmados} contratos firmados`} icon={Euro} accent="#0d9488" bg="#f0fdfa" />
        <KpiCard label="Matrículas" value={String(data.enrollmentCount)} sub="Nuevas en el mes" icon={BookMarked} accent="#6366f1" bg="#eef2ff" />
        <KpiCard label="Ticket medio" value={fmt(data.ticketMedio)} icon={Receipt} accent="#f59e0b" bg="#fffbeb" />
        {margin !== null
          ? <KpiCard label="Margen neto" value={fmt(margin)} sub={roi !== null ? `ROI ${roi.toFixed(0)}%` : undefined} icon={TrendingUp} accent={margin >= 0 ? "#16a34a" : "#dc2626"} bg={margin >= 0 ? "#f0fdf4" : "#fef2f2"} />
          : <KpiCard label="Rentabilidad" value="Sin datos" sub="Introduce la inversión" icon={Percent} accent="#94a3b8" bg="#f8fafc" />
        }
      </div>

      {/* Investment input */}
      <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow p-5">
        <p className="text-sm font-semibold text-slate-700 mb-3">Inversión publicitaria del mes</p>
        <div className="flex items-center gap-3">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">€</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={investmentInput}
              onChange={e => setInvestmentInput(e.target.value)}
              placeholder="0"
              className="pl-7 pr-3 py-2 text-sm border border-slate-200 rounded-lg w-40 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
            />
          </div>
          <button
            onClick={handleSave}
            disabled={pending}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-50 transition-colors"
          >
            {saved ? "Guardado ✓" : pending ? "Guardando…" : "Guardar"}
          </button>
          {localInvestment !== null && !saveError && (
            <p className="text-xs text-slate-500">
              Inversión actual: <strong>{fmt(localInvestment)}</strong>
              {roi !== null && <> · ROI: <strong className={roi >= 0 ? "text-green-600" : "text-red-600"}>{roi.toFixed(1)}%</strong></>}
            </p>
          )}
          {saveError && (
            <p className="text-xs text-red-600 font-medium">Error al guardar: {saveError}</p>
          )}
        </div>
      </div>

      {/* Weekly breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow p-5">
        <p className="text-sm font-semibold text-slate-700 mb-4">Evolución semanal</p>
        <div className="space-y-3">
          {data.weeklyBreakdown.map(w => (
            <div key={w.label}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-slate-700">{w.label} <span className="text-slate-400">({w.from} – {w.to})</span></span>
                <span className="font-semibold text-slate-900">{fmt(w.revenue)} · {w.count} contratos</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-teal-500 transition-all"
                  style={{ width: `${(w.revenue / maxWeekRevenue) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow p-5">
          <p className="text-sm font-semibold text-slate-700 mb-3">Forma de pago</p>
          <div className="space-y-2">
            {[
              { label: "Contado", count: data.contado, color: "bg-teal-500" },
              { label: "Financiado", count: data.financiado, color: "bg-violet-500" },
            ].map(item => {
              const pct = data.firmados > 0 ? (item.count / data.firmados) * 100 : 0;
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600">{item.label}</span>
                    <span className="font-semibold text-slate-900">{item.count} ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {data.financiadores.length > 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow p-5">
            <p className="text-sm font-semibold text-slate-700 mb-3">Financiadores</p>
            <div className="space-y-2">
              {data.financiadores.map(f => (
                <div key={f.name} className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 capitalize">{f.name}</span>
                  <div className="text-right">
                    <span className="font-semibold text-slate-900">{fmt(f.amount)}</span>
                    <span className="text-xs text-slate-400 ml-1">({f.count})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
