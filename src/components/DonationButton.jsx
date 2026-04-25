import { useState } from 'react';
import { downloadPdfReport } from './PdfReport';
import { BUNQ_QR_KLEIN } from '../utils/bunqQr';

/**
 * DonationButton — gratis PDF download + donatie-oproep via bunq.me/iben
 */
export default function DonationButton({ wizardData, report }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  const handleDownload = async () => {
    if (!report) {
      setDownloadError('Rapport niet gevonden. Probeer opnieuw via de wizard.');
      return;
    }
    setIsDownloading(true);
    setDownloadError('');
    try {
      await downloadPdfReport(wizardData, report);
      setDownloaded(true);
    } catch (err) {
      console.error('PDF download fout:', err);
      setDownloadError('PDF genereren mislukt. Probeer opnieuw.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div>
      {/* ── Download knop ── */}
      <button
        onClick={handleDownload}
        disabled={isDownloading || !report}
        className={`
          w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-card
          font-heading font-bold text-white text-base
          bg-accent hover:bg-accent-hover shadow-button
          transition-all duration-200
          ${(isDownloading || !report) ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.01] active:scale-[0.99]'}
        `}
      >
        {isDownloading ? (
          <>
            <svg className="animate-spin w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            PDF genereren...
          </>
        ) : downloaded ? (
          <>
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            PDF nogmaals downloaden
          </>
        ) : (
          <>
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download volledig rapport (gratis)
          </>
        )}
      </button>

      {downloaded && (
        <div className="mt-3 bg-green-50 border border-green-200 rounded-card p-3 text-green-700 text-xs font-body text-center">
          ✓ PDF gedownload! Controleer uw downloads-map.
        </div>
      )}

      {downloadError && (
        <div className="mt-3 bg-red-50 border border-red-200 rounded-card p-3 text-red-700 text-xs font-body text-center">
          {downloadError}
        </div>
      )}

      {/* ── Scheidingslijn ── */}
      <div className="mt-4 pt-4 border-t border-gray-100">

        {/* ── Donatie-oproep ── */}
        <div className="text-center mb-3">
          <p className="font-heading font-semibold text-primary text-sm mb-1">
            ☕ Vond u dit nuttig?
          </p>
          <p className="text-text-muted text-xs font-body leading-relaxed">
            Dit platform is gratis, reclamevrij en onafhankelijk.
            Steun het met een donatie — hoe klein ook.
          </p>
        </div>

        {/* ── QR code ── */}
        <div className="flex flex-col items-center gap-2 mb-3">
          <img
            src={BUNQ_QR_KLEIN}
            alt="Doneer via bunq.me/iben"
            className="w-28 h-28 rounded-lg border border-gray-200 shadow-sm"
          />
          <a
            href="https://bunq.me/iben"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent font-heading font-bold text-sm hover:underline"
          >
            bunq.me/iben
          </a>
          <p className="text-text-muted text-xs font-body text-center">
            Scan QR-code of klik de link
          </p>
        </div>

        {/* ── Doneer knop ── */}
        <a
          href="https://bunq.me/iben"
          target="_blank"
          rel="noopener noreferrer"
          className="
            w-full flex items-center justify-center gap-2 py-3 px-4 rounded-card
            font-heading font-semibold text-primary text-sm
            border-2 border-primary/20 hover:border-primary/40 bg-white
            transition-all duration-200 hover:bg-gray-50
          "
        >
          ☕ Gun mij een kop koffie
        </a>

        <p className="mt-2 text-center text-text-muted text-xs font-body">
          Gratis · Reclamevrij · Onafhankelijk
        </p>
      </div>
    </div>
  );
}
