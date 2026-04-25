import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function PaymentButton({ email, naam, reportId, report }) {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePayment = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/.netlify/functions/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, naam, reportId }),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Betaling aanmaken mislukt');
      }
      const payment = await response.json();
      if (payment.isMock) {
        sessionStorage.setItem('nn_report', report);
        sessionStorage.setItem('nn_reportId', reportId);
        sessionStorage.setItem('nn_naam', naam);
        sessionStorage.setItem('nn_email', email);
        navigate('/success?mock=true');
      } else {
        window.location.href = payment.paymentUrl;
      }
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* ── Downloadknop ── */}
      <button
        onClick={handlePayment}
        disabled={isLoading}
        className={`
          w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-card
          font-heading font-bold text-white text-base
          bg-accent hover:bg-accent-hover shadow-button
          transition-all duration-200
          ${isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:scale-[1.01] active:scale-[0.99]'}
        `}
      >
        {isLoading ? (
          <>
            <svg className="animate-spin w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Betaling voorbereiden...
          </>
        ) : (
          <>
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download volledig rapport, €34,95
          </>
        )}
      </button>

      {/* ── Vertrouwensbalk ── */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center justify-around text-xs font-body text-text-muted">
          <span className="flex flex-col items-center gap-0.5">
            <span className="text-base">🔒</span>
            <span>Veilig</span>
          </span>
          <span className="w-px h-6 bg-gray-200" />
          <span className="flex flex-col items-center gap-0.5">
            <span className="text-base">💳</span>
            <span>Eenmalig</span>
          </span>
          <span className="w-px h-6 bg-gray-200" />
          <span className="flex flex-col items-center gap-0.5">
            <span className="text-base">📄</span>
            <span>Direct PDF</span>
          </span>
          <span className="w-px h-6 bg-gray-200" />
          <span className="flex flex-col items-center gap-0.5">
            <span className="text-base">✅</span>
            <span>Geen abo</span>
          </span>
        </div>
      </div>

      {/* ── Betaalmethoden ── */}
      <div className="mt-3 flex items-center justify-center gap-2">
        {['iDEAL', 'Creditcard', 'Bancontact'].map((m) => (
          <span
            key={m}
            className="text-xs font-body font-semibold text-text border border-gray-200 rounded px-2 py-1 bg-white"
          >
            {m}
          </span>
        ))}
      </div>

      {/* ── Mollie badge ── */}
      <p className="mt-2 text-center text-text-muted text-xs font-body">
        🔒 Beveiligd via Mollie · AVG-conform
      </p>

      {/* ── Foutmelding ── */}
      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-card text-red-700 text-sm font-body text-center">
          {error}
        </div>
      )}
    </div>
  );
}
