/**
 * Hulpfuncties voor PDF-generatie
 * Wordt gebruikt door PdfReport.jsx component
 */

/**
 * Genereer een bestandsnaam voor het PDF-rapport
 */
export function generatePdfFilename(bedrijfsnaam) {
  const datum = new Date().toLocaleDateString('nl-NL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).replace(/\//g, '-');

  const naam = bedrijfsnaam
    ? bedrijfsnaam.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '-').slice(0, 30)
    : 'MijnBedrijf';

  return `NetCongestie-Advies-${naam}-${datum}.pdf`;
}

/**
 * Parset ## Markdown headers naar map van HEADER -> content
 */
function parseMarkdownHeaders(text) {
  const result = {};
  const lines = text.split('\n');
  let currentHeader = null;
  let currentContent = [];

  for (const line of lines) {
    if (/^##\s+/.test(line)) {
      if (currentHeader !== null) {
        result[currentHeader] = currentContent.join('\n').trim();
      }
      currentHeader = line.replace(/^##\s+/, '').trim().toUpperCase();
      currentContent = [];
    } else {
      if (currentHeader !== null) currentContent.push(line);
    }
  }
  if (currentHeader !== null) result[currentHeader] = currentContent.join('\n').trim();
  return result;
}

/**
 * Verwerk rapport tekst naar secties.
 * Ondersteunt oud formaat (1. SAMENVATTING) EN nieuw formaat (## SAMENVATTING).
 */
export function parseReportSections(reportText) {
  if (!reportText) return {};

  const sections = {
    samenvatting: '',
    topActies: '',
    subsidies: '',
    technisch: '',
    netbeheerder: '',
    routekaart: '',
    disclaimer: '',
  };

  // Probeer oud formaat eerst
  const oudPatterns = [
    { key: 'samenvatting', pattern: /1\.\s*SAMENVATTING[^\n]*([\s\S]*?)(?=2\.\s*UW TOP|$)/i },
    { key: 'topActies',    pattern: /2\.\s*UW TOP[^\n]*([\s\S]*?)(?=3\.\s*RELEVANTE|$)/i },
    { key: 'subsidies',    pattern: /3\.\s*RELEVANTE[^\n]*([\s\S]*?)(?=4\.\s*TECHNISCHE|$)/i },
    { key: 'technisch',    pattern: /4\.\s*TECHNISCHE[^\n]*([\s\S]*?)(?=5\.\s*REGIONALE|$)/i },
    { key: 'netbeheerder', pattern: /5\.\s*REGIONALE[^\n]*([\s\S]*?)(?=6\.\s*LANGETERMIJN|$)/i },
    { key: 'routekaart',   pattern: /6\.\s*LANGETERMIJN[^\n]*([\s\S]*?)(?=7\.\s*DISCLAIMER|$)/i },
    { key: 'disclaimer',   pattern: /7\.\s*DISCLAIMER[^\n]*([\s\S]*?)$/i },
  ];

  let isOudFormaat = false;
  oudPatterns.forEach(({ key, pattern }) => {
    const match = reportText.match(pattern);
    if (match?.[1]) { sections[key] = match[1].trim(); isOudFormaat = true; }
  });
  if (isOudFormaat) return sections;

  // Nieuw formaat: ## headers (gefragmenteerde API calls)
  const md = parseMarkdownHeaders(reportText);

  function findMd(...keyParts) {
    for (const part of keyParts) {
      const upper = part.toUpperCase();
      for (const [header, content] of Object.entries(md)) {
        if (header.includes(upper)) return content;
      }
    }
    return '';
  }

  sections.samenvatting = findMd('SAMENVATTING');
  sections.topActies    = findMd('TOP 3 DIRECTE', 'TOP 3', 'UW TOP');

  const roi       = findMd('ROI BEREKENING', 'ROI');
  const subsidies = findMd('RELEVANTE SUBSIDIES', 'SUBSIDIES EN ROADMAP');
  const markt     = findMd('MARKTONTWIKKELINGEN');
  sections.subsidies = [roi, subsidies, markt].filter(Boolean).join('\n\n');

  const sector    = findMd('SECTOR-SPECIFIEKE');
  const tech      = findMd('TECHNISCHE AANBEVELINGEN', 'TECHNISCHE');
  const impact    = findMd('IMPACT VAN');
  sections.technisch = [sector, tech, impact].filter(Boolean).join('\n\n');

  const brief    = findMd('CONCEPTBRIEF');
  const contract = findMd('STRATEGISCH ENERGIECONTRACT', 'ENERGIECONTRACT');
  sections.netbeheerder = [brief, contract].filter(Boolean).join('\n\n');

  sections.routekaart = findMd('LANGETERMIJN ROUTEKAART', 'ROUTEKAART');
  sections.disclaimer  = findMd('DISCLAIMER');

  return sections;
}

/**
 * Haal alleen de samenvatting en eerste actie op (voor gratis preview)
 */
export function extractPreviewContent(reportText) {
  if (!reportText) return { samenvatting: '', eersteActie: '' };

  const sections = parseReportSections(reportText);

  // Eerste actie: haal de eerste genummerde actie op
  const actiesText = sections.topActies;
  const eersteActieMatch = actiesText.match(/1\.([\s\S]*?)(?=2\.|$)/);
  const eersteActie = eersteActieMatch ? eersteActieMatch[1].trim() : actiesText.slice(0, 300);

  return {
    samenvatting: sections.samenvatting,
    eersteActie,
  };
}
