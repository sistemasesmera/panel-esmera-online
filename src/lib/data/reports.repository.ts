import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

// ── Helpers ───────────────────────────────────────────────────────────────────

function normalizeOrigen(origen: string | null): string {
  if (!origen) return "Sin origen";
  const v = origen.trim().toLowerCase();
  if (v === "meta ads" || v === "meta_ads") return "Meta Ads";
  if (v === "web") return "Web";
  if (v === "orgánico" || v === "organico") return "Orgánico";
  return origen.trim();
}

function monthRange(year: number, month: number) {
  return {
    start: new Date(year, month - 1, 1).toISOString(),
    end: new Date(year, month, 1).toISOString(),
  };
}

// ── Monthly costs ─────────────────────────────────────────────────────────────

export async function getMonthlyCost(year: number, month: number): Promise<number | null> {
  if (year === 2026 && month === 10) return 1911.92;
  if (year === 2026 && month === 11) return 1226;
  const db = createAdminClient() as any;
  const { data, error } = await db
    .from("monthly_costs")
    .select("amount")
    .eq("year", year)
    .eq("month", month)
    .maybeSingle();
  if (error) return null;
  return (data as { amount: number } | null)?.amount ?? null;
}

export async function upsertMonthlyCost(year: number, month: number, amount: number): Promise<void> {
  const db = createAdminClient() as any;
  const { error } = await db
    .from("monthly_costs")
    .upsert({ year, month, amount }, { onConflict: "year,month" });
  if (error) throw new Error(error.message);
}

// ── General report ────────────────────────────────────────────────────────────

export type WeeklyBreakdown = {
  label: string;
  from: string;
  to: string;
  revenue: number;
  count: number;
};

export type GeneralReportData = {
  revenue: number;
  enrollmentCount: number;
  ticketMedio: number;
  firmados: number;
  borradores: number;
  contado: number;
  financiado: number;
  financiadores: Array<{ name: string; count: number; amount: number }>;
  weeklyBreakdown: WeeklyBreakdown[];
  investment: number | null;
  margin: number | null;
  roi: number | null;
};

export async function getGeneralReport(year: number, month: number): Promise<GeneralReportData> {
  const db = createAdminClient() as any;
  const { start, end } = monthRange(year, month);

  const [{ data: contracts }, { data: enrollments }, investment] = await Promise.all([
    db.from("contracts").select("amount,status,payment_type,financer,signed_at,enrollments!enrollment_id(status,deleted_at)").gte("signed_at", start).lt("signed_at", end),
    db.from("enrollments").select("id").gte("created_at", start).lt("created_at", end).is("deleted_at", null),
    getMonthlyCost(year, month),
  ]);

  // Solo contratos con matrícula activa (mismo criterio que el dashboard)
  const firmados = ((contracts ?? []) as any[]).filter(c =>
    c.status === "firmado" &&
    c.enrollments !== null &&
    c.enrollments.deleted_at === null &&
    c.enrollments.status !== "cancelada"
  );
  const borradores = ((contracts ?? []) as any[]).filter(c => c.status === "borrador").length;

  const revenue = firmados.reduce((s: number, c: any) => s + (c.amount ?? 0), 0);
  const enrollmentCount = enrollments?.length ?? 0;
  const ticketMedio = firmados.length > 0 ? revenue / firmados.length : 0;
  const contado = firmados.filter((c: any) => c.payment_type === "contado").length;
  const financiado = firmados.filter((c: any) => c.payment_type === "financiado").length;

  const finMap = new Map<string, { count: number; amount: number }>();
  for (const c of firmados as any[]) {
    if (!c.financer) continue;
    const ex = finMap.get(c.financer);
    if (ex) { ex.count++; ex.amount += c.amount ?? 0; }
    else finMap.set(c.financer, { count: 1, amount: c.amount ?? 0 });
  }
  const financiadores = [...finMap.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.amount - a.amount);

  const daysInMonth = new Date(year, month, 0).getDate();
  const shortMonth = new Date(year, month - 1, 1).toLocaleDateString("es-ES", { month: "short" });
  const weekBounds = [
    { from: 1, to: 7 },
    { from: 8, to: 14 },
    { from: 15, to: 21 },
    { from: 22, to: daysInMonth },
  ];

  const weeklyBreakdown: WeeklyBreakdown[] = weekBounds.map(({ from, to }, i) => {
    const wStart = new Date(year, month - 1, from).toISOString();
    const wEnd = new Date(year, month - 1, to + 1).toISOString();
    const wContracts = (firmados as any[]).filter(c => c.signed_at >= wStart && c.signed_at < wEnd);
    return {
      label: `Semana ${i + 1}`,
      from: `${from} ${shortMonth}`,
      to: `${to} ${shortMonth}`,
      revenue: wContracts.reduce((s: number, c: any) => s + (c.amount ?? 0), 0),
      count: wContracts.length,
    };
  });

  const margin = investment !== null ? revenue - investment : null;
  const roi = investment !== null && investment > 0 ? ((revenue - investment) / investment) * 100 : null;

  return { revenue, enrollmentCount, ticketMedio, firmados: firmados.length, borradores, contado, financiado, financiadores, weeklyBreakdown, investment, margin, roi };
}

// ── Channel report ────────────────────────────────────────────────────────────

export type ChannelData = {
  canal: string;
  leadsNuevos: number;
  conversiones: number;
  tasaConversion: number;
  revenue: number;
  revenueShare: number;
};

export async function getChannelReport(year: number, month: number): Promise<ChannelData[]> {
  const db = createAdminClient() as any;
  const { start, end } = monthRange(year, month);

  const [{ data: newLeads }, { data: enrollments }, { data: contracts }] = await Promise.all([
    db.from("lead_profiles").select("ghl_contact_id,origen").gte("created_at", start).lt("created_at", end),
    db.from("enrollments").select("id,student_id").gte("created_at", start).lt("created_at", end).is("deleted_at", null).neq("status", "cancelada"),
    db.from("contracts").select("amount,enrollment_id,enrollments!enrollment_id(status,deleted_at)").eq("status", "firmado").gte("signed_at", start).lt("signed_at", end),
  ]);

  // Solo contratos con matrícula activa
  const activeContracts = ((contracts ?? []) as any[]).filter(c =>
    c.enrollments !== null &&
    c.enrollments.deleted_at === null &&
    c.enrollments.status !== "cancelada"
  );
  const amountByEnrollment = new Map<string, number>(activeContracts.map((c: any) => [c.enrollment_id, c.amount ?? 0]));

  const origenByStudentId = new Map<string, string>();
  if ((enrollments ?? []).length > 0) {
    const studentIds = [...new Set(((enrollments ?? []) as any[]).map(e => e.student_id))];
    const { data: students } = await db.from("students").select("id,ghl_contact_id").in("id", studentIds);

    const contactIdByStudentId = new Map<string, string>(
      ((students ?? []) as any[]).filter(s => s.ghl_contact_id).map(s => [s.id, s.ghl_contact_id])
    );
    const contactIds = [...contactIdByStudentId.values()];

    if (contactIds.length) {
      const { data: profiles } = await db.from("lead_profiles").select("ghl_contact_id,origen").in("ghl_contact_id", contactIds);
      const origenByContactId = new Map<string, string>(((profiles ?? []) as any[]).map(p => [p.ghl_contact_id, normalizeOrigen(p.origen)]));
      for (const [sid, cid] of contactIdByStudentId.entries()) {
        origenByStudentId.set(sid, origenByContactId.get(cid) ?? "Sin origen");
      }
    }
  }

  type ChannelAccum = { leadsNuevos: number; conversiones: number; revenue: number };
  const channelMap = new Map<string, ChannelAccum>();
  const ensure = (canal: string) => {
    if (!channelMap.has(canal)) channelMap.set(canal, { leadsNuevos: 0, conversiones: 0, revenue: 0 });
    return channelMap.get(canal)!;
  };

  for (const lp of (newLeads ?? []) as any[]) ensure(normalizeOrigen(lp.origen)).leadsNuevos++;
  for (const e of (enrollments ?? []) as any[]) {
    const canal = origenByStudentId.get(e.student_id) ?? "Sin origen";
    const ch = ensure(canal);
    ch.conversiones++;
    ch.revenue += amountByEnrollment.get(e.id) ?? 0;
  }

  const totalRevenue = [...channelMap.values()].reduce((s, v) => s + v.revenue, 0);

  return [...channelMap.entries()]
    .map(([canal, v]) => ({
      canal,
      leadsNuevos: v.leadsNuevos,
      conversiones: v.conversiones,
      tasaConversion: v.leadsNuevos > 0 ? (v.conversiones / v.leadsNuevos) * 100 : 0,
      revenue: v.revenue,
      revenueShare: totalRevenue > 0 ? (v.revenue / totalRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

// ── Course report ─────────────────────────────────────────────────────────────

export type CourseReportItem = {
  course_id: string | null;
  course_name: string;
  count: number;
  revenue: number;
  ticketMedio: number;
  revenueShare: number;
};

export async function getCourseReportData(year: number, month: number): Promise<CourseReportItem[]> {
  const db = createAdminClient() as any;
  const { start, end } = monthRange(year, month);

  const { data: contracts, error } = await db
    .from("contracts")
    .select("amount,enrollments!enrollment_id(course_id,status,deleted_at)")
    .eq("status", "firmado")
    .gte("signed_at", start)
    .lt("signed_at", end);

  if (error) throw new Error(error.message);

  const courseMap = new Map<string, { count: number; total: number }>();
  for (const c of (contracts ?? []) as any[]) {
    const enr = c.enrollments;
    if (!enr || enr.deleted_at !== null || enr.status === "cancelada") continue;
    const key = enr.course_id ?? "__sin_curso__";
    const ex = courseMap.get(key);
    if (ex) { ex.count++; ex.total += c.amount ?? 0; }
    else courseMap.set(key, { count: 1, total: c.amount ?? 0 });
  }

  if (courseMap.size === 0) return [];

  const courseIds = [...courseMap.keys()].filter(k => k !== "__sin_curso__");
  const { data: coursesData } = courseIds.length
    ? await db.from("courses").select("id,name").in("id", courseIds)
    : { data: [] };

  const nameMap = new Map<string, string>(((coursesData ?? []) as any[]).map(c => [c.id, c.name]));
  const totalRevenue = [...courseMap.values()].reduce((s, v) => s + v.total, 0);

  return [...courseMap.entries()]
    .map(([key, { count, total }]) => ({
      course_id: key === "__sin_curso__" ? null : key,
      course_name: key === "__sin_curso__" ? "Sin curso" : (nameMap.get(key) ?? "Sin curso"),
      count,
      revenue: total,
      ticketMedio: count > 0 ? total / count : 0,
      revenueShare: totalRevenue > 0 ? (total / totalRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

// ── Formation report ──────────────────────────────────────────────────────────

export type FormationReportItem = {
  formation_id: string | null;
  formation_name: string;
  count: number;
  revenue: number;
  ticketMedio: number;
  revenueShare: number;
};

export async function getFormationReportData(year: number, month: number): Promise<FormationReportItem[]> {
  const db = createAdminClient() as any;
  const { start, end } = monthRange(year, month);

  const { data: contracts, error } = await db
    .from("contracts")
    .select("amount,enrollments!enrollment_id(course_id,formation_id,status,deleted_at)")
    .eq("status", "firmado")
    .gte("signed_at", start)
    .lt("signed_at", end);

  if (error) throw new Error(error.message);

  const directMap = new Map<string, { count: number; total: number }>();
  const courseMap = new Map<string, { count: number; total: number }>();
  let sinCount = 0; let sinTotal = 0;

  for (const c of (contracts ?? []) as any[]) {
    const enr = c.enrollments;
    if (!enr || enr.deleted_at !== null || enr.status === "cancelada") continue;
    const amt = c.amount ?? 0;
    if (enr.formation_id) {
      const ex = directMap.get(enr.formation_id);
      if (ex) { ex.count++; ex.total += amt; } else directMap.set(enr.formation_id, { count: 1, total: amt });
    } else if (enr.course_id) {
      const ex = courseMap.get(enr.course_id);
      if (ex) { ex.count++; ex.total += amt; } else courseMap.set(enr.course_id, { count: 1, total: amt });
    } else {
      sinCount++; sinTotal += amt;
    }
  }

  const formMap = new Map<string, { formation_id: string | null; formation_name: string; count: number; total: number }>();

  const directIds = [...directMap.keys()];
  if (directIds.length > 0) {
    const { data: fData } = await db.from("formations").select("id,name").in("id", directIds);
    const nameMap = new Map<string, string>(((fData ?? []) as any[]).map((f: any) => [f.id, f.name]));
    for (const [fid, { count, total }] of directMap.entries()) {
      formMap.set(fid, { formation_id: fid, formation_name: nameMap.get(fid) ?? "Sin formación", count, total });
    }
  }

  const courseIds = [...courseMap.keys()];
  if (courseIds.length > 0) {
    const { data: fcData } = await db.from("formation_courses").select("course_id,formations(id,name)").in("course_id", courseIds);
    const courseToForm = new Map<string, { id: string; name: string }>();
    for (const fc of (fcData ?? []) as any[]) {
      if (fc.formations && !courseToForm.has(fc.course_id)) courseToForm.set(fc.course_id, fc.formations);
    }
    for (const [cid, { count, total }] of courseMap.entries()) {
      const f = courseToForm.get(cid);
      const key = f?.id ?? "__sin_formacion__";
      const ex = formMap.get(key);
      if (ex) { ex.count += count; ex.total += total; }
      else formMap.set(key, { formation_id: f?.id ?? null, formation_name: f?.name ?? "Sin formación", count, total });
    }
  }

  if (sinCount > 0) {
    const ex = formMap.get("__sin_formacion__");
    if (ex) { ex.count += sinCount; ex.total += sinTotal; }
    else formMap.set("__sin_formacion__", { formation_id: null, formation_name: "Sin formación", count: sinCount, total: sinTotal });
  }

  const totalRevenue = [...formMap.values()].reduce((s, v) => s + v.total, 0);

  return [...formMap.values()]
    .map(({ formation_id, formation_name, count, total }) => ({
      formation_id,
      formation_name,
      count,
      revenue: total,
      ticketMedio: count > 0 ? total / count : 0,
      revenueShare: totalRevenue > 0 ? (total / totalRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

// ── Commercial funnel ─────────────────────────────────────────────────────────

export type CommercialFunnelData = {
  total: number;
  open: number;
  won: number;
  lost: number;
  conversionRate: number;
  temperaturas: { caliente: number; templada: number; fria: number; sinTemperatura: number };
  setterActivity: Array<{ name: string; leads: number }>;
  closerActivity: Array<{ name: string; leads: number }>;
};

export async function getCommercialFunnelData(year: number, month: number): Promise<CommercialFunnelData> {
  const db = createAdminClient() as any;
  const { start, end } = monthRange(year, month);

  const { data: opps } = await db
    .from("ghl_opportunities_cache")
    .select("id,status,contact_id")
    .gte("created_at_ghl", start)
    .lt("created_at_ghl", end);

  const total = opps?.length ?? 0;
  const won = ((opps ?? []) as any[]).filter(o => o.status === "won").length;
  const lost = ((opps ?? []) as any[]).filter(o => o.status === "lost").length;
  const open = ((opps ?? []) as any[]).filter(o => o.status === "open").length;

  const contactIds = ((opps ?? []) as any[]).map(o => o.contact_id).filter(Boolean);

  let temperaturas = { caliente: 0, templada: 0, fria: 0, sinTemperatura: 0 };
  let setterActivity: Array<{ name: string; leads: number }> = [];
  let closerActivity: Array<{ name: string; leads: number }> = [];

  if (contactIds.length) {
    const { data: profiles } = await db
      .from("lead_profiles")
      .select("ghl_contact_id,temperatura,setter_name,closer_name")
      .in("ghl_contact_id", contactIds);

    const setterMap = new Map<string, number>();
    const closerMap = new Map<string, number>();

    for (const p of (profiles ?? []) as any[]) {
      if (p.temperatura === "caliente") temperaturas.caliente++;
      else if (p.temperatura === "templada") temperaturas.templada++;
      else if (p.temperatura === "fria") temperaturas.fria++;
      else temperaturas.sinTemperatura++;

      if (p.setter_name) setterMap.set(p.setter_name, (setterMap.get(p.setter_name) ?? 0) + 1);
      if (p.closer_name) closerMap.set(p.closer_name, (closerMap.get(p.closer_name) ?? 0) + 1);
    }

    setterActivity = [...setterMap.entries()].map(([name, leads]) => ({ name, leads })).sort((a, b) => b.leads - a.leads);
    closerActivity = [...closerMap.entries()].map(([name, leads]) => ({ name, leads })).sort((a, b) => b.leads - a.leads);
  }

  return { total, open, won, lost, conversionRate: total > 0 ? (won / total) * 100 : 0, temperaturas, setterActivity, closerActivity };
}

// ── Commercial ranking ────────────────────────────────────────────────────────

export type CloserRankingItem = {
  name: string;
  ventas: number;
  revenue: number;
  ticketMedio: number;
};

export type SetterRankingItem = {
  name: string;
  leadsAsignados: number;
  citasAgendadas: number;
  tasaCualificacion: number;
};

export type CommercialRankingData = {
  closers: CloserRankingItem[];
  setters: SetterRankingItem[];
};

export async function getCommercialRankingData(year: number, month: number): Promise<CommercialRankingData> {
  const db = createAdminClient() as any;
  const { start, end } = monthRange(year, month);

  const [{ data: contracts }, { data: newLeads }, { data: citas }] = await Promise.all([
    db.from("contracts")
      .select("amount,enrollments!enrollment_id(closer_id,closer_name,status,deleted_at)")
      .eq("status", "firmado")
      .gte("signed_at", start)
      .lt("signed_at", end),
    db.from("lead_profiles")
      .select("setter_name")
      .gte("created_at", start)
      .lt("created_at", end)
      .not("setter_name", "is", null),
    db.from("citas")
      .select("comercial_name")
      .gte("scheduled_at", start)
      .lt("scheduled_at", end)
      .neq("status", "cancelada"),
  ]);

  // Closers
  const closerMap = new Map<string, { ventas: number; revenue: number }>();
  for (const c of (contracts ?? []) as any[]) {
    const enr = c.enrollments;
    if (!enr || enr.status === "cancelada" || enr.deleted_at !== null) continue;
    const key = enr.closer_name ?? "Sin closer";
    const ex = closerMap.get(key);
    if (ex) { ex.ventas++; ex.revenue += c.amount ?? 0; }
    else closerMap.set(key, { ventas: 1, revenue: c.amount ?? 0 });
  }
  const closers: CloserRankingItem[] = [...closerMap.entries()]
    .map(([name, v]) => ({ name, ...v, ticketMedio: v.ventas > 0 ? v.revenue / v.ventas : 0 }))
    .sort((a, b) => b.revenue - a.revenue);

  // Setters: leads asignados en el mes
  const setterLeadsMap = new Map<string, number>();
  for (const lp of (newLeads ?? []) as any[]) {
    setterLeadsMap.set(lp.setter_name, (setterLeadsMap.get(lp.setter_name) ?? 0) + 1);
  }

  // Setters: citas agendadas en el mes (= clientes cualificados)
  const citasMap = new Map<string, number>();
  for (const c of (citas ?? []) as any[]) {
    if (!c.comercial_name) continue;
    citasMap.set(c.comercial_name, (citasMap.get(c.comercial_name) ?? 0) + 1);
  }

  // Unir ambos mapas (un setter puede aparecer en uno o en ambos)
  const setterNames = new Set([...setterLeadsMap.keys(), ...citasMap.keys()]);
  const setters: SetterRankingItem[] = [...setterNames]
    .map(name => {
      const leadsAsignados = setterLeadsMap.get(name) ?? 0;
      const citasAgendadas = citasMap.get(name) ?? 0;
      return { name, leadsAsignados, citasAgendadas, tasaCualificacion: leadsAsignados > 0 ? (citasAgendadas / leadsAsignados) * 100 : 0 };
    })
    .sort((a, b) => b.citasAgendadas - a.citasAgendadas);

  return { closers, setters };
}
