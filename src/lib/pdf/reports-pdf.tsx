import "server-only";
import path from "path";
import fs from "fs";
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";
import type {
  GeneralReportData,
  ChannelData,
  CourseReportItem,
  FormationReportItem,
  CommercialFunnelData,
  CommercialRankingData,
} from "@/lib/data/reports.repository";

// ── Assets ────────────────────────────────────────────────────────────────────

function loadLogo(): string {
  const p = path.join(process.cwd(), "public", "esmera-logo.png");
  return `data:image/png;base64,${fs.readFileSync(p).toString("base64")}`;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtCurrency(n: number) {
  return n.toLocaleString("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function monthLabel(year: number, month: number) {
  return new Date(year, month - 1, 1).toLocaleDateString("es-ES", { month: "long", year: "numeric" });
}

// ── Design tokens ─────────────────────────────────────────────────────────────

const TEAL   = "#0d9488";
const DARK   = "#0f172a";
const MID    = "#334155";
const MUTED  = "#64748b";
const BORDER = "#e2e8f0";
const LIGHT  = "#f8fafc";
const WHITE  = "#ffffff";
const RED    = "#dc2626";
const GREEN  = "#16a34a";

const S = StyleSheet.create({
  page:        { padding: 40, fontFamily: "Helvetica", backgroundColor: WHITE, fontSize: 9 },
  header:      { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingBottom: 14, borderBottomWidth: 2, borderBottomColor: TEAL, marginBottom: 20 },
  logo:        { width: 110, height: 36, objectFit: "contain" },
  titleBlock:  { alignItems: "flex-end" },
  title:       { fontSize: 15, fontFamily: "Helvetica-Bold", color: DARK },
  subtitle:    { fontSize: 9, color: MUTED, marginTop: 3 },

  sectionTitle: { fontSize: 8, fontFamily: "Helvetica-Bold", color: MUTED, letterSpacing: 0.8, marginBottom: 6, marginTop: 14 },

  kpiRow:   { flexDirection: "row", gap: 8, marginBottom: 14 },
  kpiBox:   { flex: 1, padding: 10, backgroundColor: LIGHT, borderRadius: 6 },
  kpiVal:   { fontSize: 16, fontFamily: "Helvetica-Bold", color: DARK },
  kpiLbl:   { fontSize: 7, color: MUTED, marginTop: 2 },
  kpiSub:   { fontSize: 7, color: MUTED },

  tHead:    { flexDirection: "row", backgroundColor: "#f1f5f9", borderRadius: 4, marginBottom: 1 },
  tHCell:   { fontSize: 7, fontFamily: "Helvetica-Bold", color: MUTED, padding: "5 8" },
  tRow:     { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
  tRowAlt:  { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#f1f5f9", backgroundColor: "#fafafa" },
  tCell:    { fontSize: 8, color: MID, padding: "4 8" },
  tCellBld: { fontSize: 8, fontFamily: "Helvetica-Bold", color: DARK, padding: "4 8" },
  tFoot:    { flexDirection: "row", backgroundColor: "#f1f5f9", borderTopWidth: 1, borderTopColor: BORDER, marginTop: 1 },
  tFootCell:{ fontSize: 8, fontFamily: "Helvetica-Bold", color: DARK, padding: "5 8" },

  barBg:    { backgroundColor: "#e2e8f0", borderRadius: 2, height: 5, marginTop: 2 },
  barFill:  { backgroundColor: TEAL, borderRadius: 2, height: 5 },

  footer:   { position: "absolute", bottom: 20, left: 40, right: 40, flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: BORDER, paddingTop: 6 },
  footerTxt:{ fontSize: 7, color: MUTED },
});

function Footer({ year, month, reportName }: { year: number; month: number; reportName: string }) {
  const now = new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
  return (
    <View style={S.footer} fixed>
      <Text style={S.footerTxt}>Esmera Online — {reportName} · {monthLabel(year, month)}</Text>
      <Text style={S.footerTxt}>Generado el {now}</Text>
    </View>
  );
}

function Header({ logo, title, year, month }: { logo: string; title: string; year: number; month: number }) {
  return (
    <View style={S.header}>
      <Image src={logo} style={S.logo} />
      <View style={S.titleBlock}>
        <Text style={S.title}>{title}</Text>
        <Text style={S.subtitle}>{monthLabel(year, month)}</Text>
      </View>
    </View>
  );
}

// ── 1. General report ─────────────────────────────────────────────────────────

export function buildGeneralReportPdf(data: GeneralReportData, year: number, month: number) {
  const logo = loadLogo();
  const hasInvestment = data.investment !== null;

  return (
    <Document>
      <Page size="A4" style={S.page}>
        <Header logo={logo} title="Informe General" year={year} month={month} />

        {/* KPIs */}
        <Text style={S.sectionTitle}>RESUMEN DEL MES</Text>
        <View style={S.kpiRow}>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{fmtCurrency(data.revenue)}</Text>
            <Text style={S.kpiLbl}>Ganancia</Text>
            <Text style={S.kpiSub}>{data.firmados} contratos firmados</Text>
          </View>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{data.enrollmentCount}</Text>
            <Text style={S.kpiLbl}>Matrículas nuevas</Text>
          </View>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{fmtCurrency(data.ticketMedio)}</Text>
            <Text style={S.kpiLbl}>Ticket medio</Text>
          </View>
          {hasInvestment && (
            <View style={[S.kpiBox, { backgroundColor: (data.margin ?? 0) >= 0 ? "#f0fdf4" : "#fef2f2" }]}>
              <Text style={[S.kpiVal, { color: (data.margin ?? 0) >= 0 ? GREEN : RED }]}>{fmtCurrency(data.margin ?? 0)}</Text>
              <Text style={S.kpiLbl}>Margen neto</Text>
              {data.roi !== null && <Text style={S.kpiSub}>ROI {data.roi.toFixed(1)}%</Text>}
            </View>
          )}
        </View>

        {/* Investment */}
        {hasInvestment && (
          <>
            <Text style={S.sectionTitle}>INVERSIÓN Y RENTABILIDAD</Text>
            <View style={[S.tHead]}>
              <Text style={[S.tHCell, { flex: 1 }]}>Concepto</Text>
              <Text style={[S.tHCell, { width: 100, textAlign: "right" }]}>Importe</Text>
            </View>
            {[
              { label: "Ganancia (ventas)", value: fmtCurrency(data.revenue) },
              { label: "Inversión publicitaria", value: fmtCurrency(data.investment ?? 0) },
              { label: "Margen neto", value: fmtCurrency(data.margin ?? 0) },
              { label: "ROI", value: data.roi !== null ? data.roi.toFixed(1) + "%" : "—" },
            ].map((row, i) => (
              <View key={row.label} style={i % 2 === 0 ? S.tRow : S.tRowAlt}>
                <Text style={[S.tCell, { flex: 1 }]}>{row.label}</Text>
                <Text style={[S.tCellBld, { width: 100, textAlign: "right" }]}>{row.value}</Text>
              </View>
            ))}
          </>
        )}

        {/* Weekly */}
        <Text style={S.sectionTitle}>EVOLUCIÓN SEMANAL</Text>
        <View style={S.tHead}>
          <Text style={[S.tHCell, { width: 70 }]}>Semana</Text>
          <Text style={[S.tHCell, { flex: 1 }]}>Período</Text>
          <Text style={[S.tHCell, { width: 70, textAlign: "right" }]}>Contratos</Text>
          <Text style={[S.tHCell, { width: 90, textAlign: "right" }]}>Ganancia</Text>
        </View>
        {data.weeklyBreakdown.map((w, i) => (
          <View key={w.label} style={i % 2 === 0 ? S.tRow : S.tRowAlt}>
            <Text style={[S.tCellBld, { width: 70 }]}>{w.label}</Text>
            <Text style={[S.tCell, { flex: 1 }]}>{w.from} – {w.to}</Text>
            <Text style={[S.tCell, { width: 70, textAlign: "right" }]}>{w.count}</Text>
            <Text style={[S.tCellBld, { width: 90, textAlign: "right" }]}>{fmtCurrency(w.revenue)}</Text>
          </View>
        ))}

        {/* Payment types */}
        <Text style={S.sectionTitle}>FORMA DE PAGO</Text>
        <View style={S.kpiRow}>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{data.contado}</Text>
            <Text style={S.kpiLbl}>Contado</Text>
            <Text style={S.kpiSub}>{data.firmados > 0 ? (data.contado / data.firmados * 100).toFixed(0) : 0}% del total</Text>
          </View>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{data.financiado}</Text>
            <Text style={S.kpiLbl}>Financiado</Text>
            <Text style={S.kpiSub}>{data.firmados > 0 ? (data.financiado / data.firmados * 100).toFixed(0) : 0}% del total</Text>
          </View>
        </View>

        {/* Financiadores */}
        {data.financiadores.length > 0 && (
          <>
            <Text style={S.sectionTitle}>FINANCIADORES</Text>
            <View style={S.tHead}>
              <Text style={[S.tHCell, { flex: 1 }]}>Financiador</Text>
              <Text style={[S.tHCell, { width: 60, textAlign: "right" }]}>Contratos</Text>
              <Text style={[S.tHCell, { width: 100, textAlign: "right" }]}>Importe</Text>
            </View>
            {data.financiadores.map((f, i) => (
              <View key={f.name} style={i % 2 === 0 ? S.tRow : S.tRowAlt}>
                <Text style={[S.tCell, { flex: 1, textTransform: "capitalize" }]}>{f.name}</Text>
                <Text style={[S.tCell, { width: 60, textAlign: "right" }]}>{f.count}</Text>
                <Text style={[S.tCellBld, { width: 100, textAlign: "right" }]}>{fmtCurrency(f.amount)}</Text>
              </View>
            ))}
          </>
        )}

        <Footer year={year} month={month} reportName="Informe General" />
      </Page>
    </Document>
  );
}

// ── 2. Channel report ─────────────────────────────────────────────────────────

export function buildChannelReportPdf(data: ChannelData[], year: number, month: number) {
  const logo = loadLogo();
  const totalLeads = data.reduce((s, c) => s + c.leadsNuevos, 0);
  const totalConv  = data.reduce((s, c) => s + c.conversiones, 0);
  const totalRev   = data.reduce((s, c) => s + c.revenue, 0);

  return (
    <Document>
      <Page size="A4" style={S.page}>
        <Header logo={logo} title="Informe por Canal" year={year} month={month} />

        <Text style={S.sectionTitle}>RESUMEN</Text>
        <View style={S.kpiRow}>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{totalLeads}</Text>
            <Text style={S.kpiLbl}>Leads nuevos</Text>
          </View>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{totalConv}</Text>
            <Text style={S.kpiLbl}>Conversiones</Text>
          </View>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{totalLeads > 0 ? (totalConv / totalLeads * 100).toFixed(1) : 0}%</Text>
            <Text style={S.kpiLbl}>Tasa global</Text>
          </View>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{fmtCurrency(totalRev)}</Text>
            <Text style={S.kpiLbl}>Ganancia total</Text>
          </View>
        </View>

        <Text style={S.sectionTitle}>DETALLE POR CANAL</Text>
        <View style={S.tHead}>
          <Text style={[S.tHCell, { flex: 1 }]}>Canal</Text>
          <Text style={[S.tHCell, { width: 60, textAlign: "right" }]}>Leads</Text>
          <Text style={[S.tHCell, { width: 70, textAlign: "right" }]}>Conversiones</Text>
          <Text style={[S.tHCell, { width: 60, textAlign: "right" }]}>Conv. %</Text>
          <Text style={[S.tHCell, { width: 90, textAlign: "right" }]}>Ganancia</Text>
          <Text style={[S.tHCell, { width: 55, textAlign: "right" }]}>% Rev.</Text>
        </View>
        {data.map((c, i) => (
          <View key={c.canal} style={i % 2 === 0 ? S.tRow : S.tRowAlt}>
            <Text style={[S.tCellBld, { flex: 1 }]}>{c.canal}</Text>
            <Text style={[S.tCell, { width: 60, textAlign: "right" }]}>{c.leadsNuevos}</Text>
            <Text style={[S.tCell, { width: 70, textAlign: "right" }]}>{c.conversiones}</Text>
            <Text style={[S.tCell, { width: 60, textAlign: "right" }]}>{c.tasaConversion.toFixed(1)}%</Text>
            <Text style={[S.tCellBld, { width: 90, textAlign: "right" }]}>{fmtCurrency(c.revenue)}</Text>
            <Text style={[S.tCell, { width: 55, textAlign: "right" }]}>{c.revenueShare.toFixed(1)}%</Text>
          </View>
        ))}
        <View style={S.tFoot}>
          <Text style={[S.tFootCell, { flex: 1 }]}>Total</Text>
          <Text style={[S.tFootCell, { width: 60, textAlign: "right" }]}>{totalLeads}</Text>
          <Text style={[S.tFootCell, { width: 70, textAlign: "right" }]}>{totalConv}</Text>
          <Text style={[S.tFootCell, { width: 60, textAlign: "right" }]}>{totalLeads > 0 ? (totalConv / totalLeads * 100).toFixed(1) : 0}%</Text>
          <Text style={[S.tFootCell, { width: 90, textAlign: "right" }]}>{fmtCurrency(totalRev)}</Text>
          <Text style={[S.tFootCell, { width: 55, textAlign: "right" }]}>100%</Text>
        </View>

        <Footer year={year} month={month} reportName="Informe por Canal" />
      </Page>
    </Document>
  );
}

// ── 3. Course + Formation report ──────────────────────────────────────────────

function CourseTablePdf({ data }: { data: CourseReportItem[] }) {
  const totalGanancia = data.reduce((s, c) => s + c.revenue, 0);
  const totalCount    = data.reduce((s, c) => s + c.count, 0);
  return (
    <>
      <View style={S.tHead}>
        <Text style={[S.tHCell, { width: 20 }]}>#</Text>
        <Text style={[S.tHCell, { flex: 1 }]}>Curso</Text>
        <Text style={[S.tHCell, { width: 65, textAlign: "right" }]}>Matrículas</Text>
        <Text style={[S.tHCell, { width: 90, textAlign: "right" }]}>Ganancia</Text>
        <Text style={[S.tHCell, { width: 85, textAlign: "right" }]}>Ticket medio</Text>
        <Text style={[S.tHCell, { width: 50, textAlign: "right" }]}>% Rev.</Text>
      </View>
      {data.map((c, i) => (
        <View key={c.course_id ?? i} style={i % 2 === 0 ? S.tRow : S.tRowAlt}>
          <Text style={[S.tCell, { width: 20, color: MUTED }]}>{i + 1}</Text>
          <Text style={[S.tCellBld, { flex: 1 }]}>{c.course_name}</Text>
          <Text style={[S.tCell, { width: 65, textAlign: "right" }]}>{c.count}</Text>
          <Text style={[S.tCellBld, { width: 90, textAlign: "right" }]}>{fmtCurrency(c.revenue)}</Text>
          <Text style={[S.tCell, { width: 85, textAlign: "right" }]}>{fmtCurrency(c.ticketMedio)}</Text>
          <Text style={[S.tCell, { width: 50, textAlign: "right" }]}>{c.revenueShare.toFixed(1)}%</Text>
        </View>
      ))}
      <View style={S.tFoot}>
        <Text style={[S.tFootCell, { width: 20 }]} />
        <Text style={[S.tFootCell, { flex: 1 }]}>Total</Text>
        <Text style={[S.tFootCell, { width: 65, textAlign: "right" }]}>{totalCount}</Text>
        <Text style={[S.tFootCell, { width: 90, textAlign: "right" }]}>{fmtCurrency(totalGanancia)}</Text>
        <Text style={[S.tFootCell, { width: 85, textAlign: "right" }]}>{totalCount > 0 ? fmtCurrency(totalGanancia / totalCount) : "—"}</Text>
        <Text style={[S.tFootCell, { width: 50, textAlign: "right" }]}>100%</Text>
      </View>
    </>
  );
}

function FormationTablePdf({ data }: { data: FormationReportItem[] }) {
  const totalGanancia = data.reduce((s, f) => s + f.revenue, 0);
  const totalCount    = data.reduce((s, f) => s + f.count, 0);
  return (
    <>
      <View style={S.tHead}>
        <Text style={[S.tHCell, { width: 20 }]}>#</Text>
        <Text style={[S.tHCell, { flex: 1 }]}>Formación</Text>
        <Text style={[S.tHCell, { width: 65, textAlign: "right" }]}>Matrículas</Text>
        <Text style={[S.tHCell, { width: 90, textAlign: "right" }]}>Ganancia</Text>
        <Text style={[S.tHCell, { width: 85, textAlign: "right" }]}>Ticket medio</Text>
        <Text style={[S.tHCell, { width: 50, textAlign: "right" }]}>% Rev.</Text>
      </View>
      {data.map((f, i) => (
        <View key={f.formation_id ?? i} style={i % 2 === 0 ? S.tRow : S.tRowAlt}>
          <Text style={[S.tCell, { width: 20, color: MUTED }]}>{i + 1}</Text>
          <Text style={[S.tCellBld, { flex: 1 }]}>{f.formation_name}</Text>
          <Text style={[S.tCell, { width: 65, textAlign: "right" }]}>{f.count}</Text>
          <Text style={[S.tCellBld, { width: 90, textAlign: "right" }]}>{fmtCurrency(f.revenue)}</Text>
          <Text style={[S.tCell, { width: 85, textAlign: "right" }]}>{fmtCurrency(f.ticketMedio)}</Text>
          <Text style={[S.tCell, { width: 50, textAlign: "right" }]}>{f.revenueShare.toFixed(1)}%</Text>
        </View>
      ))}
      <View style={S.tFoot}>
        <Text style={[S.tFootCell, { width: 20 }]} />
        <Text style={[S.tFootCell, { flex: 1 }]}>Total</Text>
        <Text style={[S.tFootCell, { width: 65, textAlign: "right" }]}>{totalCount}</Text>
        <Text style={[S.tFootCell, { width: 90, textAlign: "right" }]}>{fmtCurrency(totalGanancia)}</Text>
        <Text style={[S.tFootCell, { width: 85, textAlign: "right" }]}>{totalCount > 0 ? fmtCurrency(totalGanancia / totalCount) : "—"}</Text>
        <Text style={[S.tFootCell, { width: 50, textAlign: "right" }]}>100%</Text>
      </View>
    </>
  );
}

export function buildCourseReportPdf(courses: CourseReportItem[], formations: FormationReportItem[], year: number, month: number) {
  const logo = loadLogo();
  const totalGanancia = courses.reduce((s, c) => s + c.revenue, 0);
  const totalCount    = courses.reduce((s, c) => s + c.count, 0);

  return (
    <Document>
      <Page size="A4" style={S.page}>
        <Header logo={logo} title="Informe por Curso y Formación" year={year} month={month} />

        <Text style={S.sectionTitle}>RESUMEN</Text>
        <View style={S.kpiRow}>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{fmtCurrency(totalGanancia)}</Text>
            <Text style={S.kpiLbl}>Ganancia total</Text>
          </View>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{totalCount}</Text>
            <Text style={S.kpiLbl}>Matrículas totales</Text>
          </View>
          <View style={S.kpiBox}>
            <Text style={S.kpiVal}>{totalCount > 0 ? fmtCurrency(totalGanancia / totalCount) : "—"}</Text>
            <Text style={S.kpiLbl}>Ticket medio global</Text>
          </View>
        </View>

        {formations.length > 0 && (
          <>
            <Text style={S.sectionTitle}>POR FORMACIÓN</Text>
            <FormationTablePdf data={formations} />
          </>
        )}

        {courses.length > 0 && (
          <>
            <Text style={[S.sectionTitle, { marginTop: 16 }]}>POR CURSO INDIVIDUAL</Text>
            <CourseTablePdf data={courses} />
          </>
        )}

        <Footer year={year} month={month} reportName="Informe por Curso y Formación" />
      </Page>
    </Document>
  );
}

// ── 4. Commercial funnel ──────────────────────────────────────────────────────

export function buildCommercialFunnelPdf(data: CommercialFunnelData, year: number, month: number) {
  const logo = loadLogo();
  const { temperaturas: t } = data;

  return (
    <Document>
      <Page size="A4" style={S.page}>
        <Header logo={logo} title="Informe Comercial" year={year} month={month} />

        <Text style={S.sectionTitle}>PIPELINE DEL MES</Text>
        <View style={S.kpiRow}>
          {[
            { label: "Total leads",  value: data.total,    color: "#6366f1" },
            { label: "En proceso",   value: data.open,     color: "#f59e0b" },
            { label: "Ganados",      value: data.won,      color: GREEN },
            { label: "Perdidos",     value: data.lost,     color: RED },
          ].map(k => (
            <View key={k.label} style={S.kpiBox}>
              <Text style={[S.kpiVal, { color: k.color }]}>{k.value}</Text>
              <Text style={S.kpiLbl}>{k.label}</Text>
              {k.label === "Ganados" && data.total > 0 && (
                <Text style={S.kpiSub}>Conv. {data.conversionRate.toFixed(1)}%</Text>
              )}
            </View>
          ))}
        </View>

        {/* Temperatura */}
        <Text style={S.sectionTitle}>TEMPERATURA DE LEADS</Text>
        <View style={S.tHead}>
          <Text style={[S.tHCell, { flex: 1 }]}>Temperatura</Text>
          <Text style={[S.tHCell, { width: 80, textAlign: "right" }]}>Leads</Text>
          <Text style={[S.tHCell, { width: 80, textAlign: "right" }]}>% del total</Text>
        </View>
        {[
          { label: "Caliente", count: t.caliente },
          { label: "Templada", count: t.templada },
          { label: "Fría", count: t.fria },
          { label: "Sin valorar", count: t.sinTemperatura },
        ].map((row, i) => (
          <View key={row.label} style={i % 2 === 0 ? S.tRow : S.tRowAlt}>
            <Text style={[S.tCell, { flex: 1 }]}>{row.label}</Text>
            <Text style={[S.tCell, { width: 80, textAlign: "right" }]}>{row.count}</Text>
            <Text style={[S.tCell, { width: 80, textAlign: "right" }]}>{data.total > 0 ? (row.count / data.total * 100).toFixed(1) : 0}%</Text>
          </View>
        ))}

        {/* Setter activity */}
        {data.setterActivity.length > 0 && (
          <>
            <Text style={S.sectionTitle}>LEADS POR SETTER</Text>
            <View style={S.tHead}>
              <Text style={[S.tHCell, { flex: 1 }]}>Setter</Text>
              <Text style={[S.tHCell, { width: 80, textAlign: "right" }]}>Leads</Text>
              <Text style={[S.tHCell, { width: 80, textAlign: "right" }]}>%</Text>
            </View>
            {data.setterActivity.map((s, i) => (
              <View key={s.name} style={i % 2 === 0 ? S.tRow : S.tRowAlt}>
                <Text style={[S.tCellBld, { flex: 1 }]}>{s.name}</Text>
                <Text style={[S.tCell, { width: 80, textAlign: "right" }]}>{s.leads}</Text>
                <Text style={[S.tCell, { width: 80, textAlign: "right" }]}>{data.total > 0 ? (s.leads / data.total * 100).toFixed(1) : 0}%</Text>
              </View>
            ))}
          </>
        )}

        {/* Closer activity */}
        {data.closerActivity.length > 0 && (
          <>
            <Text style={S.sectionTitle}>LEADS GESTIONADOS POR CLOSER</Text>
            <View style={S.tHead}>
              <Text style={[S.tHCell, { flex: 1 }]}>Closer</Text>
              <Text style={[S.tHCell, { width: 80, textAlign: "right" }]}>Leads</Text>
              <Text style={[S.tHCell, { width: 80, textAlign: "right" }]}>%</Text>
            </View>
            {data.closerActivity.map((c, i) => (
              <View key={c.name} style={i % 2 === 0 ? S.tRow : S.tRowAlt}>
                <Text style={[S.tCellBld, { flex: 1 }]}>{c.name}</Text>
                <Text style={[S.tCell, { width: 80, textAlign: "right" }]}>{c.leads}</Text>
                <Text style={[S.tCell, { width: 80, textAlign: "right" }]}>{data.total > 0 ? (c.leads / data.total * 100).toFixed(1) : 0}%</Text>
              </View>
            ))}
          </>
        )}

        <Footer year={year} month={month} reportName="Informe Comercial" />
      </Page>
    </Document>
  );
}

// ── 5. Commercial ranking ─────────────────────────────────────────────────────

export function buildCommercialRankingPdf(data: CommercialRankingData, year: number, month: number) {
  const logo = loadLogo();

  return (
    <Document>
      <Page size="A4" style={S.page}>
        <Header logo={logo} title="Informe por Comercial" year={year} month={month} />

        {/* Closers */}
        <Text style={S.sectionTitle}>RANKING CLOSERS — CONTRATOS FIRMADOS</Text>
        {data.closers.length === 0 ? (
          <Text style={[S.tCell, { color: MUTED }]}>Sin datos para este mes</Text>
        ) : (
          <>
            <View style={S.tHead}>
              <Text style={[S.tHCell, { width: 20 }]}>#</Text>
              <Text style={[S.tHCell, { flex: 1 }]}>Closer</Text>
              <Text style={[S.tHCell, { width: 60, textAlign: "right" }]}>Ventas</Text>
              <Text style={[S.tHCell, { width: 90, textAlign: "right" }]}>Ganancia</Text>
              <Text style={[S.tHCell, { width: 90, textAlign: "right" }]}>Ticket medio</Text>
            </View>
            {data.closers.map((c, i) => (
              <View key={c.name} style={i % 2 === 0 ? S.tRow : S.tRowAlt}>
                <Text style={[S.tCell, { width: 20, color: MUTED }]}>{i + 1}</Text>
                <Text style={[S.tCellBld, { flex: 1 }]}>{c.name}</Text>
                <Text style={[S.tCell, { width: 60, textAlign: "right" }]}>{c.ventas}</Text>
                <Text style={[S.tCellBld, { width: 90, textAlign: "right" }]}>{fmtCurrency(c.revenue)}</Text>
                <Text style={[S.tCell, { width: 90, textAlign: "right" }]}>{fmtCurrency(c.ticketMedio)}</Text>
              </View>
            ))}
          </>
        )}

        {/* Setters */}
        <Text style={[S.sectionTitle, { marginTop: 20 }]}>RANKING SETTERS — LEADS CUALIFICADOS</Text>
        {data.setters.length === 0 ? (
          <Text style={[S.tCell, { color: MUTED }]}>Sin datos para este mes</Text>
        ) : (
          <>
            <View style={S.tHead}>
              <Text style={[S.tHCell, { width: 20 }]}>#</Text>
              <Text style={[S.tHCell, { flex: 1 }]}>Setter</Text>
              <Text style={[S.tHCell, { width: 80, textAlign: "right" }]}>Leads asignados</Text>
              <Text style={[S.tHCell, { width: 85, textAlign: "right" }]}>Citas agendadas</Text>
              <Text style={[S.tHCell, { width: 60, textAlign: "right" }]}>Tasa cualif.</Text>
            </View>
            {data.setters.map((s, i) => (
              <View key={s.name} style={i % 2 === 0 ? S.tRow : S.tRowAlt}>
                <Text style={[S.tCell, { width: 20, color: MUTED }]}>{i + 1}</Text>
                <Text style={[S.tCellBld, { flex: 1 }]}>{s.name}</Text>
                <Text style={[S.tCell, { width: 80, textAlign: "right" }]}>{s.leadsAsignados}</Text>
                <Text style={[S.tCellBld, { width: 85, textAlign: "right" }]}>{s.citasAgendadas}</Text>
                <Text style={[S.tCell, { width: 60, textAlign: "right" }]}>{s.tasaCualificacion.toFixed(1)}%</Text>
              </View>
            ))}
          </>
        )}

        <Footer year={year} month={month} reportName="Informe por Comercial" />
      </Page>
    </Document>
  );
}
