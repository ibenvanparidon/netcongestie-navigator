import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWizard } from '../hooks/useWizard';
import ReportRenderer from '../components/ReportRenderer';
import DonationButton from '../components/DonationButton';
import { getNetbeheerder } from '../utils/generatePrompt';

// ─── Bedrijfstype-badge ───────────────────────────────────────────────────────
const BEDRIJFSTYPE_EMOJIS = {
  'Productie / industrie': '🏭',
  'Bouw / installatie': '🏗️',
  'Logistiek / transport': '🚚',
  'Detailhandel / horeca': '🏪',
  'Agrarisch / glastuinbouw': '🌱',
  'Energieopwekking (zon/wind)': '⚡',
  'Kantoor / dienstverlening': '🏢',
  'Anders': '🔧',
};

function SamenvatBadge({ label, value }) {
  return (
    <div className="flex flex-col bg-gray-50 rounded-card px-4 py-3">
      <span className="text-text-muted text-xs font-body mb-0.5">{label}</span>
      <span className="font-heading font-semibold text-primary text-sm">{value}</span>
    </div>
  );
}

export default function PreviewPage() {
  const navigate = useNavigate();
  const { data, report, reportId, isComplete } = useWizard();

  // Redirect als geen rapport
  useEffect(() => {
    if (!isComplete || !report) {
      navigate('/wizard');
    }
  }, [isComplete, report, navigate]);

  if (!isComplete || !report) return null;

  const netbeheerder = getNetbeheerder(data.provincie);
  const emoji = BEDRIJFSTYPE_EMOJIS[data.bedrijfstype] || '🏢';

  // Counter ophogen
  const incrementCounter = () => {
    const current = parseInt(localStorage.getItem('nn_helpedCount') || '47', 10);
    localStorage.setItem('nn_helpedCount', String(current + 1));
  };

  // We incrementeren de counter na voltooiing van de wizard
  useEffect(() => {
    incrementCounter();
  }, []); // eslint-disable-line

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-accent rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <span className="font-heading font-bold text-white text-sm">NetCongestie Navigator</span>
          </a>
          <div className="badge-success">
            Analyse gereed ✓
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 md:py-12">

        {/* Welkomsbericht */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="text-5xl mb-4">{emoji}</div>
          <h1 className="font-heading font-extrabold text-primary text-3xl md:text-4xl mb-3">
            Uw analyse is klaar, {data.naam?.split(' ')[0]}!
          </h1>
          <p className="text-text-muted font-body text-lg">
            Hieronder vindt u uw volledige gratis analyse. Download het rapport als PDF.
          </p>
        </div>

        {/* Situatie badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 animate-fade-in-up">
          <SamenvatBadge label="Bedrijfstype" value={data.bedrijfstype} />
          <SamenvatBadge label="Provincie" value={data.provincie} />
          <SamenvatBadge label="Netbeheerder" value={netbeheerder} />
          <SamenvatBadge label="Urgentie" value={data.urgentie?.split(',')[0] || data.urgentie} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Rapport preview */}
          <div className="lg:col-span-2 animate-fade-in-up">
            <ReportRenderer report={report} isPaid={true} />
          </div>

          {/* Donatie sidebar */}
          <div className="lg:col-span-1">
            <div className="card sticky top-6 border-2 border-accent/30 animate-fade-in-up">
              <div className="text-center mb-4">
                <div className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full mb-3">
                  ✅ 100% Gratis
                </div>
                <h2 className="font-heading font-bold text-primary text-xl mb-1">
                  Volledig Actieplan PDF
                </h2>
                <div className="flex items-baseline justify-center gap-1 mb-1">
                  <span className="font-heading font-extrabold text-green-600 text-4xl">€0,–</span>
                </div>
                <p className="text-text-muted text-xs font-body">Gratis · Reclamevrij · Onafhankelijk</p>
              </div>

              <ul className="space-y-2 mb-5">
                {[
                  'Samenvatting van uw situatie',
                  'Top 3 directe acties + stappenplan',
                  'Alle relevante subsidies & deadlines',
                  'Technische aanbevelingen op maat',
                  `${netbeheerder}: conceptbrief & tips`,
                  'Routekaart: nu → 3 jaar',
                  'Professionele PDF (A4, printklaar)',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm font-body text-text">
                    <svg className="w-4 h-4 text-success flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>

              <DonationButton wizardData={data} report={report} />

            </div>
          </div>
        </div>

        {/* Terug link */}
        <div className="text-center mt-8">
          <a
            href="/wizard"
            className="text-text-muted text-sm font-body hover:text-primary transition-colors underline"
          >
            ← Terug naar de wizard
          </a>
        </div>
      </main>
    </div>
  );
}
