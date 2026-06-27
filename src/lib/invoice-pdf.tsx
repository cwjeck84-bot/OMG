import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";

const palette = {
  ink: "#1a1a1f",
  inkDim: "#444450",
  inkMuted: "#777784",
  line: "#9a9a9a",
  lineLight: "#cccccc",
  panel: "#f2f2f2",
};

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 32,
    paddingVertical: 28,
    fontSize: 9,
    color: palette.ink,
    fontFamily: "Helvetica",
  },

  // ── Company header ───────────────────────────────────────
  logo: { width: 56, height: 56, objectFit: "contain", marginRight: 10 },
  companyName: { fontSize: 15, fontFamily: "Helvetica-Bold", color: palette.ink },
  companyReg: { fontSize: 8, color: palette.inkDim, marginLeft: 6 },
  companyLine: { fontSize: 8.5, color: palette.inkDim, marginTop: 3 },

  docTitle: { fontSize: 16, fontFamily: "Helvetica-Bold", letterSpacing: 1, color: palette.ink },

  rule: { borderBottomWidth: 1, borderBottomColor: palette.ink, marginVertical: 10 },
  ruleThin: { borderBottomWidth: 0.5, borderBottomColor: palette.lineLight, marginVertical: 6 },

  // ── Meta two-column block ────────────────────────────────
  metaWrap: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  metaCol: { width: "48%" },
  metaRow: { flexDirection: "row", marginBottom: 2.5 },
  metaLabel: { width: 70, fontSize: 8.5, color: palette.inkMuted },
  metaValue: { flex: 1, fontSize: 8.5, color: palette.ink },
  metaStrong: { flex: 1, fontSize: 9.5, color: palette.ink, fontFamily: "Helvetica-Bold" },

  // ── Items table ──────────────────────────────────────────
  table: { borderWidth: 0.5, borderColor: palette.line, marginTop: 4 },
  thead: {
    flexDirection: "row",
    backgroundColor: palette.panel,
    borderBottomWidth: 0.5,
    borderColor: palette.line,
  },
  th: { paddingVertical: 5, paddingHorizontal: 5, fontSize: 7.5, fontFamily: "Helvetica-Bold", color: palette.inkDim, textTransform: "uppercase" },
  tr: { flexDirection: "row", borderBottomWidth: 0.5, borderColor: palette.lineLight },
  td: { paddingVertical: 4, paddingHorizontal: 5, fontSize: 8.5, color: palette.ink },

  // column widths (flex)
  cNo: { width: 24, textAlign: "left" },
  cCode: { flex: 2.4 },
  cDesc: { flex: 4.2 },
  cQty: { flex: 1.1, textAlign: "right" },
  cUnit: { flex: 1.5, textAlign: "right" },
  cSst: { flex: 1.2, textAlign: "right" },
  cAmt: { flex: 1.6, textAlign: "right" },

  // ── Totals ───────────────────────────────────────────────
  totalsWrap: { flexDirection: "row", justifyContent: "flex-end", marginTop: 8 },
  totals: { width: 230 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  totalRowNet: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    marginTop: 3,
    borderTopWidth: 1,
    borderColor: palette.ink,
  },
  totalLabel: { fontSize: 9, color: palette.inkDim },
  totalValue: { fontSize: 9, color: palette.ink },
  totalLabelBig: { fontSize: 10, fontFamily: "Helvetica-Bold", color: palette.ink },
  totalValueBig: { fontSize: 11, fontFamily: "Helvetica-Bold", color: palette.ink },

  // ── Footer ───────────────────────────────────────────────
  footerNote: { fontSize: 8, color: palette.inkDim, marginTop: 3 },
  footerStrong: { fontSize: 8.5, color: palette.ink, fontFamily: "Helvetica-Bold", marginTop: 3 },

  signWrap: { flexDirection: "row", justifyContent: "space-between", marginTop: 40 },
  signBox: { width: "30%" },
  signLine: { borderTopWidth: 0.5, borderColor: palette.ink, paddingTop: 4 },
  signLabel: { fontSize: 7.5, color: palette.inkMuted, textTransform: "uppercase", letterSpacing: 0.5 },
  issuedBy: { fontSize: 8.5, color: palette.ink, textAlign: "right", marginTop: 16 },
});

export interface InvoicePdfProps {
  /** Company logo as a data URI (e.g. "data:image/png;base64,…"). */
  logo?: string | null;
  invoice: {
    number: string;
    issueDate: Date;
    dueDate: Date;
    terms?: string | null;
    salesman?: string | null;
    subtotal: number;
    taxTotal: number;
    total: number;
    notes?: string | null;
    items: Array<{
      stockCode?: string | null;
      description: string;
      quantity: number;
      unitPrice: number;
      sstRate: number;
      lineTotal: number;
    }>;
  };
  customer: {
    name: string;
    code: string;
    address?: string | null;
    contactName?: string | null;
    email?: string | null;
    phone?: string | null;
  };
  company: {
    name: string;
    regNo?: string | null;
    address?: string | null;
    phone?: string | null;
    fax?: string | null;
    email?: string | null;
    bankName?: string | null;
    bankAccount?: string | null;
    footerNote?: string | null;
    sstRegistered: boolean;
  };
}

const fmt = (n: number) =>
  n.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDate = (d: Date) => {
  const date = new Date(d);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
};
// Malaysian cash rounding: round the net payable to the nearest 5 sen.
const roundTo5sen = (n: number) => Math.round(n * 20) / 20;

export function InvoicePdfDoc({ logo, invoice, customer, company }: InvoicePdfProps) {
  const sst = company.sstRegistered;
  const netTotal = roundTo5sen(invoice.total);
  const rounding = netTotal - invoice.total;
  const bankAcc = [company.bankName, company.bankAccount].filter(Boolean).join(" ");

  return (
    <Document title={`Invoice ${invoice.number}`}>
      <Page size="A4" style={styles.page}>
        {/* ── Company header ─────────────────────────────── */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View style={{ flex: 1, flexDirection: "row", alignItems: "flex-start" }}>
            {logo ? <Image src={logo} style={styles.logo} /> : null}
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: "row", alignItems: "baseline" }}>
                <Text style={styles.companyName}>{company.name}</Text>
                {company.regNo ? <Text style={styles.companyReg}>{company.regNo}</Text> : null}
              </View>
              {company.address ? <Text style={styles.companyLine}>{company.address}</Text> : null}
              <Text style={styles.companyLine}>
                {company.phone ? `Tel: ${company.phone}` : ""}
                {company.fax ? `   Fax: ${company.fax}` : company.phone ? "   Fax: -" : ""}
              </Text>
            </View>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.docTitle}>{sst ? "TAX INVOICE" : "INVOICE"}</Text>
          </View>
        </View>

        <View style={styles.rule} />

        {/* ── Bill-to + invoice meta ─────────────────────── */}
        <View style={styles.metaWrap}>
          <View style={styles.metaCol}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>A/C No.</Text>
              <Text style={styles.metaValue}>{customer.code}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Billing To</Text>
              <Text style={styles.metaStrong}>{customer.name}</Text>
            </View>
            {customer.address ? (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}> </Text>
                <Text style={styles.metaValue}>{customer.address}</Text>
              </View>
            ) : null}
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Tel</Text>
              <Text style={styles.metaValue}>{customer.phone ?? "-"}</Text>
            </View>
          </View>

          <View style={styles.metaCol}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Invoice No.</Text>
              <Text style={styles.metaStrong}>{invoice.number}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Date</Text>
              <Text style={styles.metaValue}>{fmtDate(invoice.issueDate)}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Terms</Text>
              <Text style={styles.metaValue}>{invoice.terms || "C.O.D."}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Due Date</Text>
              <Text style={styles.metaValue}>{fmtDate(invoice.dueDate)}</Text>
            </View>
            {invoice.salesman ? (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Salesman</Text>
                <Text style={styles.metaValue}>{invoice.salesman}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* ── Items table ────────────────────────────────── */}
        <View style={styles.table}>
          <View style={styles.thead}>
            <Text style={[styles.th, styles.cNo]}>No</Text>
            <Text style={[styles.th, styles.cCode]}>Stock Code</Text>
            <Text style={[styles.th, styles.cDesc]}>Description</Text>
            <Text style={[styles.th, styles.cQty]}>Qty</Text>
            <Text style={[styles.th, styles.cUnit]}>Unit Price</Text>
            {sst ? <Text style={[styles.th, styles.cSst]}>SST</Text> : null}
            <Text style={[styles.th, styles.cAmt]}>Amount</Text>
          </View>
          {invoice.items.map((it, i) => (
            <View key={i} style={styles.tr} wrap={false}>
              <Text style={[styles.td, styles.cNo]}>{i + 1}</Text>
              <Text style={[styles.td, styles.cCode]}>{it.stockCode || "*"}</Text>
              <Text style={[styles.td, styles.cDesc]}>{it.description}</Text>
              <Text style={[styles.td, styles.cQty]}>{it.quantity}</Text>
              <Text style={[styles.td, styles.cUnit]}>{fmt(it.unitPrice)}</Text>
              {sst ? <Text style={[styles.td, styles.cSst]}>{it.sstRate.toFixed(0)}%</Text> : null}
              <Text style={[styles.td, styles.cAmt]}>{fmt(it.lineTotal)}</Text>
            </View>
          ))}
        </View>

        {/* ── Totals ─────────────────────────────────────── */}
        <View style={styles.totalsWrap}>
          <View style={styles.totals}>
            {sst ? (
              <>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Subtotal</Text>
                  <Text style={styles.totalValue}>MYR {fmt(invoice.subtotal)}</Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>SST</Text>
                  <Text style={styles.totalValue}>MYR {fmt(invoice.taxTotal)}</Text>
                </View>
              </>
            ) : null}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabelBig}>Total</Text>
              <Text style={styles.totalValueBig}>MYR {fmt(invoice.total)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Rounding Adj.</Text>
              <Text style={styles.totalValue}>{fmt(rounding)}</Text>
            </View>
            <View style={styles.totalRowNet}>
              <Text style={styles.totalLabelBig}>Net Total</Text>
              <Text style={styles.totalValueBig}>MYR {fmt(netTotal)}</Text>
            </View>
          </View>
        </View>

        {/* ── Footer notes ───────────────────────────────── */}
        <View style={{ marginTop: 14 }}>
          {company.footerNote ? <Text style={styles.footerNote}>{company.footerNote}</Text> : null}
          <Text style={styles.footerNote}>
            All cheques should be crossed and made payable to {company.name}
          </Text>
          {bankAcc ? <Text style={styles.footerStrong}>BANK ACC : {bankAcc}</Text> : null}
          {!sst ? (
            <Text style={[styles.footerNote, { marginTop: 6 }]}>
              {company.name} is not currently SST-registered. Sales tax is not charged on this invoice.
            </Text>
          ) : null}
          {invoice.notes ? <Text style={[styles.footerNote, { marginTop: 6 }]}>{invoice.notes}</Text> : null}
        </View>

        {/* ── Sign-off ───────────────────────────────────── */}
        <View style={styles.signWrap}>
          <View style={styles.signBox}>
            <View style={styles.signLine}>
              <Text style={styles.signLabel}>Checked By</Text>
            </View>
          </View>
          <View style={styles.signBox}>
            <View style={styles.signLine}>
              <Text style={styles.signLabel}>Deliver By</Text>
            </View>
          </View>
          <View style={styles.signBox}>
            <View style={styles.signLine}>
              <Text style={styles.signLabel}>Received By</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
