/**
 * Netlify Function: generate-advice
 * Ontvangt wizard-antwoorden, roept OpenRouter API aan, retourneert rapport.
 * Provider: OpenRouter (https://openrouter.ai)
 * Default model: google/gemini-2.5-flash (configureerbaar via OPENROUTER_MODEL)
 *
 * NOTE: Prompt-logica is hier inline gezet om import-problemen bij bundeling te voorkomen.
 */

const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'google/gemini-2.0-flash';

// ─── Provincie → Netbeheerder mapping ─────────────────────────────────────────
function getNetbeheerder(provincie) {
  const map = {
    'Noord-Holland': 'Liander',
    'Zuid-Holland': 'Stedin',
    'Zeeland': 'Stedin',
    'Utrecht': 'Stedin',
    'Groningen': 'Enexis',
    'Friesland': 'Enexis',
    'Drenthe': 'Enexis',
    'Overijssel': 'Enexis',
    'Flevoland': 'Liander',
    'Gelderland': 'Liander',
    'Noord-Brabant': 'Enexis',
    'Limburg': 'Enexis',
  };
  return map[provincie] || 'Uw regionale netbeheerder';
}

// ─── Systeemprompt (gefragmenteerd) ───────────────────────────────────────────
const SYSTEM_PROMPT_BASE = `### PROJECTINSTRUCTIE: NetCongestie Navigator Analyse

DOEL: Genereer een specifiek onderdeel van het "Netcongestie Actieplan" voor een ondernemer.

STRIKTE RICHTLIJNEN:
1. TAAL: Nederlands. Gebruik NOOIT het woord "AI", "taalmodel" of "kunstmatige intelligentie". Presenteer de data als een "Geavanceerde Analyse".
2. INTERPUNCTIE: Gebruik geen em-dashes (,). Gebruik in plaats daarvan komma's (,).
3. FORMATTERING: Gebruik Markdown (## voor koppen). Gebruik GEEN emoji's. Gebruik voor de legenda in de PDF een strakke lijst zonder verspringende grijze teksten.
4. DONATIE-MODEL: Verwijs aan het einde van de rapportage naar de mogelijkheid om het platform onafhankelijk te houden via een vrijwillige bijdrage op bunq.me/iben of door een kop koffie te gunnen.
5. KENNIS: Wet- en regelgeving (Energiewet 2024, ACM-besluiten, RVO-subsidies Flex-e, Netcongestieloket), regionale netbeheerders (Liander, Enexis, Stedin, Westland Infra, Coteq), technische oplossingen (peak shaving, load shifting, batterijopslag, energiehubs, groepscontracten), subsidies (Flex-e 6 mei tot 15 oktober 2026, SDE++, ISDE, SCE).
6. LENGTE: Maximaal 450 woorden per call om binnen de 26-seconden timeout te blijven.`;

// Per-sectie opdrachten voor de gefragmenteerde aanroep
const SECTION_PROMPTS = {
  preview: `CALL 1 (PREVIEW): Genereer ALLEEN de volgende twee secties:

## SAMENVATTING VAN UW SITUATIE
Max 2 zinnen, direct en concreet over de huidige netcongestie-situatie van dit bedrijf.

## UW TOP 3 DIRECTE ACTIES
3 genummerde acties. Per actie: naam, Waarom, Hoe te starten, elk max 2 zinnen.

Sluit af met de volgende regels (onveranderd):
, Maak het platform onafhankelijk via een vrijwillige bijdrage op bunq.me/iben.`,

  technisch: `CALL 2 (TECHNISCH): Genereer ALLEEN de volgende drie secties:

## SECTOR-SPECIFIEKE OPTIMALISATIE
Max 3 bullets, toegespitst op de sector van de ondernemer.

## TECHNISCHE AANBEVELINGEN OP MAAT
Max 3 bullets van elk 1-2 zinnen (peak shaving, load shifting, batterijopslag, energiehub, groepscontract, etc.).

## IMPACT VAN INACTIVITEIT
Max 3 zinnen: wat gebeurt er als de ondernemer NIETS doet (kosten, wachtlijst, productiviteit).`,

  financieel: `CALL 3 (FINANCIEEL): Genereer ALLEEN de volgende drie secties:

## ROI BEREKENING
Geef een concrete rekensom: investering, jaarlijkse besparing, terugverdientijd. Formuleer als: ROI = (jaarlijkse besparing / investering) x 100%.

## RELEVANTE SUBSIDIES EN ROADMAP SUBSIDIE-AANVRAAG
Markdown tabel: Naam | Bedrag | Deadline | Link, max 4 rijen. Daaronder een stapsgewijze roadmap voor de aanvraag (max 4 stappen).

## MARKTONTWIKKELINGEN EN SALDERING 2026
Max 3 zinnen over relevante marktveranderingen (afbouw salderingsregeling, dynamische tarieven, capaciteitstarieven).`,

  strategisch: `CALL 4 (STRATEGISCH): Genereer ALLEEN de volgende drie secties:

## CONCEPTBRIEF VOOR DE NETBEHEERDER
Schrijf een kant-en-klare, beleefde conceptbrief (max 150 woorden) voor de lokale netbeheerder met een concrete vraag (bv. transportverzoek, flex-contract, aansluitingsupgrade).

## STRATEGISCH ENERGIECONTRACT ADVIES
Max 3 bullets over type contract (vast, variabel, dynamisch, PPA) passend bij het verbruikspatroon en budget.

## LANGETERMIJN ROUTEKAART
VERPLICHT in dit exacte formaat, altijd alle 4 fasen invullen:
Nu: [concrete eerste stap, max 12 woorden]
3 maanden: [concrete stap, max 12 woorden]
1 jaar: [concrete stap, max 12 woorden]
3 jaar: [einddoel, max 12 woorden]

## DISCLAIMER
2 zinnen over informatieve aard, geen bindend advies.`,
};

// Legacy, houdt compatibiliteit met bestaande calls zonder section parameter (valt terug op preview)
const SYSTEM_PROMPT = `${SYSTEM_PROMPT_BASE}

${SECTION_PROMPTS.preview}`;

// ─── Gebruikersprompt ─────────────────────────────────────────────────────────
function buildUserPrompt(wizardData) {
  const netbeheerder = getNetbeheerder(wizardData.provincie);
  const problemen = wizardData.problemen && wizardData.problemen.length > 0
    ? wizardData.problemen.join(', ')
    : 'Niet opgegeven';
  const installaties = wizardData.installaties && wizardData.installaties.length > 0
    ? wizardData.installaties.join(', ')
    : 'Geen huidige installaties';

  return `CONTEXT:
Naam: ${wizardData.naam || 'Ondernemer'}
Bedrijfsnaam: ${wizardData.bedrijfsnaam || 'Niet opgegeven'}
Bedrijfstype/Sector: ${wizardData.bedrijfstype || 'Niet opgegeven'}
Provincie: ${wizardData.provincie || 'Niet opgegeven'}
Netbeheerder: ${netbeheerder}
Type aansluiting: ${wizardData.aansluiting || 'Niet opgegeven'}
Problemen: ${problemen}
Huidige installaties: ${installaties}
Verbruikspatroon: ${wizardData.verbruikspatroon || 'Niet opgegeven'}
Urgentie: ${wizardData.urgentie || 'Niet opgegeven'}
Budget: ${wizardData.budget || 'Niet opgegeven'}`.trim();
}

// Bouwt de systeemprompt op basis van de gevraagde sectie (preview/technisch/financieel/strategisch)
function buildSystemPrompt(section) {
  const key = SECTION_PROMPTS[section] ? section : 'preview';
  return `${SYSTEM_PROMPT_BASE}

${SECTION_PROMPTS[key]}`;
}

// ─── Rate limiting ────────────────────────────────────────────────────────────
const rateLimitMap = new Map();
const RATE_LIMIT = 10;
const RATE_WINDOW = 60 * 60 * 1000;

function checkRateLimit(ip) {
  const now = Date.now();
  if (!rateLimitMap.has(ip)) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return true;
  }
  const entry = rateLimitMap.get(ip);
  if (now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

// ─── Validatie ────────────────────────────────────────────────────────────────
function validateWizardData(data) {
  const required = ['bedrijfstype', 'provincie', 'aansluiting', 'naam', 'email'];
  return required.filter((f) => !data[f]);
}

// ─── Handler ──────────────────────────────────────────────────────────────────
export const handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const ip = event.headers['x-forwarded-for'] || event.headers['client-ip'] || 'unknown';
  if (!checkRateLimit(ip)) {
    return {
      statusCode: 429,
      headers,
      body: JSON.stringify({ error: 'Te veel verzoeken. Probeer het over een uur opnieuw.' }),
    };
  }

  let wizardData;
  try {
    wizardData = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Ongeldige JSON' }) };
  }

  const missing = validateWizardData(wizardData);
  if (missing.length > 0) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: `Verplichte velden ontbreken: ${missing.join(', ')}` }),
    };
  }

  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error('OPENROUTER_API_KEY is niet geconfigureerd in de environment variables');
    }

    const model = process.env.OPENROUTER_MODEL || DEFAULT_MODEL;
    const section = wizardData.section || 'preview';
    const userPrompt = buildUserPrompt(wizardData);
    const systemPrompt = buildSystemPrompt(section);

    console.log(`[generate-advice] Model: ${model}, Sectie: ${section}, Gebruiker: ${wizardData.naam}`);

    const response = await fetch(OPENROUTER_BASE_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://netcongestie-navigator.netlify.app',
        'X-Title': 'NetCongestie Navigator',
      },
      body: JSON.stringify({
        model,
        max_tokens: 1200,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      throw new Error(`OpenRouter HTTP ${response.status}: ${errBody}`);
    }

    const data = await response.json();
    const report = data.choices?.[0]?.message?.content || '';

    if (!report) {
      throw new Error(`Leeg antwoord van OpenRouter. Response: ${JSON.stringify(data)}`);
    }

    const reportId = `report_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    console.log(`[generate-advice] Rapport gegenereerd: ${reportId}`);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        report,
        reportId,
        section,
        generatedAt: new Date().toISOString(),
        model,
      }),
    };
  } catch (err) {
    console.error('[generate-advice] Fout:', err.message);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'Fout bij het genereren van het rapport. Probeer het opnieuw.',
        details: err.message, // tijdelijk altijd zichtbaar voor debugging
      }),
    };
  }
};
