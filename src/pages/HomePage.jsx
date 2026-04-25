import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BUNQ_QR_GROOT } from '../utils/bunqQr';
import GeoContent from '../components/GeoContent.jsx';
import LaatstBijgewerkt from '../components/LaatstBijgewerkt.jsx';

// ─── SVG Iconen ───────────────────────────────────────────────────────────────
const BoltIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const CheckIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
  </svg>
);

const ChevronDownIcon = ({ open }) => (
  <svg className={`w-5 h-5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

// ─── FAQ Data ─────────────────────────────────────────────────────────────────
const FAQ_ITEMS = [
  {
    question: 'Wat is netcongestie?',
    answer: 'Netcongestie ontstaat wanneer het elektriciteitsnet in uw regio te vol is: er worden meer stroomvraag én -aanbod aan het net gekoppeld dan het aankan. Dit betekent dat bedrijven soms maanden of zelfs jaren op de wachtlijst staan voor een nieuwe of zwaardere aansluiting, of dat zij hun opgewekte stroom niet volledig kunnen terugleveren.',
  },
  {
    question: 'Voor wie is NetCongestie Navigator?',
    answer: 'Voor elke Nederlandse ondernemer die te maken heeft met netcongestie: van de bakker op de hoek die zonnepanelen wil installeren, tot de industriële producent die zijn productiecapaciteit wil uitbreiden. De tool is speciaal ontwikkeld voor het MKB, zonder ingewikkeld jargon, met concrete actiepunten.',
  },
  {
    question: 'Hoe actueel is het advies?',
    answer: 'Het advies is gebaseerd op actuele Nederlandse wet- en regelgeving, inclusief de Energiewet 2024, recente ACM-besluiten en de meest recente subsidieregelingen van RVO. Onze geavanceerde analyse wordt regelmatig bijgewerkt. Voor tijdskritische beslissingen raden wij aan om ook direct contact op te nemen met uw netbeheerder.',
  },
  {
    question: 'Is mijn data veilig?',
    answer: 'Ja. Uw gegevens worden uitsluitend gebruikt om uw persoonlijke rapport te genereren en worden niet gedeeld met derden. Wij bewaren uw gegevens conform de AVG (GDPR). Na het downloaden van uw rapport worden uw invoergegevens na 30 dagen automatisch verwijderd.',
  },
  {
    question: 'Kan ik het rapport ook door mijn adviseur laten lezen?',
    answer: 'Absoluut. Het PDF-rapport is zo opgesteld dat het ook voor externe adviseurs, accountants of energieconsultants leesbaar en bruikbaar is. U kunt het rapport onbeperkt delen en afdrukken.',
  },
  {
    question: 'Waarom is dit gratis?',
    answer: 'NetCongestie Navigator is een onafhankelijk platform zonder reclame of abonnementen. Het wordt in de lucht gehouden door vrijwillige donaties van ondernemers die het nuttig vonden. Via bunq.me/iben kunt u bijdragen – een kopje koffie is al genoeg.',
  },
];

// ─── Accordion component ──────────────────────────────────────────────────────
function FaqItem({ question, answer }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-card overflow-hidden">
      <button
        className="w-full flex justify-between items-center px-6 py-4 text-left font-heading font-semibold text-primary hover:bg-gray-50 transition-colors duration-150"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span>{question}</span>
        <ChevronDownIcon open={open} />
      </button>
      {open && (
        <div className="px-6 py-4 text-text-muted font-body leading-relaxed border-t border-gray-100 animate-fade-in-up">
          {answer}
        </div>
      )}
    </div>
  );
}

// ─── Stappen component ────────────────────────────────────────────────────────
function HowItWorksStep({ number, emoji, title, description }) {
  return (
    <div className="flex flex-col items-center text-center p-6 card hover:shadow-card-hover transition-shadow duration-200">
      <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-accent font-heading font-bold text-lg mb-4">
        {number}
      </div>
      <div className="text-3xl mb-3">{emoji}</div>
      <h3 className="font-heading font-bold text-primary text-lg mb-2">{title}</h3>
      <p className="text-text-muted font-body text-sm leading-relaxed">{description}</p>
    </div>
  );
}

// ─── USP component ────────────────────────────────────────────────────────────
function UspItem({ text }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
        <CheckIcon className="w-3.5 h-3.5 text-green-600" />
      </div>
      <p className="text-white/90 font-body">{text}</p>
    </div>
  );
}

// ─── Hoofd component ──────────────────────────────────────────────────────────
export default function HomePage() {
  const navigate = useNavigate();
  const [counter, setCounter] = useState(47);

  // Ophogen counter vanuit localStorage
  useEffect(() => {
    const stored = localStorage.getItem('nn_helpedCount');
    const base = stored ? parseInt(stored, 10) : 47;
    setCounter(base);
  }, []);

  const handleStart = () => {
    navigate('/wizard');
  };

  return (
    <div className="min-h-screen bg-background">

      {/* ── Navigatie ── */}
      <nav className="bg-primary/95 backdrop-blur-sm sticky top-0 z-50 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
              <BoltIcon />
            </div>
            <span className="font-heading font-bold text-white text-lg">NetCongestie Navigator</span>
          </div>
          <button
            onClick={handleStart}
            className="btn-primary text-sm px-5 py-2.5"
          >
            Gratis analyse →
          </button>
        </div>
      </nav>

      {/* ── Hero sectie ── */}
      <section className="network-bg relative overflow-hidden py-20 md:py-32">
        {/* Decoratieve elementen */}
        <div className="absolute top-1/4 right-10 w-64 h-64 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 left-10 w-48 h-48 bg-blue-400/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-accent/20 border border-accent/30 text-accent rounded-full px-4 py-1.5 text-sm font-semibold mb-6">
            <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
            Actueel voor 2026, inclusief Flex-e subsidie
          </div>

          <h1 className="font-heading font-extrabold text-white text-4xl md:text-5xl lg:text-6xl leading-tight mb-6">
            Netcongestie?{' '}
            <span className="text-accent">Weet binnen 10 minuten</span>{' '}
            wat u kunt doen.
          </h1>

          <p className="text-white/80 font-body text-lg md:text-xl leading-relaxed mb-10 max-w-2xl mx-auto">
            Persoonlijk actieplan op maat voor uw bedrijf. Volledig gratis, reclamevrij en onafhankelijk.
            Gebaseerd op de nieuwste Nederlandse regelgeving en subsidies.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <button
              onClick={handleStart}
              className="btn-primary text-lg px-8 py-4 w-full sm:w-auto"
            >
              Start gratis analyse →
            </button>
            <p className="text-white/60 text-sm font-body">
              Geen registratie vereist · 5 minuten
            </p>
          </div>

          {/* Trust indicator */}
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-5 py-2.5">
            <div className="flex -space-x-1.5">
              {['🏭','🌱','🏗️','🚚','⚡'].map((emoji, i) => (
                <span key={i} className="text-base">{emoji}</span>
              ))}
            </div>
            <span className="text-white/80 text-sm font-body">
              Al <span className="text-accent font-bold">{counter}</span> ondernemers geholpen
            </span>
          </div>
        </div>
      </section>

      {/* ── Hoe het werkt ── */}
      <section className="py-20 bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="section-title text-3xl md:text-4xl mb-4">Hoe het werkt</h2>
            <p className="text-text-muted font-body text-lg max-w-xl mx-auto">
              In drie stappen van probleem naar oplossing
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <HowItWorksStep
              number="1"
              emoji="🖊️"
              title="Vul 7 korte vragen in"
              description="Vertel ons over uw bedrijf, uw netcongestie-situatie en uw doelen. Duurt maximaal 5 minuten."
            />
            <HowItWorksStep
              number="2"
              emoji="🧮"
              title="Ontvang direct een gratis analyse op maat"
              description="Onze geavanceerde rekenmethode analyseert uw situatie direct en geeft u een helder overzicht van uw mogelijkheden en kansen."
            />
            <HowItWorksStep
              number="3"
              emoji="📄"
              title="Download uw actieplan als PDF"
              description="Het volledige, gepersonaliseerde rapport met subsidies, technisch advies en tijdlijn. Gratis te downloaden."
            />
          </div>

          <div className="text-center mt-10">
            <button onClick={handleStart} className="btn-primary text-base px-8 py-3.5">
              Start nu gratis →
            </button>
          </div>
        </div>
      </section>

      {/* ── Waarom NetCongestie Navigator ── */}
      <section className="py-20 bg-primary">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-heading font-bold text-white text-3xl md:text-4xl mb-6">
                Waarom NetCongestie Navigator?
              </h2>
              <p className="text-white/70 font-body text-lg leading-relaxed mb-8">
                Netcongestie is complex. De wet- en regelgeving verandert snel.
                Wij vertalen dit naar concrete stappen die úw bedrijf kan zetten, vandaag nog.
              </p>
              <div className="space-y-4">
                <UspItem text="Gebaseerd op actuele Nederlandse wet- en regelgeving (Energiewet 2024)" />
                <UspItem text="Subsidies en regelingen automatisch toegepast op uw situatie" />
                <UspItem text="Concreet, geen vage adviezen, maar directe actiepunten met deadlines" />
                <UspItem text="Gemaakt door mensen met ervaring bij Nederlandse netbeheerders" />
                <UspItem text="Inclusief regionaal advies voor uw provincie en netbeheerder" />
              </div>
            </div>

            <div className="card border border-white/10 bg-white/5 !bg-opacity-5">
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-white/10 rounded-card">
                  <div className="text-2xl">📋</div>
                  <div>
                    <p className="font-heading font-semibold text-white text-sm">Volledige analyse op maat</p>
                    <p className="text-white/60 text-xs font-body">Alle secties direct zichtbaar</p>
                  </div>
                  <span className="ml-auto text-success font-bold text-sm">Gratis</span>
                </div>
                <div className="flex items-center gap-3 p-4 bg-accent/20 rounded-card border border-accent/30">
                  <div className="text-2xl">📄</div>
                  <div>
                    <p className="font-heading font-semibold text-white text-sm">Volledig PDF-rapport</p>
                    <p className="text-white/60 text-xs font-body">A4 printklaar · direct download</p>
                  </div>
                  <span className="ml-auto text-green-400 font-bold text-sm">Gratis</span>
                </div>
                <div className="pt-2 space-y-2">
                  {[
                    'Subsidietabel met deadlines',
                    'Technisch advies op maat',
                    'Routekaart: nu → 3 jaar',
                    'Regionale netbeheerder info',
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-white/70 text-sm font-body">
                      <CheckIcon className="w-4 h-4 text-accent flex-shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
                <button onClick={handleStart} className="btn-primary w-full text-center justify-center">
                  Start gratis analyse →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Social proof strip ── */}
      <section className="py-10 bg-background border-y border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap justify-center gap-8 text-center">
            {[
              { label: 'Actieve subsidies', value: '5+' },
              { label: 'Provincies gedekt', value: '12' },
              { label: 'Netbeheerders', value: '6' },
              { label: 'Minuten analyse', value: '<10' },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col items-center">
                <span className="font-heading font-extrabold text-primary text-3xl">{value}</span>
                <span className="text-text-muted font-body text-sm">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="py-20 bg-background">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="section-title text-3xl md:text-4xl mb-4">Veelgestelde vragen</h2>
          </div>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item) => (
              <FaqItem key={item.question} {...item} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Donatie sectie ── */}
      <section className="py-16 bg-primary">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="text-4xl mb-4">☕</div>
          <h2 className="font-heading font-bold text-white text-2xl md:text-3xl mb-3">
            Gratis, reclamevrij en onafhankelijk
          </h2>
          <p className="text-white/70 font-body text-base mb-8 max-w-xl mx-auto leading-relaxed">
            Dit platform wordt draaiende gehouden door vrijwillige donaties.
            Vond u het nuttig? Gun de maker een kop koffie via bunq.me/iben.
          </p>
          <div className="flex flex-col items-center gap-4">
            <img
              src={BUNQ_QR_GROOT}
              alt="Doneer via bunq.me/iben"
              className="w-40 h-40 rounded-2xl border-4 border-white/20 shadow-lg"
            />
            <a
              href="https://bunq.me/iben"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent font-heading font-bold text-lg hover:underline"
            >
              bunq.me/iben
            </a>
            <p className="text-white/50 text-sm font-body">
              Scan de QR-code of klik de link – elk bedrag welkom
            </p>
            <a
              href="https://bunq.me/iben"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-accent hover:bg-accent-hover text-white font-heading font-bold px-8 py-3 rounded-card transition-colors duration-200"
            >
              ☕ Doneer via bunq.me/iben
            </a>
          </div>
        </div>
      </section>

      {/* ── CTA banner ── */}
      <section className="py-16 bg-accent">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="font-heading font-bold text-white text-3xl md:text-4xl mb-4">
            Klaar om actie te ondernemen?
          </h2>
          <p className="text-white/90 font-body text-lg mb-8">
            Start nu uw gratis analyse, in 5 minuten weet u meer over uw opties.
          </p>
          <button
            onClick={handleStart}
            className="bg-white text-accent font-heading font-bold px-8 py-4 rounded-card hover:bg-white/90 transition-colors duration-200 text-lg"
          >
            Start gratis analyse →
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-primary py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-accent rounded-md flex items-center justify-center">
                <BoltIcon />
              </div>
              <span className="font-heading font-bold text-white">NetCongestie Navigator</span>
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-white/60 text-sm font-body">
              <a href="/privacy" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="/voorwaarden" className="hover:text-white transition-colors">Algemene Voorwaarden</a>
              <a href="mailto:info@netcongestienavigator.nl" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-2 text-white/40 text-xs font-body">
            <p>© 2026 NetCongestie Navigator · KVK: 12345678</p>
            <p>Advies is informatief van aard en geen vervanging voor professioneel juridisch of technisch advies.</p>
          </div>
        </div>          <LaatstBijgewerkt />

      </footer>
    </div>
  );
}
