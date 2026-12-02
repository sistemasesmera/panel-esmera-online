"use client";

import { fmt } from "@/lib/utils";
import { DownloadPdfButton } from "./DownloadPdfButton";
import type { CommercialFunnelData } from "@/lib/data/reports.repository";

type Props = { data: CommercialFunnelData; year: number; month: number };

function TemperaturaBadge({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
        <span className="text-sm text-slate-700">{label}</span>
      </div>
      <span className="text-sm font-semibold text-slate-900">{count}</span>
    </div>
  );
}

export function CommercialFunnelReport({ data, year, month }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Informe comercial — Leads del mes</h2>
        <DownloadPdfButton type="comercial" year={year} month={month} />
      </div>

      {/* Pipeline KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total leads", value: data.total, color: "#6366f1", bg: "#eef2ff" },
          { label: "En proceso", value: data.open, color: "#f59e0b", bg: "#fffbeb" },
          { label: "Ganados", value: data.won, color: "#16a34a", bg: "#f0fdf4" },
          { label: "Perdidos", value: data.lost, color: "#dc2626", bg: "#fef2f2" },
        ].map(k => (
          <div key={k.label} className="bg-white rounded-2xl border border-slate-200/80 card-shadow px-5 py-5">
            <p className="text-2xl font-black" style={{ color: k.color }}>{k.value}</p>
            <p className="text-xs font-semibold text-slate-500 mt-1">{k.label}</p>
            {k.label === "Ganados" && data.total > 0 && (
              <p className="text-[11px] text-slate-400 mt-0.5">Conv. {data.conversionRate.toFixed(1)}%</p>
            )}
          </div>
        ))}
      </div>

      {data.total === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700">
          No hay leads registrados en este mes. Los datos del pipeline se sincronizan desde GHL al abrir la vista de Pipeline.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Temperatura */}
        <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow p-5">
          <p className="text-sm font-semibold text-slate-700 mb-3">Temperatura de leads</p>
          <div className="divide-y divide-slate-50">
            <TemperaturaBadge label="Caliente 🔥" count={data.temperaturas.caliente} color="#ef4444" />
            <TemperaturaBadge label="Templada 🌤" count={data.temperaturas.templada} color="#f59e0b" />
            <TemperaturaBadge label="Fría 🧊" count={data.temperaturas.fria} color="#60a5fa" />
            <TemperaturaBadge label="Sin valorar" count={data.temperaturas.sinTemperatura} color="#cbd5e1" />
          </div>
        </div>

        {/* Setter activity */}
        <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow p-5">
          <p className="text-sm font-semibold text-slate-700 mb-3">Leads por setter</p>
          {data.setterActivity.length === 0 ? (
            <p className="text-sm text-slate-400">Sin datos de setters</p>
          ) : (
            <div className="space-y-2.5">
              {data.setterActivity.map(s => {
                const pct = data.total > 0 ? (s.leads / data.total) * 100 : 0;
                return (
                  <div key={s.name}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-700 font-medium">{s.name}</span>
                      <span className="text-slate-900 font-semibold">{s.leads} leads ({pct.toFixed(0)}%)</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-sky-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Closer activity */}
      {data.closerActivity.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow p-5">
          <p className="text-sm font-semibold text-slate-700 mb-3">Leads gestionados por closer</p>
          <div className="space-y-2.5">
            {data.closerActivity.map(c => {
              const pct = data.total > 0 ? (c.leads / data.total) * 100 : 0;
              return (
                <div key={c.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-700 font-medium">{c.name}</span>
                    <span className="text-slate-900 font-semibold">{c.leads} leads ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-violet-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
