import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useWizard } from '../hooks/useWizard';
import { downloadPdfReport } from '../components/PdfReport';
import { BUNQ_QR_GROOT } from '../utils/bunqQr';

export default function SuccessPage() {
  const [searchParams] = useSearchParams();
  const { data: wizardData, report: wizardReport } = useWizard();

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const [downloaded, setDownloaded] = useState(false);

  const isMock = searchParams.get('mock') === 'true';

  // Haal rapport op — uit wizard context of sessionStorage (na redirect van Mollie)
  const report = wizardReport || sessionStorage.getItem('nn_report');
  const naam = wizardData?.naam || sessionStorage.getItem('nn_naam') || 'Ondernemer';
  const email = wizardData?.email || sessionStorage.getItem('nn_email') || '';
  const bedrijfsnaam = wizardData?.bedrijfsnaam || sessionStorage.getItem('nn_bedrijfsnaam') || '';

  // Combineer wizardData met eventuele sessionStorage data
  const resolvedData = {
    ...(wizardData || {}),
    naam,
    email,
    bedrijfsnaam,
  };

  useEffect(() => {
    // Clean sessionStorage na gebruik (veiligheid)
    return () => {
      sessionStorage.removeItem('nn_report');
      sessionStorage.removeItem('nn_reportId');
      sessionStorage.removeItem('nn_naam');
      sessionStorage.removeItem('nn_email');
      sessionStorage.removeItem('nn_bedrijfsnaam');
    };
  }, []);

  const handleDownload = async () => {
    if (!report) {
      setDownloadError('Rapport niet gevonden. Probeer opnieuw via de wizard.');
      return;
    }

    setIsDownloading(true);
    setDownloadError('');

    try {
      await downloadPdfReport(resolvedData, report);
      setDownloaded(true);
    } catch (err) {
      console.error('PDF download fout:', err);
      setDownloadError('PDF genereren mislukt. Probeer het opnieuw of neem contact op.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary border-b border-white/10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-accent rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <span className="font-heading font-bold text-white text-sm">NetCongestie Navigator</span>
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12">

        {/* Success banner */}
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-5">
            📄
          </div>
          <h1 className="font-heading font-extrabold text-primary text-3xl md:text-4xl mb-3">
            Uw rapport is klaar!
          </h1>
          <p className="text-text-muted font-body text-lg">
            Goed bezig, {naam.split(' ')[0]}. Download uw gratis PDF-rapport hieronder.
          </p>
          {isMock && (
            <div className="inline-block mt-2 bg-yellow-50 border border-yellow-200 text-yellow-700 text-xs px-3 py-1 rounded-full font-body">
              Demo modus
            </div>
          )}
        </div>

        {/* Download card */}
        <div className="card border-2 border-accent/30 text-center animate-fade-in-up">
          <div className="text-5xl mb-4">📄</div>
          <h2 className="font-heading font-bold text-primary text-xl mb-2">
            Uw NetCongestie Actieplan
          </h2>
          <p className="text-text-muted font-body text-sm mb-6">
            Gepersonaliseerd rapport voor {resolvedData.bedrijfstype || 'uw bedrijf'} in {resolvedData.provincie || 'uw regio'}
          </p>

          <button
            onClick={handleDownload}
            disabled={isDownloading || !report}
            className={`
              w-full flex items-center justify-center gap-3 py-4 px-6 rounded-card
              font-heading font-bold text-white text-lg mb-3
              bg-accent hover:bg-accent-hover shadow-button
              transition-all duration-200
              ${(isDownloading || !report) ? 'opacity-60 cursor-not-allowed' : ''}
            `}
          >
            {isDownloading ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                PDF genereren...
              </>
            ) : downloaded ? (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                PDF nogmaals downloaden
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download mijn PDF rapport
              </>
            )}
          </button>

          {downloaded && (
            <div className="bg-green-50 border border-green-200 rounded-card p-3 mb-3 text-green-700 text-sm font-body">
              ✓ Rapport gedownload! Controleer uw downloads-map.
            </div>
          )}

          {downloadError && (
            <div className="bg-red-50 border border-red-200 rounded-card p-3 mb-3 text-red-700 text-sm font-body">
              {downloadError}
            </div>
          )}

          {email && (
            <p className="text-text-muted text-xs font-body">
              Er is ook een kopie verstuurd naar <strong>{email}</strong>
            </p>
          )}
        </div>

        {/* Donatie card */}
        <div className="card mt-6 text-center border-2 border-accent/20 animate-fade-in-up">
          <div className="text-3xl mb-3">☕</div>
          <h3 className="font-heading font-bold text-primary text-lg mb-2">
            Vond u dit nuttig?
          </h3>
          <p className="text-text-muted font-body text-sm mb-4 leading-relaxed">
            NetCongestie Navigator is gratis, reclamevrij en onafhankelijk.
            Help het platform in de lucht te houden met een kleine donatie.
          </p>
          <div className="flex flex-col items-center gap-3 mb-4">
            <img
              src={BUNQ_QR_GROOT}
              alt="Doneer via bunq.me/iben"
              className="w-36 h-36 rounded-xl border border-gray-200 shadow-sm"
            />
            <a
              href="https://bunq.me/iben"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent font-heading font-bold text-base hover:underline"
            >
              bunq.me/iben
            </a>
            <p className="text-text-muted text-xs font-body">
              Scan QR-code of klik de link hierboven
            </p>
          </div>
          <a
            href="https://bunq.me/iben"
            target="_blank"
            rel="noopener noreferrer"
            className="
              inline-flex items-center gap-2 px-6 py-3 rounded-card
              font-heading font-bold text-white text-sm
              bg-accent hover:bg-accent-hover shadow-button
              transition-all duration-200
            "
          >
            ☕ Gun mij een kop koffie
          </a>
          <p className="mt-3 text-text-muted text-xs font-body">
            Elke bijdrage houdt dit platform gratis en onafhankelijk.
          </p>
        </div>

        {/* Wat nu? */}
        <div className="card mt-6 animate-fade-in-up">
          <h3 className="font-heading font-bold text-primary text-lg mb-4">Wat nu?</h3>
          <div className="space-y-3">
            {[
              {
                step: '1',
                title: 'Lees het rapport door',
                desc: 'Start met de samenvatting en de top 3 acties voor uw specifieke situatie.',
              },
              {
                step: '2',
                title: 'Neem contact op met uw netbeheerder',
                desc: 'De contactgegevens van uw regionale netbeheerder vindt u in sectie 5 van het rapport.',
              },
              {
                step: '3',
                title: 'Dien subsidieaanvragen in',
                desc: 'De Flex-e subsidie heeft een deadline. Wacht niet te lang!',
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-4 items-start">
                <div className="w-7 h-7 bg-primary rounded-full flex items-center justify-center text-accent font-heading font-bold text-xs flex-shrink-0">
                  {item.step}
                </div>
                <div>
                  <p className="font-heading font-semibold text-primary text-sm">{item.title}</p>
                  <p className="text-text-muted font-body text-xs mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA: opnieuw starten */}
        <div className="text-center mt-8 space-y-3 animate-fade-in-up">
          <p className="text-text-muted font-body text-sm">
            Heeft u een ander bedrijf of een andere situatie?
          </p>
          <Link to="/wizard" className="btn-secondary inline-block px-6 py-3">
            Nieuwe analyse starten
          </Link>
        </div>
      </main>
    </div>
  );
}
