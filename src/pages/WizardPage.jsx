import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWizard } from '../hooks/useWizard';
import ProgressBar from '../components/ProgressBar';
import SectionProgress from '../components/SectionProgress';
import WizardStep, { RadioCard, CheckCard, UrgencyCard } from '../components/WizardStep';

// ─── Data ─────────────────────────────────────────────────────────────────────
const BEDRIJFSTYPES = [
  { value: 'Productie / industrie', emoji: '🏭', label: 'Productie / industrie' },
  { value: 'Bouw / installatie', emoji: '🏗️', label: 'Bouw / installatie' },
  { value: 'Logistiek / transport', emoji: '🚚', label: 'Logistiek / transport' },
  { value: 'Detailhandel / horeca', emoji: '🏪', label: 'Detailhandel / horeca' },
  { value: 'Agrarisch / glastuinbouw', emoji: '🌱', label: 'Agrarisch / glastuinbouw' },
  { value: 'Energieopwekking (zon/wind)', emoji: '⚡', label: 'Energieopwekking (zon/wind)' },
  { value: 'Kantoor / dienstverlening', emoji: '🏢', label: 'Kantoor / dienstverlening' },
  { value: 'Anders', emoji: '🔧', label: 'Anders' },
];

const PROBLEMEN = [
  'Ik sta op de wachtlijst voor een nieuwe/zwaardere aansluiting',
  'Ik kan mijn zonnepanelen / windmolen niet volledig terugleveren',
  'Ik wil uitbreiden maar krijg geen grotere aansluiting',
  'Ik heb last van stroomonderbrekingen tijdens piekmomenten',
  'Ik zoek manieren om kosten te besparen via flexibel verbruik',
  'Ik wil weten of ik recht heb op subsidie',
];

const AANSLUITINGEN = [
  { value: 'Kleinverbruiker (< 3x80A)', emoji: '🔌', label: 'Kleinverbruiker', description: 'Minder dan 3×80A' },
  { value: 'Grootverbruiker (≥ 3x80A / > 55 kW)', emoji: '⚡', label: 'Grootverbruiker', description: '3×80A of meer / meer dan 55 kW' },
  { value: 'Weet ik niet', emoji: '❓', label: 'Weet ik niet', description: 'Ik ben niet zeker van mijn aansluittype' },
];

const PROVINCIES = [
  'Drenthe', 'Flevoland', 'Friesland', 'Gelderland', 'Groningen',
  'Limburg', 'Noord-Brabant', 'Noord-Holland', 'Overijssel',
  'Utrecht', 'Zeeland', 'Zuid-Holland',
];

const INSTALLATIES = [
  { value: 'Zonnepanelen', emoji: '☀️' },
  { value: 'Batterijopslag', emoji: '🔋' },
  { value: 'Laadpalen voor elektrische voertuigen', emoji: '🚗' },
  { value: 'Warmtepomp', emoji: '♨️' },
  { value: 'WKK-installatie', emoji: '⚙️' },
  { value: 'Niets van het bovenstaande', emoji: '❌' },
];

const VERBRUIKSPATRONEN = [
  { value: 'Voornamelijk overdag (08:00–16:00)', emoji: '☀️', label: 'Voornamelijk overdag', description: '08:00 – 16:00' },
  { value: 'Voornamelijk avond/nacht (16:00–08:00)', emoji: '🌙', label: 'Voornamelijk avond/nacht', description: '16:00 – 08:00' },
  { value: 'Verspreid over de dag', emoji: '🔄', label: 'Verspreid over de dag', description: 'Gelijkmatig verdeeld' },
  { value: 'Wisselend per seizoen', emoji: '📅', label: 'Wisselend per seizoen', description: 'Grote seizoensvariatie' },
];

const URGENTIENIVEAUS = [
  {
    value: 'Kritiek, ik kan niet verder zonder oplossing',
    icon: '🔴',
    label: 'Kritiek',
    description: 'Ik kan niet verder zonder oplossing',
    colorClass: 'border-red-400 bg-red-50',
  },
  {
    value: 'Hoog, ik heb dit jaar actie nodig',
    icon: '🟠',
    label: 'Hoog',
    description: 'Ik heb dit jaar actie nodig',
    colorClass: 'border-orange-400 bg-orange-50',
  },
  {
    value: 'Gemiddeld, ik zoek een langetermijnplan',
    icon: '🟡',
    label: 'Gemiddeld',
    description: 'Ik zoek een langetermijnplan',
    colorClass: 'border-yellow-400 bg-yellow-50',
  },
  {
    value: 'Laag, ik ben aan het oriënteren',
    icon: '🟢',
    label: 'Laag',
    description: 'Ik ben aan het oriënteren',
    colorClass: 'border-green-400 bg-green-50',
  },
];

const BUDGETTEN = [
  { value: 'Geen budget beschikbaar', emoji: '🚫', label: 'Geen budget beschikbaar' },
  { value: 'Tot €10.000', emoji: '💶', label: 'Tot €10.000' },
  { value: '€10.000 – €50.000', emoji: '💶', label: '€10.000 – €50.000' },
  { value: '€50.000 – €250.000', emoji: '💰', label: '€50.000 – €250.000' },
  { value: 'Meer dan €250.000', emoji: '🏦', label: 'Meer dan €250.000' },
];

// ─── Analyse Loading Overlay ──────────────────────────────────────────────────
// Toont per-sectie voortgang tijdens de 4 opeenvolgende OpenRouter calls.
function AnalyseLoadingOverlay({ isVisible, sectionStatus }) {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(11,36,71,0.82)' }}>
      <div className="bg-white rounded-card shadow-2xl max-w-lg w-full p-8">
        {/* Animatie icoon */}
        <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-5">
          <svg className="w-8 h-8 text-accent animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        </div>

        <h3 className="font-heading font-bold text-primary text-xl mb-2 text-center">
          Analyse wordt gegenereerd
        </h3>
        <p className="text-text-muted font-body text-sm mb-6 leading-relaxed text-center">
          Uw persoonlijke analyse wordt in vier stappen opgebouwd.<br/>
          <strong className="text-text">Dit duurt doorgaans 1 tot 2 minuten.</strong><br/>
          Verlaat deze pagina niet.
        </p>

        {/* Per-sectie progress */}
        <SectionProgress sectionStatus={sectionStatus} />
      </div>
    </div>
  );
}

// ─── Navigatie knoppen ────────────────────────────────────────────────────────
function NavButtons({ onBack, onNext, nextLabel = 'Volgende →', nextDisabled = false, isLoading = false }) {
  return (
    <div className="flex gap-3 mt-8">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="btn-secondary flex-1 sm:flex-none sm:px-6"
        >
          ← Terug
        </button>
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled || isLoading}
        className={`btn-primary flex-1 sm:flex-none sm:px-8 flex items-center justify-center gap-2
          ${(nextDisabled || isLoading) ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        {isLoading ? (
          <>
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Analyse bezig...
          </>
        ) : nextLabel}
      </button>
    </div>
  );
}

// ─── Stap 0: Welkom ───────────────────────────────────────────────────────────
function StepWelkom({ onNext }) {
  return (
    <WizardStep>
      <div className="text-center py-8">
        <div className="w-20 h-20 bg-primary rounded-2xl flex items-center justify-center text-4xl mx-auto mb-6">
          ⚡
        </div>
        <h2 className="font-heading font-extrabold text-primary text-3xl md:text-4xl mb-4">
          Welkom bij NetCongestie Navigator
        </h2>
        <p className="text-text-muted font-body text-lg leading-relaxed max-w-md mx-auto mb-8">
          In 7 korte vragen brengen we uw situatie in kaart en geven we u een gratis eerste analyse
          met de meest urgente stappen voor uw bedrijf.
        </p>
        <div className="flex flex-wrap justify-center gap-4 text-sm text-text-muted font-body mb-10">
          <span className="flex items-center gap-1.5">
            <span className="text-green-500">✓</span> 5 minuten
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-green-500">✓</span> Gratis analyse
          </span>
          <span className="flex items-center gap-1.5">
            <span className="text-green-500">✓</span> Geen registratie
          </span>
        </div>
        <button onClick={onNext} className="btn-primary text-lg px-10 py-4">
          Start mijn gratis analyse →
        </button>
      </div>
    </WizardStep>
  );
}

// ─── Stap 1: Bedrijfstype ─────────────────────────────────────────────────────
function StepBedrijfstype({ data, setField, onNext, onBack }) {
  return (
    <WizardStep
      title="Wat voor bedrijf heeft u?"
      subtitle="Kies het type dat het beste bij uw onderneming past."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {BEDRIJFSTYPES.map((type) => (
          <RadioCard
            key={type.value}
            value={type.value}
            selected={data.bedrijfstype === type.value}
            onChange={(v) => setField('bedrijfstype', v)}
            emoji={type.emoji}
            label={type.label}
          />
        ))}
      </div>
      <NavButtons
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!data.bedrijfstype}
      />
    </WizardStep>
  );
}

// ─── Stap 2: Problemen ────────────────────────────────────────────────────────
function StepProblemen({ data, toggleArrayItem, onNext, onBack }) {
  return (
    <WizardStep
      title="Wat is uw situatie?"
      subtitle="Selecteer alles wat op u van toepassing is. U kunt meerdere opties kiezen."
    >
      <div className="space-y-2.5">
        {PROBLEMEN.map((probleem) => (
          <CheckCard
            key={probleem}
            value={probleem}
            checked={(data.problemen || []).includes(probleem)}
            onChange={(v) => toggleArrayItem('problemen', v)}
            label={probleem}
          />
        ))}
      </div>
      <NavButtons
        onBack={onBack}
        onNext={onNext}
        nextDisabled={(data.problemen || []).length === 0}
      />
    </WizardStep>
  );
}

// ─── Stap 3: Aansluiting & regio ─────────────────────────────────────────────
function StepAansluiting({ data, setField, onNext, onBack }) {
  return (
    <WizardStep
      title="Uw aansluiting & locatie"
      subtitle="Dit bepaalt welke oplossingen en welke netbeheerder voor u relevant zijn."
    >
      <div className="mb-6">
        <h3 className="font-heading font-semibold text-primary text-base mb-3">
          Wat is uw type aansluiting?
        </h3>
        <div className="space-y-2.5">
          {AANSLUITINGEN.map((type) => (
            <RadioCard
              key={type.value}
              value={type.value}
              selected={data.aansluiting === type.value}
              onChange={(v) => setField('aansluiting', v)}
              emoji={type.emoji}
              label={type.label}
              description={type.description}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-heading font-semibold text-primary text-base mb-3">
          In welke provincie zit uw bedrijf?
        </h3>
        <select
          value={data.provincie || ''}
          onChange={(e) => setField('provincie', e.target.value)}
          className="input-field"
        >
          <option value="">Selecteer uw provincie...</option>
          {PROVINCIES.map((prov) => (
            <option key={prov} value={prov}>{prov}</option>
          ))}
        </select>
      </div>

      <NavButtons
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!data.aansluiting || !data.provincie}
      />
    </WizardStep>
  );
}

// ─── Stap 4: Energieprofiel ───────────────────────────────────────────────────
function StepEnergieprofiel({ data, setField, toggleArrayItem, onNext, onBack }) {
  return (
    <WizardStep
      title="Uw energieprofiel"
      subtitle="Vertel ons wat u al heeft en wanneer u de meeste stroom verbruikt."
    >
      <div className="mb-6">
        <h3 className="font-heading font-semibold text-primary text-base mb-3">
          Wat heeft u al? <span className="text-text-muted font-normal text-sm">(meerdere mogelijk)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {INSTALLATIES.map((item) => (
            <CheckCard
              key={item.value}
              value={item.value}
              checked={(data.installaties || []).includes(item.value)}
              onChange={(v) => toggleArrayItem('installaties', v)}
              emoji={item.emoji}
              label={item.value}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-heading font-semibold text-primary text-base mb-3">
          Wanneer verbruikt u de meeste stroom?
        </h3>
        <div className="space-y-2.5">
          {VERBRUIKSPATRONEN.map((patroon) => (
            <RadioCard
              key={patroon.value}
              value={patroon.value}
              selected={data.verbruikspatroon === patroon.value}
              onChange={(v) => setField('verbruikspatroon', v)}
              emoji={patroon.emoji}
              label={patroon.label}
              description={patroon.description}
            />
          ))}
        </div>
      </div>

      <NavButtons
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!data.verbruikspatroon || (data.installaties || []).length === 0}
      />
    </WizardStep>
  );
}

// ─── Stap 5: Urgentie & budget ────────────────────────────────────────────────
function StepUrgentie({ data, setField, onNext, onBack }) {
  return (
    <WizardStep
      title="Urgentie & budget"
      subtitle="Dit helpt ons de juiste prioriteiten te stellen in uw actieplan."
    >
      <div className="mb-6">
        <h3 className="font-heading font-semibold text-primary text-base mb-3">
          Hoe urgent is uw situatie?
        </h3>
        <div className="space-y-2.5">
          {URGENTIENIVEAUS.map((niveau) => (
            <UrgencyCard
              key={niveau.value}
              {...niveau}
              selected={data.urgentie === niveau.value}
              onChange={(v) => setField('urgentie', v)}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-heading font-semibold text-primary text-base mb-3">
          Wat is uw indicatieve investeringsbudget?
        </h3>
        <div className="space-y-2.5">
          {BUDGETTEN.map((budget) => (
            <RadioCard
              key={budget.value}
              value={budget.value}
              selected={data.budget === budget.value}
              onChange={(v) => setField('budget', v)}
              emoji={budget.emoji}
              label={budget.label}
            />
          ))}
        </div>
      </div>

      <NavButtons
        onBack={onBack}
        onNext={onNext}
        nextDisabled={!data.urgentie || !data.budget}
      />
    </WizardStep>
  );
}

// ─── Stap 6: Contactgegevens ──────────────────────────────────────────────────
function StepContact({ data, setField, onNext, onBack, isLoading, error }) {
  const [touched, setTouched] = useState({});

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const errors = {
    naam: touched.naam && !data.naam ? 'Naam is verplicht' : '',
    email: touched.email && !isValidEmail(data.email) ? 'Voer een geldig e-mailadres in' : '',
  };

  const isValid = data.naam && isValidEmail(data.email);

  return (
    <WizardStep
      title="Bijna klaar!"
      subtitle="Vul uw gegevens in en ontvang direct uw gratis analyse."
    >
      <div className="space-y-4">
        <div>
          <label className="block font-body font-medium text-text text-sm mb-1.5">
            Naam <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            value={data.naam || ''}
            onChange={(e) => setField('naam', e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, naam: true }))}
            className={`input-field ${errors.naam ? 'border-danger focus:ring-danger focus:border-danger' : ''}`}
            placeholder="Voor- en achternaam"
            autoComplete="name"
          />
          {errors.naam && <p className="text-danger text-xs mt-1">{errors.naam}</p>}
        </div>

        <div>
          <label className="block font-body font-medium text-text text-sm mb-1.5">
            E-mailadres <span className="text-danger">*</span>
          </label>
          <input
            type="email"
            value={data.email || ''}
            onChange={(e) => setField('email', e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            className={`input-field ${errors.email ? 'border-danger focus:ring-danger focus:border-danger' : ''}`}
            placeholder="uw@bedrijf.nl"
            autoComplete="email"
          />
          {errors.email && <p className="text-danger text-xs mt-1">{errors.email}</p>}
          <p className="text-text-muted text-xs mt-1 font-body">
            Uw rapport wordt ook naar dit adres gestuurd na aankoop.
          </p>
        </div>

        <div>
          <label className="block font-body font-medium text-text text-sm mb-1.5">
            Bedrijfsnaam <span className="text-text-muted font-normal">(optioneel)</span>
          </label>
          <input
            type="text"
            value={data.bedrijfsnaam || ''}
            onChange={(e) => setField('bedrijfsnaam', e.target.value)}
            className="input-field"
            placeholder="Uw bedrijfsnaam"
            autoComplete="organization"
          />
        </div>

        <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-card">
          <button
            type="button"
            onClick={() => setField('nieuwsbrief', !data.nieuwsbrief)}
            className={`
              w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center mt-0.5
              ${data.nieuwsbrief ? 'border-accent bg-accent' : 'border-gray-300 bg-white'}
            `}
          >
            {data.nieuwsbrief && (
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
          <label
            onClick={() => setField('nieuwsbrief', !data.nieuwsbrief)}
            className="text-sm text-text-muted font-body cursor-pointer leading-snug"
          >
            Ja, stuur mij ook tips over netcongestie en subsidies (max. 1× per maand)
          </label>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-card text-red-700 text-sm font-body">
          <strong>Fout:</strong> {error}
        </div>
      )}

      <NavButtons
        onBack={onBack}
        onNext={onNext}
        nextLabel="Genereer mijn analyse →"
        nextDisabled={!isValid}
        isLoading={isLoading}
      />

      <p className="text-center text-text-muted text-xs font-body mt-3">
        Door verder te gaan gaat u akkoord met onze{' '}
        <a href="/voorwaarden" className="underline hover:text-primary">Algemene Voorwaarden</a>{' '}
        en <a href="/privacy" className="underline hover:text-primary">Privacy Policy</a>.
      </p>
    </WizardStep>
  );
}

// ─── Hoofd WizardPage ─────────────────────────────────────────────────────────
export default function WizardPage() {
  const navigate = useNavigate();
  const {
    currentStep,
    totalSteps,
    data,
    setField,
    toggleArrayItem,
    nextStep,
    prevStep,
    isSubmitting,
    sectionStatus,
    error,
    submitWizard,
  } = useWizard();

  const handleSubmit = async () => {
    try {
      await submitWizard();
      navigate('/preview');
    } catch {
      // Error wordt in state gezet via reducer
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Loading overlay */}
      <AnalyseLoadingOverlay isVisible={isSubmitting} sectionStatus={sectionStatus} />

      {/* Header */}
      <header className="bg-primary border-b border-white/10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 bg-accent rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <span className="font-heading font-bold text-white text-sm">NetCongestie Navigator</span>
          </a>
          <span className="text-white/50 text-xs font-body">Gratis analyse</span>
        </div>
      </header>

      {/* Progress */}
      {currentStep > 0 && (
        <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 py-3">
            <ProgressBar currentStep={currentStep - 1} totalSteps={totalSteps - 1} />
          </div>
        </div>
      )}

      {/* Wizard content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 md:py-12">
        <div className="card shadow-card">
          {currentStep === 0 && (
            <StepWelkom onNext={nextStep} />
          )}
          {currentStep === 1 && (
            <StepBedrijfstype
              data={data}
              setField={setField}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}
          {currentStep === 2 && (
            <StepProblemen
              data={data}
              toggleArrayItem={toggleArrayItem}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}
          {currentStep === 3 && (
            <StepAansluiting
              data={data}
              setField={setField}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}
          {currentStep === 4 && (
            <StepEnergieprofiel
              data={data}
              setField={setField}
              toggleArrayItem={toggleArrayItem}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}
          {currentStep === 5 && (
            <StepUrgentie
              data={data}
              setField={setField}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}
          {currentStep === 6 && (
            <StepContact
              data={data}
              setField={setField}
              onNext={handleSubmit}
              onBack={prevStep}
              isLoading={isSubmitting}
              error={error}
            />
          )}
        </div>
      </main>
    </div>
  );
}
