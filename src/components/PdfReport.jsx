import { Document, Page, Text, View, StyleSheet, pdf, Image } from '@react-pdf/renderer';
import { parseReportSections, generatePdfFilename } from '../utils/pdfGenerator';
import { BUNQ_QR_GROOT } from '../utils/bunqQr';

// ─── Kleuren ──────────────────────────────────────────────────────────────────
const C = {
  primary:     '#0B2447',
  primaryMid:  '#19376D',
  accent:      '#F4840A',
  accentLight: '#FFF7ED',
  white:       '#FFFFFF',
  text:        '#1A1A2E',
  textMuted:   '#6B7280',
  border:      '#E5E7EB',
  stripe:      '#F9FAFB',
  bg:          '#F7F8FA',
};

// ─── Stijlen ──────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    backgroundColor: C.white,
    paddingBottom: 48,
  },

  // ── Cover / TOC pagina ──
  coverPage: {
    fontFamily: 'Helvetica',
    backgroundColor: C.primary,
    paddingBottom: 0,
  },
  coverTop: {
    backgroundColor: C.primary,
    paddingHorizontal: 44,
    paddingTop: 36,
    paddingBottom: 28,
  },
  coverLogo: { flexDirection: 'row', alignItems: 'center', marginBottom: 36 },
  coverLogoBox: {
    width: 28, height: 28,
    backgroundColor: C.accent, borderRadius: 5,
    justifyContent: 'center', alignItems: 'center', marginRight: 8,
  },
  coverLogoMark: { color: C.white, fontSize: 13, fontFamily: 'Helvetica-Bold' },
  coverBrand: { color: C.white, fontSize: 12, fontFamily: 'Helvetica-Bold' },
  coverTitle: { color: C.white, fontSize: 26, fontFamily: 'Helvetica-Bold', marginBottom: 6 },
  coverSub: { color: 'rgba(255,255,255,0.7)', fontSize: 11, marginBottom: 28 },
  coverInfoBox: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 8,
    paddingHorizontal: 18,
    paddingVertical: 14,
    marginBottom: 0,
  },
  coverInfoRow: { flexDirection: 'row', marginBottom: 7 },
  coverInfoLabel: { color: 'rgba(255,255,255,0.55)', fontSize: 8, fontFamily: 'Helvetica-Bold', width: 80, textTransform: 'uppercase' },
  coverInfoValue: { color: C.white, fontSize: 9, flex: 1 },

  // ── Inhoudsopgave ──
  tocArea: {
    backgroundColor: C.white,
    marginHorizontal: 0,
    paddingHorizontal: 44,
    paddingTop: 28,
    paddingBottom: 28,
    flex: 1,
  },
  tocTitle: { fontSize: 13, fontFamily: 'Helvetica-Bold', color: C.primary, marginBottom: 16 },
  tocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottom: `1px solid ${C.border}`,
  },
  tocNum: {
    width: 28, height: 28,
    backgroundColor: C.primary,
    borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
    marginRight: 12,
  },
  tocNumText: { color: C.accent, fontSize: 8, fontFamily: 'Helvetica-Bold' },
  // Middenblok met titel + subtitel (flex: 1, laat ruimte vrij voor paginanummer rechts)
  tocItemBody:  { flex: 1, flexDirection: 'column', justifyContent: 'center' },
  tocItemTitle: { color: C.primary, fontSize: 10, fontFamily: 'Helvetica-Bold' },
  tocItemSub:   { color: C.textMuted, fontSize: 8, marginTop: 1 },
  // Paginanummer rechts in eigen kolom, niet overlappend met titel
  tocPageCol:   { width: 36, alignItems: 'flex-end', justifyContent: 'center' },
  tocPageText:  { color: C.primary, fontSize: 9, fontFamily: 'Helvetica-Bold' },
  accentBar: { height: 4, backgroundColor: C.accent },

  // ── Gedeelde header per hoofdstuk pagina ──
  chapterHeader: {
    backgroundColor: C.primary,
    paddingHorizontal: 44,
    paddingTop: 20,
    paddingBottom: 16,
  },
  chHeaderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  chHeaderBrand: { color: 'rgba(255,255,255,0.6)', fontSize: 8 },
  chHeaderDate: { color: 'rgba(255,255,255,0.5)', fontSize: 8 },
  chNumBadge: {
    backgroundColor: C.accent, borderRadius: 4,
    paddingHorizontal: 7, paddingVertical: 3,
    marginRight: 10,
  },
  chNumText: { color: C.white, fontSize: 8, fontFamily: 'Helvetica-Bold' },
  chTitle: { color: C.white, fontSize: 16, fontFamily: 'Helvetica-Bold', flex: 1 },
  chTitleRow: { flexDirection: 'row', alignItems: 'center' },

  // ── Body content ──
  body: { paddingHorizontal: 44, paddingTop: 22 },
  body9: { fontSize: 9, color: C.text, lineHeight: 1.6, marginBottom: 4 },
  bold9: { fontSize: 9, color: C.primary, lineHeight: 1.55, fontFamily: 'Helvetica-Bold' },
  muted: { fontSize: 8, color: C.textMuted, lineHeight: 1.45 },

  // ── Highlight box ──
  hlBox: {
    backgroundColor: C.accentLight, borderLeft: `3px solid ${C.accent}`,
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: 4, marginBottom: 10,
  },
  hlText: { fontSize: 10, color: C.text, lineHeight: 1.65 },

  // ── Bullet list ──
  listRow: { flexDirection: 'row', marginBottom: 4, paddingLeft: 2 },
  bullet: { color: C.accent, fontSize: 9, marginRight: 7, marginTop: 1, fontFamily: 'Helvetica-Bold' },
  listText: { fontSize: 9, color: C.text, lineHeight: 1.55, flex: 1 },

  // ── Actie kaarten ──
  actionCard: {
    backgroundColor: C.accentLight, borderRadius: 5,
    paddingHorizontal: 12, paddingVertical: 9, marginBottom: 8,
    borderLeft: `3px solid ${C.accent}`,
  },
  actionNum: { color: C.accent, fontSize: 7.5, fontFamily: 'Helvetica-Bold', marginBottom: 3 },
  actionText: { fontSize: 9, color: C.text, lineHeight: 1.55 },

  // ── Subsidie tabel ──
  table: { borderRadius: 5, overflow: 'hidden', marginBottom: 8, border: `1px solid ${C.border}` },
  tHead: { flexDirection: 'row', backgroundColor: C.primary },
  tHeadCell: {
    flex: 1, paddingHorizontal: 8, paddingVertical: 7,
    color: C.white, fontSize: 7.5, fontFamily: 'Helvetica-Bold', textTransform: 'uppercase',
  },
  tRow:       { flexDirection: 'row', borderTop: `1px solid ${C.border}` },
  tRowStripe: { flexDirection: 'row', backgroundColor: C.stripe, borderTop: `1px solid ${C.border}` },
  tCell:      { flex: 1, paddingHorizontal: 8, paddingVertical: 6, fontSize: 8, color: C.text, lineHeight: 1.4 },
  tCellBold:  { flex: 1, paddingHorizontal: 8, paddingVertical: 6, fontSize: 8, color: C.text, lineHeight: 1.4, fontFamily: 'Helvetica-Bold' },

  // ── Tijdlijn ──
  tlContainer: { flexDirection: 'row', marginBottom: 20, marginTop: 4 },
  tlCol: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  tlDot: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: C.accent,
    justifyContent: 'center', alignItems: 'center', marginBottom: 6,
  },
  tlDotBlue:   { backgroundColor: '#3B82F6' },
  tlDotPurple: { backgroundColor: '#8B5CF6' },
  tlDotGreen:  { backgroundColor: '#22C55E' },
  tlLabel: { fontSize: 8, color: C.primary, fontFamily: 'Helvetica-Bold', textAlign: 'center', marginBottom: 4 },
  tlText: { fontSize: 7.5, color: C.textMuted, textAlign: 'center', lineHeight: 1.4 },
  tlLine: { flex: 1, height: 1, backgroundColor: C.border, marginTop: 16, alignSelf: 'flex-start' },

  // ── Fase blok ──
  phaseBlock: {
    marginBottom: 10,
    paddingLeft: 10,
    borderLeft: `2px solid ${C.border}`,
  },

  // ── Netbeheerder info ──
  infoRow: { flexDirection: 'row', marginBottom: 6, alignItems: 'flex-start' },
  infoLabel: { color: C.textMuted, fontSize: 8, fontFamily: 'Helvetica-Bold', width: 100, textTransform: 'uppercase', marginTop: 1 },
  infoValue: { fontSize: 9, color: C.text, flex: 1, lineHeight: 1.5 },

  // ── Disclaimer ──
  discBox: { backgroundColor: C.bg, borderRadius: 6, padding: 14, marginTop: 4 },
  discText: { fontSize: 8, color: C.textMuted, lineHeight: 1.6 },

  // ── Donatie pagina ──
  donatieCenter: { alignItems: 'center', paddingHorizontal: 44, paddingTop: 32 },
  donatieTitel: { fontSize: 18, fontFamily: 'Helvetica-Bold', color: C.primary, marginBottom: 10, textAlign: 'center' },
  donatieSub: { fontSize: 10, color: C.textMuted, lineHeight: 1.6, textAlign: 'center', marginBottom: 24, maxWidth: 340 },
  donatieBox: {
    backgroundColor: C.accentLight, borderRadius: 10,
    paddingHorizontal: 28, paddingVertical: 20,
    alignItems: 'center', marginBottom: 20,
    borderLeft: `3px solid ${C.accent}`,
  },
  donatieQr: { width: 130, height: 130, marginBottom: 12 },
  donatieUrl: { fontSize: 14, fontFamily: 'Helvetica-Bold', color: C.accent, textAlign: 'center', marginBottom: 6 },
  donatieUitleg: { fontSize: 9, color: C.textMuted, textAlign: 'center', lineHeight: 1.5 },
  donatieKnopBox: {
    backgroundColor: C.accent, borderRadius: 6,
    paddingHorizontal: 24, paddingVertical: 10,
    marginTop: 16,
  },
  donatieKnopText: { color: C.white, fontSize: 11, fontFamily: 'Helvetica-Bold', textAlign: 'center' },

  // ── Footer ──
  footer: {
    position: 'absolute', bottom: 16,
    left: 44, right: 44,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderTop: `1px solid ${C.border}`, paddingTop: 6,
  },
  footerText: { fontSize: 7, color: C.textMuted },
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate() {
  return new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
}

function stripMd(text = '') {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // [tekst](url) → tekst
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^[-–—]+\s*$/gm, '')            // losse streepjes-scheidingslijnen
    .trim();
}

function parseTable(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.startsWith('|'));
  if (lines.length < 2) return null;
  const dataLines = lines.filter(l => !l.match(/^[\|\s\-:]+$/));
  if (dataLines.length < 2) return null;
  const parse = l => l.split('|').map(c => c.trim()).filter(Boolean);
  const [header, ...rows] = dataLines;
  return { headers: parse(header), rows: rows.map(parse) };
}

function parseNumbered(text) {
  const items = [];
  const regex = /(?:^|\n)\s*(\d+)\.\s+([\s\S]*?)(?=\n\s*\d+\.|$)/g;
  let m;
  while ((m = regex.exec(text)) !== null) {
    items.push({ num: m[1], text: stripMd(m[2].trim()) });
  }
  return items;
}

/** Haal tijdlijn op uit het NIEUWE prompt-formaat:
 *  Nu: [tekst]
 *  3 maanden: [tekst]
 *  1 jaar: [tekst]
 *  3 jaar: [tekst]
 */
function parseTimeline(text) {
  const patterns = [
    /^nu\s*:(.*?)(?=^3\s*maanden\s*:|$)/im,
    /^3\s*maanden\s*:(.*?)(?=^(?:één|1)\s*jaar\s*:|$)/im,
    /^(?:één|1)\s*jaar\s*:(.*?)(?=^3\s*jaar\s*:|$)/im,
    /^3\s*jaar\s*:(.*?)(?=$)/im,
  ];
  return patterns.map(p => {
    const m = text.match(p);
    if (!m) return '';
    const raw = m[1].trim().split('\n')[0];
    return stripMd(raw.replace(/^\([^)]*\)\s*:?\s*/i, '')).slice(0, 85);
  });
}

// ─── Sub-componenten ──────────────────────────────────────────────────────────

function ChapterHeader({ num, title, datum, naam }) {
  return (
    <>
      <View style={S.chapterHeader}>
        <View style={S.chHeaderTop}>
          <Text style={S.chHeaderBrand}>NetCongestie Navigator</Text>
          <Text style={S.chHeaderDate}>{datum} · {naam}</Text>
        </View>
        <View style={S.chTitleRow}>
          <View style={S.chNumBadge}><Text style={S.chNumText}>{num}</Text></View>
          <Text style={S.chTitle}>{title}</Text>
        </View>
      </View>
      <View style={S.accentBar} />
    </>
  );
}

function BodyText({ text }) {
  if (!text) return null;
  const lines = text.split('\n').map(l => l.trim()).filter(l => l && !/^[-–—]+$/.test(l));
  return (
    <View>
      {lines.map((line, i) => {
        if (/^#{1,6}\s*$/.test(line)) return null;
        if (line.startsWith('* ') || line.startsWith('- ')) {
          return (
            <View key={i} style={S.listRow}>
              <Text style={S.bullet}>•</Text>
              <Text style={S.listText}>{stripMd(line.slice(2))}</Text>
            </View>
          );
        }
        if (/^\d+\.\s/.test(line)) {
          return (
            <View key={i} style={S.listRow}>
              <Text style={S.bullet}>{line.match(/^(\d+)\./)[1]}.</Text>
              <Text style={S.listText}>{stripMd(line.replace(/^\d+\.\s/, ''))}</Text>
            </View>
          );
        }
        if (/^#{1,6}/.test(line)) {
          const t = stripMd(line); if (!t) return null;
          return <Text key={i} style={[S.bold9, { marginTop: 6, marginBottom: 2 }]}>{t}</Text>;
        }
        return <Text key={i} style={S.body9}>{stripMd(line)}</Text>;
      })}
    </View>
  );
}

function SubsidyTable({ text }) {
  const table = parseTable(text);
  if (!table) return <BodyText text={text} />;
  return (
    <View style={S.table}>
      <View style={S.tHead}>
        {table.headers.map((h, i) => <Text key={i} style={S.tHeadCell}>{stripMd(h)}</Text>)}
      </View>
      {table.rows.map((row, ri) => (
        <View key={ri} style={ri % 2 === 0 ? S.tRow : S.tRowStripe}>
          {row.map((cell, ci) => (
            <Text key={ci} style={ci === 0 ? S.tCellBold : S.tCell}>{stripMd(cell)}</Text>
          ))}
        </View>
      ))}
    </View>
  );
}

function TimelineSection({ text }) {
  const items = parseTimeline(text);
  const phases = [
    { label: 'Nu',        dotStyle: null,         color: C.accent,   borderColor: C.accent   },
    { label: '3 maanden', dotStyle: S.tlDotBlue,   color: '#3B82F6',  borderColor: '#3B82F6'  },
    { label: '1 jaar',    dotStyle: S.tlDotPurple, color: '#8B5CF6',  borderColor: '#8B5CF6'  },
    { label: '3 jaar',    dotStyle: S.tlDotGreen,  color: '#22C55E',  borderColor: '#22C55E'  },
  ];

  return (
    <View>
      {/* Horizontale balk */}
      <View style={S.tlContainer}>
        {phases.map((m, i) => (
          <View key={i} style={{ flexDirection: 'row', flex: 1, alignItems: 'flex-start' }}>
            <View style={S.tlCol}>
              <View style={[S.tlDot, m.dotStyle || {}]} />
              <Text style={[S.tlLabel, { color: m.color }]}>{m.label}</Text>
              <Text style={S.tlText}>{items[i] || '—'}</Text>
            </View>
            {i < phases.length - 1 && <View style={S.tlLine} />}
          </View>
        ))}
      </View>

      {/* Fase blokken */}
      {phases.map((m, i) => {
        if (!items[i]) return null;
        return (
          <View key={i} style={[S.phaseBlock, { borderLeftColor: m.borderColor, marginBottom: 10 }]}>
            <Text style={[S.bold9, { color: m.color, marginBottom: 3 }]}>{m.label}</Text>
            <Text style={S.body9}>{items[i]}</Text>
          </View>
        );
      })}
    </View>
  );
}

// ─── Inhoudsopgave pagina ─────────────────────────────────────────────────────
// Cover = p.1, dan volgen de secties op p.2 t/m p.8
const TOC_ITEMS = [
  { num: '01', title: 'Samenvatting van uw situatie',       sub: 'Overzicht van uw netcongestie-situatie',         page: 2 },
  { num: '02', title: 'Uw Top 3 Directe Acties',            sub: 'De meest urgente stappen voor uw bedrijf',       page: 3 },
  { num: '03', title: 'Relevante Subsidies & Regelingen',   sub: 'Overzicht van beschikbare subsidies met deadlines', page: 4 },
  { num: '04', title: 'Technische Aanbevelingen op Maat',   sub: 'Oplossingen afgestemd op uw installaties',       page: 5 },
  { num: '05', title: 'Regionale Netbeheerder & Contact',   sub: 'Direct contactpunt en specifieke tips',          page: 6 },
  { num: '06', title: 'Langetermijn Routekaart',            sub: 'Tijdlijn van nu tot 3 jaar',                     page: 7 },
  { num: '07', title: 'Disclaimer',                         sub: 'Juridische voorbehouden',                        page: 8 },
];

function CoverPage({ wizardData, datum, netbeheerder }) {
  return (
    <Page size="A4" style={S.coverPage}>
      {/* Donkerblauw bovengedeelte */}
      <View style={S.coverTop}>
        {/* Logo */}
        <View style={S.coverLogo}>
          <View style={S.coverLogoBox}><Text style={S.coverLogoMark}>+</Text></View>
          <Text style={S.coverBrand}>NetCongestie Navigator</Text>
        </View>

        {/* Titel */}
        <Text style={S.coverTitle}>Netcongestie Actieplan</Text>
        <Text style={S.coverSub}>
          Persoonlijk advies voor {wizardData.bedrijfstype || 'uw bedrijf'} in {wizardData.provincie || 'uw regio'}
        </Text>

        {/* Klantinfo */}
        <View style={S.coverInfoBox}>
          {[
            ['Naam',        wizardData.naam || '—'],
            ['Bedrijf',     wizardData.bedrijfsnaam || '—'],
            ['Bedrijfstype',wizardData.bedrijfstype || '—'],
            ['Provincie',   wizardData.provincie || '—'],
            ['Netbeheerder',netbeheerder],
            ['Datum',       datum],
          ].map(([label, value]) => (
            <View key={label} style={S.coverInfoRow}>
              <Text style={S.coverInfoLabel}>{label}</Text>
              <Text style={S.coverInfoValue}>{value}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Oranje streep */}
      <View style={S.accentBar} />

      {/* Witte inhoudsopgave,
          strakke flexDirection: 'row' layout met aparte kolom voor paginanummer
          om doorlooptekst / grijze overlap te voorkomen. */}
      <View style={S.tocArea}>
        <Text style={S.tocTitle}>Inhoudsopgave</Text>
        {TOC_ITEMS.map((item) => (
          <View key={item.num} style={S.tocRow}>
            {/* Kolom 1: rond hoofdstuknummer */}
            <View style={S.tocNum}>
              <Text style={S.tocNumText}>{item.num}</Text>
            </View>
            {/* Kolom 2: titel + subtitel, elk in een eigen Text node */}
            <View style={S.tocItemBody}>
              <Text style={S.tocItemTitle}>{item.title}</Text>
              <Text style={S.tocItemSub}>{item.sub}</Text>
            </View>
            {/* Kolom 3: paginanummer rechts uitgelijnd */}
            <View style={S.tocPageCol}>
              <Text style={S.tocPageText}>p. {item.page}</Text>
            </View>
          </View>
        ))}
      </View>
    </Page>
  );
}

// ─── Hoofd document ───────────────────────────────────────────────────────────
function ReportDocument({ wizardData, reportText }) {
  const sec = parseReportSections(reportText);
  const datum = formatDate();

  // Netbeheerder uit provincie
  const nbMap = {
    'Noord-Holland': 'Liander', 'Zuid-Holland': 'Stedin', 'Zeeland': 'Stedin',
    'Utrecht': 'Stedin', 'Groningen': 'Enexis', 'Friesland': 'Enexis',
    'Drenthe': 'Enexis', 'Overijssel': 'Enexis', 'Flevoland': 'Liander',
    'Gelderland': 'Liander', 'Noord-Brabant': 'Enexis', 'Limburg': 'Enexis',
  };
  const netbeheerder = nbMap[wizardData.provincie] || 'Uw netbeheerder';
  const naam = wizardData.naam || 'Ondernemer';

  const footerProps = { datum, naam };

  function Footer() {
    return (
      <View style={S.footer} fixed>
        <Text style={S.footerText}>NetCongestie Navigator · bunq.me/iben · {datum}</Text>
        <Text style={S.footerText} render={({ pageNumber, totalPages }) => `Pagina ${pageNumber} / ${totalPages}`} />
      </View>
    );
  }

  // QR code als base64 data-URL (geen externe fetch nodig in PDF renderer)
  const qrUrl = BUNQ_QR_GROOT;

  return (
    <Document
      title={`NetCongestie Advies, ${naam}`}
      author="NetCongestie Navigator"
      subject="Netcongestie Actieplan"
    >
      {/* ── Pagina 1: Cover + Inhoudsopgave ── */}
      <CoverPage wizardData={wizardData} datum={datum} netbeheerder={netbeheerder} />

      {/* ── Pagina 2: Samenvatting ── */}
      <Page size="A4" style={S.page}>
        <ChapterHeader num="01" title="Samenvatting van uw situatie" datum={datum} naam={naam} />
        <View style={S.body}>
          <View style={S.hlBox}>
            <Text style={S.hlText}>{stripMd(sec.samenvatting) || 'Zie rapport.'}</Text>
          </View>
        </View>
        <Footer />
      </Page>

      {/* ── Pagina 3: Top 3 Acties ── */}
      <Page size="A4" style={S.page}>
        <ChapterHeader num="02" title="Uw Top 3 Directe Acties" datum={datum} naam={naam} />
        <View style={S.body}>
          {(() => {
            const numbered = parseNumbered(sec.topActies);
            if (numbered.length > 0) {
              return numbered.map(({ num, text }) => (
                <View key={num} style={S.actionCard}>
                  <Text style={S.actionNum}>ACTIE {num}</Text>
                  <Text style={S.actionText}>{text}</Text>
                </View>
              ));
            }
            return <BodyText text={sec.topActies} />;
          })()}
        </View>
        <Footer />
      </Page>

      {/* ── Pagina 4: Subsidies ── */}
      <Page size="A4" style={S.page}>
        <ChapterHeader num="03" title="Relevante Subsidies & Regelingen" datum={datum} naam={naam} />
        <View style={S.body}>
          <SubsidyTable text={sec.subsidies || ''} />
        </View>
        <Footer />
      </Page>

      {/* ── Pagina 5: Technisch ── */}
      <Page size="A4" style={S.page}>
        <ChapterHeader num="04" title="Technische Aanbevelingen op Maat" datum={datum} naam={naam} />
        <View style={S.body}>
          <BodyText text={sec.technisch} />
        </View>
        <Footer />
      </Page>

      {/* ── Pagina 6: Netbeheerder ── */}
      <Page size="A4" style={S.page}>
        <ChapterHeader num="05" title="Regionale Netbeheerder & Contactpunt" datum={datum} naam={naam} />
        <View style={S.body}>
          <BodyText text={sec.netbeheerder} />
        </View>
        <Footer />
      </Page>

      {/* ── Pagina 7: Routekaart ── */}
      <Page size="A4" style={S.page}>
        <ChapterHeader num="06" title="Langetermijn Routekaart" datum={datum} naam={naam} />
        <View style={S.body}>
          <TimelineSection text={sec.routekaart || ''} />
        </View>
        <Footer />
      </Page>

      {/* ── Pagina 8: Disclaimer ── */}
      <Page size="A4" style={S.page}>
        <ChapterHeader num="07" title="Disclaimer" datum={datum} naam={naam} />
        <View style={S.body}>
          <View style={S.discBox}>
            <Text style={S.discText}>
              {stripMd(sec.disclaimer) ||
                'Dit rapport is gegenereerd door NetCongestie Navigator op basis van de door u verstrekte informatie en actuele kennis van Nederlandse wet- en regelgeving. Het rapport heeft een informatief karakter en vormt geen juridisch of technisch bindend advies. Raadpleeg altijd een gecertificeerde energieadviseur of uw netbeheerder voor bindende adviezen.'}
            </Text>
          </View>
        </View>
        <Footer />
      </Page>

      {/* ── Pagina 9: Donatie ── */}
      <Page size="A4" style={S.page}>
        <View style={S.accentBar} />
        <View style={S.donatieCenter}>
          <Text style={{ fontSize: 28, marginBottom: 12 }}>☕</Text>
          <Text style={S.donatieTitel}>Vond u dit rapport nuttig?</Text>
          <Text style={S.donatieSub}>
            NetCongestie Navigator is gratis, reclamevrij en onafhankelijk.
            Het platform wordt draaiende gehouden door vrijwillige donaties van ondernemers zoals u.
            Elk bedrag helpt — een kop koffie is al meer dan genoeg.
          </Text>

          <View style={S.donatieBox}>
            <Image style={S.donatieQr} src={qrUrl} />
            <Text style={S.donatieUrl}>bunq.me/iben</Text>
            <Text style={S.donatieUitleg}>
              Scan de QR-code met uw telefoon of ga naar bunq.me/iben
            </Text>
            <View style={S.donatieKnopBox}>
              <Text style={S.donatieKnopText}>Doneer via bunq.me/iben</Text>
            </View>
          </View>

          <Text style={[S.muted, { textAlign: 'center', marginTop: 8 }]}>
            Bedankt voor het gebruik van NetCongestie Navigator.
          </Text>
        </View>
        <Footer />
      </Page>

    </Document>
  );
}

// ─── Download trigger ─────────────────────────────────────────────────────────
export async function downloadPdfReport(wizardData, reportText) {
  const filename = generatePdfFilename(wizardData.bedrijfsnaam);
  const blob = await pdf(
    <ReportDocument wizardData={wizardData} reportText={reportText} />
  ).toBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default ReportDocument;
