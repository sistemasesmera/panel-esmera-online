"use client";

import { fmt } from "@/lib/utils";
import { DownloadPdfButton } from "./DownloadPdfButton";
import type { CourseReportItem, FormationReportItem } from "@/lib/data/reports.repository";

type Props = {
  courses:    CourseReportItem[];
  formations: FormationReportItem[];
  year:       number;
  month:      number;
};

function CourseTable({ data }: { data: CourseReportItem[] }) {
  const totalGanancia = data.reduce((s, c) => s + c.revenue, 0);
  const totalCount    = data.reduce((s, c) => s + c.count, 0);
  const maxGanancia   = Math.max(...data.map(c => c.revenue), 1);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide w-8">#</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Curso</th>
            <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Matrículas</th>
            <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ganancia</th>
            <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ticket medio</th>
            <th className="px-5 py-3 w-36 text-xs font-semibold text-slate-500 uppercase tracking-wide">% Ganancia</th>
          </tr>
        </thead>
        <tbody>
          {data.map((c, i) => (
            <tr key={c.course_id ?? i} className={i < data.length - 1 ? "border-b border-slate-50" : ""}>
              <td className="px-5 py-3.5 text-xs text-slate-400 font-bold">{i + 1}</td>
              <td className="px-4 py-3.5">
                <span className="font-medium text-slate-800">{c.course_name}</span>
              </td>
              <td className="px-4 py-3.5 text-right text-slate-700">{c.count}</td>
              <td className="px-4 py-3.5 text-right font-semibold text-slate-900">{fmt(c.revenue)}</td>
              <td className="px-4 py-3.5 text-right text-slate-600">{fmt(c.ticketMedio)}</td>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-teal-500" style={{ width: `${(c.revenue / maxGanancia) * 100}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-slate-600 w-10 text-right">{c.revenueShare.toFixed(0)}%</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-slate-200 bg-slate-50">
            <td />
            <td className="px-4 py-3 text-xs font-bold text-slate-600">Total</td>
            <td className="px-4 py-3 text-right text-xs font-bold text-slate-700">{totalCount}</td>
            <td className="px-4 py-3 text-right text-xs font-bold text-slate-900">{fmt(totalGanancia)}</td>
            <td className="px-4 py-3 text-right text-xs font-bold text-slate-700">
              {totalCount > 0 ? fmt(totalGanancia / totalCount) : "—"}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function FormationTable({ data }: { data: FormationReportItem[] }) {
  const totalGanancia = data.reduce((s, f) => s + f.revenue, 0);
  const totalCount    = data.reduce((s, f) => s + f.count, 0);
  const maxGanancia   = Math.max(...data.map(f => f.revenue), 1);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide w-8">#</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Formación</th>
            <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Matrículas</th>
            <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ganancia</th>
            <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Ticket medio</th>
            <th className="px-5 py-3 w-36 text-xs font-semibold text-slate-500 uppercase tracking-wide">% Ganancia</th>
          </tr>
        </thead>
        <tbody>
          {data.map((f, i) => (
            <tr key={f.formation_id ?? i} className={i < data.length - 1 ? "border-b border-slate-50" : ""}>
              <td className="px-5 py-3.5 text-xs text-slate-400 font-bold">{i + 1}</td>
              <td className="px-4 py-3.5">
                <span className="font-medium text-slate-800">{f.formation_name}</span>
              </td>
              <td className="px-4 py-3.5 text-right text-slate-700">{f.count}</td>
              <td className="px-4 py-3.5 text-right font-semibold text-slate-900">{fmt(f.revenue)}</td>
              <td className="px-4 py-3.5 text-right text-slate-600">{fmt(f.ticketMedio)}</td>
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-violet-500" style={{ width: `${(f.revenue / maxGanancia) * 100}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-slate-600 w-10 text-right">{f.revenueShare.toFixed(0)}%</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-slate-200 bg-slate-50">
            <td />
            <td className="px-4 py-3 text-xs font-bold text-slate-600">Total</td>
            <td className="px-4 py-3 text-right text-xs font-bold text-slate-700">{totalCount}</td>
            <td className="px-4 py-3 text-right text-xs font-bold text-slate-900">{fmt(totalGanancia)}</td>
            <td className="px-4 py-3 text-right text-xs font-bold text-slate-700">
              {totalCount > 0 ? fmt(totalGanancia / totalCount) : "—"}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function CourseReport({ courses, formations, year, month }: Props) {
  const totalGanancia = courses.reduce((s, c) => s + c.revenue, 0);
  const totalCount    = courses.reduce((s, c) => s + c.count, 0);

  if (courses.length === 0 && formations.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow p-10 text-center text-slate-400 text-sm">
        Sin datos de cursos para este mes
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Rendimiento por curso y formación</h2>
        <DownloadPdfButton type="cursos" year={year} month={month} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow px-5 py-4">
          <p className="text-xl font-black text-slate-900">{fmt(totalGanancia)}</p>
          <p className="text-xs font-semibold text-slate-500 mt-1">Ganancia total</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 card-shadow px-5 py-4">
          <p className="text-xl font-black text-slate-900">{totalCount}</p>
          <p className="text-xs font-semibold text-slate-500 mt-1">Matrículas totales</p>
        </div>
      </div>

      {formations.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide">Por formación</h3>
          <FormationTable data={formations} />
        </div>
      )}

      {courses.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide">Por curso individual</h3>
          <CourseTable data={courses} />
        </div>
      )}
    </div>
  );
}
