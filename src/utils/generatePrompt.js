/**
 * Mapping van provincie naar regionale netbeheerder
 */
export function getNetbeheerder(provincie) {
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

/**
 * Systeemprompt voor Claude
 */
export const SYSTEM_PROMPT = `Je bent een expert netcongestie-adviseur in Nederland met diepgaande kennis van:
- Wet- en regelgeving: Energiewet 2024, ACM-besluiten, RVO-subsidies (Flex-e, Netcongestieloket)
- Regionale netbeheerders: Liander, Enexis, Stedin, Westland Infra, Coteq
- Technische oplossingen: peak shaving, load shifting, batterijopslag, energiehubs, groepscontracten
- Subsidies: Flex-e subsidie (open 6 mei – 15 oktober 2026), SDE++, ISDE, SCE
- Wachtlijstbeheer en prioritering (maatschappelijk prioriteringskader ACM)

Genereer een professioneel, praktisch actieplan in het Nederlands voor een MKB-ondernemer.
Het rapport moet bestaan uit de volgende secties, gescheiden door duidelijke kopjes:

1. SAMENVATTING VAN UW SITUATIE (2-3 zinnen)
2. UW TOP 3 DIRECTE ACTIES (genummerde lijst, elk met: actie, waarom, hoe te starten)
3. RELEVANTE SUBSIDIES & REGELINGEN (tabel-formaat: naam | bedrag | deadline | aanvraaglink)
4. TECHNISCHE AANBEVELINGEN OP MAAT (gebaseerd op bedrijfstype en energieprofiel)
5. REGIONALE NETBEHEERDER & CONTACTPUNT (naam, website, telefoonnummer, specifieke tip)
6. LANGETERMIJN ROUTEKAART (tijdlijn: nu → 3 maanden → 1 jaar → 3 jaar)
7. DISCLAIMER (kort, professioneel)

Schrijf in formeel maar toegankelijk Nederlands. Gebruik geen jargon zonder uitleg.
Wees concreet — noem echte bedragen, echte deadlines, echte wetsartikelen waar relevant.
Maximaal 1200 woorden totaal.`;

/**
 * Bouw de gebruikersprompt op vanuit wizard-antwoorden
 */
export function buildUserPrompt(wizardData) {
  const netbeheerder = getNetbeheerder(wizardData.provincie);

  const problemen = wizardData.problemen && wizardData.problemen.length > 0
    ? wizardData.problemen.join(', ')
    : 'Niet opgegeven';

  const installaties = wizardData.installaties && wizardData.installaties.length > 0
    ? wizardData.installaties.join(', ')
    : 'Geen huidige installaties';

  return `Genereer een netcongestie-actieplan voor de volgende ondernemer:

Naam: ${wizardData.naam || 'Ondernemer'}
Bedrijfsnaam: ${wizardData.bedrijfsnaam || 'Niet opgegeven'}
Bedrijfstype: ${wizardData.bedrijfstype || 'Niet opgegeven'}
Provincie: ${wizardData.provincie || 'Niet opgegeven'}
Netbeheerder: ${netbeheerder}
Type aansluiting: ${wizardData.aansluiting || 'Niet opgegeven'}
Problemen: ${problemen}
Huidige installaties: ${installaties}
Verbruikspatroon: ${wizardData.verbruikspatroon || 'Niet opgegeven'}
Urgentie: ${wizardData.urgentie || 'Niet opgegeven'}
Budget: ${wizardData.budget || 'Niet opgegeven'}`.trim();
}
