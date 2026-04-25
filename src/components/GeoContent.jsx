/**
 * GeoContent.jsx
 * GEO content-blok: Uitleg + FAQ + Bronnen
 * Gebruik: <GeoContent /> onderaan hoofdpagina
 */

import { useState } from 'react';

const KLEUR_PRIMAIR = '#0B2447';
const KLEUR_ACCENT  = '#F4840A';

const FAQ_ITEMS = [
  {
    vraag: 'Wat is netcongestie en waarom speelt het in 2026?',
    antwoord: 'Netcongestie ontstaat wanneer meer bedrijven en huishoudens stroom willen invoeden of afnemen dan het elektriciteitsnet aankan. Door de groei van zonnepanelen, warmtepompen en laadpalen is de stroomnet capaciteit in Nederland in 2026 op veel plekken volledig bezet.',
  },
  {
    vraag: 'Welke provincies hebben de meeste netcongestie in 2026?',
    antwoord: 'Noord-Holland, Zuid-Holland, Noord-Brabant en Gelderland zijn het zwaarst getroffen. Ook in Overijssel en Limburg is de beschikbare transportcapaciteit zeer beperkt. Gebruik de interactieve kaart hierboven voor de situatie per gemeente.',
  },
  {
    vraag: 'Kan mijn MKB-bedrijf nog een nieuwe aansluiting krijgen?',
    antwoord: 'Ja — maar het hangt af van locatie en gevraagd vermogen. Opties: congestie-contract (flexibel gebruik), batterijopslag combineren met aansluiting, of slimme aansluiting met automatische vermogensbeperking. Onze AI-tool analyseert uw situatie gratis.',
  },
  {
    vraag: 'Wat is het verschil tussen netcongestie en transportschaarste?',
    antwoord: 'Transportschaarste is de formele term van netbeheerders en ACM. Netcongestie is de gangbare publieke term. Beide beschrijven hetzelfde: het net heeft onvoldoende ruimte voor nieuw vermogen.',
  },
  {
    vraag: 'Hoe vaak wordt de netcongestie kaart bijgewerkt?',
    antwoord: 'De data is gebaseerd op openbare capaciteitskaarten van TenneT, Liander, Stedin en Enexis. Deze worden doorgaans elk kwartaal gepubliceerd.',
  },
];

const BRONNEN = [
  { naam: 'TenneT — Transportschaarste kaart', url: 'https://www.tennet.eu/nl/stroommarkt/transportschaarste', beschrijving: 'Hoogspanningsnet (110 kV).' },
  { naam: 'Netbeheer Nederland — Capaciteitsoverzicht', url: 'https://www.netbeheernederland.nl/netcongestie', beschrijving: 'Overzicht alle regionale netbeheerders.' },
  { naam: 'ACM — Regels bij transportschaarste', url: 'https://www.acm.nl/nl/onderwerpen/energie/elektriciteit/transportschaarste', beschrijving: 'Wettelijk kader en consumentenrechten.' },
  { naam: 'Liander — Capaciteitskaart', url: 'https://www.liander.nl/transportschaarste', beschrijving: 'Noord-Holland, Friesland, Gelderland.' },
  { naam: 'Stedin — Netcongestie', url: 'https://www.stedin.net/zakelijk/transportschaarste', beschrijving: 'Zuid-Holland, Zeeland, Utrecht.' },
  { naam: 'Enexis — Transportschaarste', url: 'https://www.enexis.nl/zakelijk/transportschaarste', beschrijving: 'Noord-Brabant, Limburg, Overijssel, Groningen, Drenthe.' },
  { naam: 'RVO — Subsidies slimme nettoegang', url: 'https://www.rvo.nl/subsidies-financiering/energie', beschrijving: 'Subsidies voor flexibel vermogen.' },
];

function UitlegSectie() {
  return (
    <section aria-label="Uitleg netcongestie en stroomnet capaciteit 2026" style={{ marginBottom: '3rem' }}>
      <h2 style={{ color: KLEUR_PRIMAIR, fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>
        Netcongestie in Nederland: wat betekent het voor uw bedrijf in 2026?
      </h2>
      <p style={{ lineHeight: 1.75, marginBottom: '1rem' }}>
        De <strong>netcongestie kaart per provincie</strong> laat zien waar het elektriciteitsnet vol zit. In 2026 is <strong>stroomnet capaciteit</strong> een van de grootste knelpunten voor groeiende bedrijven in Nederland. Of u zonnepanelen wilt plaatsen, een laadplein aanleggen of een nieuwe bedrijfslocatie aansluiten: de kans is groot dat u te maken krijgt met <strong>transportschaarste</strong>.
      </p>
      <p style={{ lineHeight: 1.75, marginBottom: '1rem' }}>
        Netbeheerders publiceren elk kwartaal een <strong>capaciteitskaart</strong> waarop per postcodegebied is aangegeven of er ruimte is voor <strong>teruglevering</strong> en <strong>afname</strong>. Met de <strong>NetCongestie Navigator</strong> past u deze data direct toe op uw bedrijfssituatie.
      </p>
      <p style={{ lineHeight: 1.75 }}>
        De tool helpt MKB-ondernemers begrijpen welke opties er zijn bij <strong>netcongestie 2026</strong>: congestie-contract, batterijopslag of slimme sturing van verbruik.
      </p>
    </section>
  );
}

function FaqSectie() {
  const [open, setOpen] = useState(null);
  return (
    <section aria-label="Veelgestelde vragen netcongestie" style={{ marginBottom: '3rem' }}>
      <h2 style={{ color: KLEUR_PRIMAIR, fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>
        Veelgestelde vragen over netcongestie
      </h2>
      <div role="list">
        {FAQ_ITEMS.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={i} role="listitem" style={{ borderBottom: '1px solid #e5e7eb', paddingBlock: '0.875rem' }}>
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', padding: 0, color: KLEUR_PRIMAIR, fontWeight: 600, fontSize: '1rem', lineHeight: 1.5 }}
              >
                <span>{item.vraag}</span>
                <span style={{ flexShrink: 0, color: KLEUR_ACCENT, fontSize: '1.25rem' }}>{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && (
                <p style={{ marginTop: '0.625rem', color: '#374151', lineHeight: 1.7, fontSize: '0.9375rem' }}>
                  {item.antwoord}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function BronnenSectie() {
  return (
    <section aria-label="Betrouwbare bronnen netcongestie" style={{ marginBottom: '3rem' }}>
      <h2 style={{ color: KLEUR_PRIMAIR, fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>
        Betrouwbare bronnen
      </h2>
      <p style={{ color: '#6b7280', marginBottom: '1.25rem', fontSize: '0.9375rem' }}>
        Data gebaseerd op openbare informatie van:
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.875rem' }}>
        {BRONNEN.map((bron, i) => (
          <a key={i} href={bron.url} target="_blank" rel="noopener noreferrer"
            style={{ display: 'block', padding: '1rem', borderRadius: '0.5rem', border: '1px solid #e5e7eb', textDecoration: 'none', color: 'inherit' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = KLEUR_ACCENT)}
            onMouseLeave={e => (e.currentTarget.style.borderColor = '#e5e7eb')}
          >
            <span style={{ display: 'block', fontWeight: 600, color: KLEUR_PRIMAIR, marginBottom: '0.25rem', fontSize: '0.9375rem' }}>{bron.naam}</span>
            <span style={{ color: '#6b7280', fontSize: '0.875rem', lineHeight: 1.5 }}>{bron.beschrijving}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

export default function GeoContent() {
  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '2rem 1.5rem', fontFamily: 'system-ui, sans-serif' }}>
      <UitlegSectie />
      <FaqSectie />
      <BronnenSectie />
    </div>
  );
}
