/**
 * ReportRenderer — verwerkt de ruwe AI-tekst naar gestylde HTML secties
 * met emoji's, koppen en bullet points.
 */
import { parseReportSections } from '../utils/pdfGenerator';

// ─── Sectie configuratie ──────────────────────────────────────────────────────
const SECTIONS = [
  {
    key: 'samenvatting',
    number: '01',
    emoji: '📋',
    title: 'Samenvatting van uw situatie',
    accentColor: 'border-blue-400',
    bgColor: 'bg-blue-50',
    badgeColor: 'bg-blue-100 text-blue-700',
  },
  {
    key: 'topActies',
    number: '02',
    emoji: '🚀',
    title: 'Uw Top 3 Directe Acties',
    accentColor: 'border-accent',
    bgColor: 'bg-orange-50',
    badgeColor: 'bg-orange-100 text-orange-700',
  },
  {
    key: 'subsidies',
    number: '03',
    emoji: '💰',
    title: 'Subsidies, ROI & Marktontwikkelingen',
    accentColor: 'border-green-400',
    bgColor: 'bg-green-50',
    badgeColor: 'bg-green-100 text-green-700',
  },
  {
    key: 'technisch',
    number: '04',
    emoji: '⚙️',
    title: 'Technische Aanbevelingen op Maat',
    accentColor: 'border-purple-400',
    bgColor: 'bg-purple-50',
    badgeColor: 'bg-purple-100 text-purple-700',
  },
  {
    key: 'netbeheerder',
    number: '05',
    emoji: '📡',
    title: 'Netbeheerder, Brief & Contractadvies',
    accentColor: 'border-teal-400',
    bgColor: 'bg-teal-50',
    badgeColor: 'bg-teal-100 text-teal-700',
  },
  {
    key: 'routekaart',
    number: '06',
    emoji: '🗺️',
    title: 'Langetermijn Routekaart',
    accentColor: 'border-indigo-400',
    bgColor: 'bg-indigo-50',
    badgeColor: 'bg-indigo-100 text-indigo-700',
    isTimeline: true,
  },
  {
    key: 'disclaimer',
    number: '07',
    emoji: '⚠️',
    title: 'Disclaimer',
    accentColor: 'border-gray-300',
    bgColor: 'bg-gray-50',
    badgeColor: 'bg-gray-100 text-gray-600',
    isDisclaimer: true,
  },
];

// ─── Markdown → React elementen ───────────────────────────────────────────────
function renderMarkdown(text) {
  if (!text) return null;

  const lines = text.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) { i++; continue; }

    // Losse # / ## / ### markeringen zonder inhoud overslaan
    if (/^#{1,6}\s*$/.test(line)) { i++; continue; }

    // Tabel detectie (| col | col |)
    if (line.startsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      elements.push(<SubsidyTable key={`table-${i}`} lines={tableLines} />);
      continue;
    }

    // ### Kop niveau 3
    if (line.startsWith('### ')) {
      elements.push(
        <h3 key={i} className="font-heading font-semibold text-primary text-base mt-4 mb-2">
          {renderInline(line.slice(4))}
        </h3>
      );
      i++; continue;
    }

    // ## Kop niveau 2
    if (line.startsWith('## ')) {
      elements.push(
        <h2 key={i} className="font-heading font-bold text-primary text-lg mt-4 mb-2">
          {renderInline(line.slice(3))}
        </h2>
      );
      i++; continue;
    }

    // Genummerde lijst (1. 2. 3.)
    if (/^\d+\.\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s/, ''));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="space-y-3 my-3">
          {items.map((item, idx) => (
            <li key={idx} className="flex gap-3 items-start">
              <span className="flex-shrink-0 w-6 h-6 bg-accent text-white rounded-full text-xs font-bold flex items-center justify-center mt-0.5">
                {idx + 1}
              </span>
              <span className="font-body text-sm text-text leading-relaxed">{renderInline(item)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Bullet punten (* of -)
    if (line.startsWith('* ') || line.startsWith('- ')) {
      const items = [];
      while (i < lines.length && (lines[i].trim().startsWith('* ') || lines[i].trim().startsWith('- '))) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="space-y-1.5 my-3">
          {items.map((item, idx) => (
            <li key={idx} className="flex gap-2 items-start">
              <span className="text-accent font-bold mt-0.5 flex-shrink-0">→</span>
              <span className="font-body text-sm text-text leading-relaxed">{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Gewone alinea
    elements.push(
      <p key={i} className="font-body text-sm text-text leading-relaxed mb-2">
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return elements;
}

// Inline markdown: **bold** en *italic*
function renderInline(text) {
  if (!text) return '';
  const parts = [];
  const regex = /\*\*(.*?)\*\*|\*(.*?)\*/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    if (match[1] !== undefined) parts.push(<strong key={match.index} className="font-semibold text-primary">{match[1]}</strong>);
    else if (match[2] !== undefined) parts.push(<em key={match.index}>{match[2]}</em>);
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts.length === 1 && typeof parts[0] === 'string' ? parts[0] : parts;
}

// ─── Subsidie Tabel ───────────────────────────────────────────────────────────
function SubsidyTable({ lines }) {
  const rows = lines
    .filter(l => !l.match(/^[\|\s\-:]+$/))
    .map(l => l.split('|').filter(c => c.trim()).map(c => c.trim()));

  if (rows.length < 2) return null;
  const [header, ...body] = rows;

  return (
    <div className="overflow-x-auto my-4 rounded-card border border-gray-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-primary">
            {header.map((col, i) => (
              <th key={i} className="px-4 py-2.5 text-left text-white font-heading font-semibold text-xs uppercase tracking-wide whitespace-nowrap">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, ri) => (
            <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              {row.map((cell, ci) => (
                <td key={ci} className="px-4 py-2.5 text-text font-body text-xs border-t border-gray-100">
                  {renderInline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Tijdlijn component ───────────────────────────────────────────────────────
function TimelineView({ text }) {
  const milestones = [
    { label: 'Nu', icon: '⚡', color: 'bg-accent border-accent' },
    { label: '3 maanden', icon: '📋', color: 'bg-blue-500 border-blue-500' },
    { label: '1 jaar', icon: '🔧', color: 'bg-purple-500 border-purple-500' },
    { label: '3 jaar', icon: '🏆', color: 'bg-green-500 border-green-500' },
  ];

  // Haal tijdlijn items op uit de tekst
  const timelinePatterns = [
    /nu[:\-\s]+(.*?)(?=3\s*maanden|één jaar|1\s*jaar|$)/is,
    /3\s*maanden[:\-\s]+(.*?)(?=één jaar|1\s*jaar|3\s*jaar|$)/is,
    /(?:één|1)\s*jaar[:\-\s]+(.*?)(?=3\s*jaar|$)/is,
    /3\s*jaar[:\-\s]+(.*?)(?=$)/is,
  ];

  const items = timelinePatterns.map((pattern, i) => {
    const match = text.match(pattern);
    return match ? match[1].trim().split('\n')[0].replace(/\*\*/g, '').slice(0, 120) : '';
  });

  return (
    <div className="mt-4">
      {/* Desktop tijdlijn */}
      <div className="hidden sm:flex items-start gap-0">
        {milestones.map((m, i) => (
          <div key={i} className="flex-1 flex flex-col items-center">
            <div className="flex items-center w-full">
              <div className={`w-10 h-10 rounded-full border-2 ${m.color} flex items-center justify-center text-white text-base flex-shrink-0 z-10`}>
                {m.icon}
              </div>
              {i < milestones.length - 1 && (
                <div className="flex-1 h-0.5 bg-gray-300 mx-1" />
              )}
            </div>
            <div className="mt-2 text-center px-1">
              <p className="font-heading font-bold text-primary text-xs mb-1">{m.label}</p>
              <p className="text-text-muted text-xs font-body leading-snug">{items[i] || '—'}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile tijdlijn */}
      <div className="sm:hidden space-y-3">
        {milestones.map((m, i) => (
          <div key={i} className="flex gap-3 items-start">
            <div className={`w-9 h-9 rounded-full border-2 ${m.color} flex items-center justify-center text-white text-sm flex-shrink-0`}>
              {m.icon}
            </div>
            <div>
              <p className="font-heading font-bold text-primary text-sm">{m.label}</p>
              <p className="text-text-muted text-xs font-body leading-snug">{items[i] || '—'}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Ruwe tekst ook tonen */}
      <div className="mt-4 text-sm text-text font-body leading-relaxed">
        {renderMarkdown(text)}
      </div>
    </div>
  );
}

// ─── Sectie Card ──────────────────────────────────────────────────────────────
function SectionCard({ section, content, isBlurred = false }) {
  if (!content && !isBlurred) return null;

  return (
    <div className={`bg-white rounded-card shadow-card border-l-4 ${section.accentColor} overflow-hidden ${isBlurred ? 'relative' : ''}`}>
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
        <span className={`text-xs font-bold font-heading px-2 py-0.5 rounded-full ${section.badgeColor}`}>
          {section.number}
        </span>
        <span className="text-xl">{section.emoji}</span>
        <h2 className="font-heading font-bold text-primary text-base flex-1">{section.title}</h2>
      </div>

      {/* Content */}
      <div className={`px-5 py-4 ${section.bgColor} ${isBlurred ? 'filter blur-sm select-none pointer-events-none' : ''}`}>
        {isBlurred ? (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`h-3 bg-gray-200 rounded ${i % 3 === 2 ? 'w-3/4' : 'w-full'}`} />
            ))}
          </div>
        ) : section.isDisclaimer ? (
          <p className="text-text-muted text-xs font-body leading-relaxed italic">{content}</p>
        ) : section.isTimeline ? (
          <TimelineView text={content} />
        ) : (
          <div className="prose-sm max-w-none">{renderMarkdown(content)}</div>
        )}
      </div>

      {isBlurred && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/60">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm">
            <span>🔒</span>
            <span className="text-xs font-heading font-semibold text-primary">Beschikbaar in volledig rapport</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Hoofd component ──────────────────────────────────────────────────────────
export default function ReportRenderer({ report, isPaid = false }) {
  if (!report) return null;

  // Parse secties (ondersteunt oud EN nieuw AI-formaat)
  const parsed = parseReportSections(report);

  // Gratis: samenvatting + eerste actie zichtbaar, rest geblurd
  const freeKeys = ['samenvatting', 'topActies'];

  return (
    <div className="space-y-4">
      {SECTIONS.map((section) => {
        const isLocked = !isPaid && !freeKeys.includes(section.key);

        // Voor topActies: gratis toont alleen actie 1
        let content = parsed[section.key];
        if (!isPaid && section.key === 'topActies') {
          const firstAction = content.match(/1\.([\s\S]*?)(?=2\.|$)/);
          content = firstAction
            ? `**Actie 1:**\n${firstAction[1].trim()}`
            : content.slice(0, 400);
        }

        return (
          <SectionCard
            key={section.key}
            section={section}
            content={content}
            isBlurred={isLocked}
          />
        );
      })}
    </div>
  );
}
