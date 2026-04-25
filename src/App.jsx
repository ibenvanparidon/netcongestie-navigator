import { Routes, Route, Navigate } from 'react-router-dom';
import { WizardProvider } from './hooks/useWizard';

import HomePage from './pages/HomePage';
import WizardPage from './pages/WizardPage';
import PreviewPage from './pages/PreviewPage';
import SuccessPage from './pages/SuccessPage';

// Eenvoudige placeholder pagina's
function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="max-w-2xl card">
        <h1 className="font-heading font-bold text-primary text-2xl mb-4">Privacy Policy</h1>
        <p className="text-text-muted font-body mb-4">
          NetCongestie Navigator respecteert uw privacy en verwerkt uw persoonsgegevens conform de Algemene Verordening Gegevensbescherming (AVG/GDPR).
        </p>
        <p className="text-text-muted font-body mb-4">
          Wij verzamelen uitsluitend de gegevens die u invult in de wizard (naam, e-mailadres, bedrijfsinformatie) om uw persoonlijk rapport te kunnen genereren. Uw gegevens worden niet gedeeld met derden en worden na 30 dagen automatisch verwijderd.
        </p>
        <p className="text-text-muted font-body text-sm">
          Voor vragen: <a href="mailto:privacy@netcongestienavigator.nl" className="text-accent hover:underline">privacy@netcongestienavigator.nl</a>
        </p>
        <a href="/" className="btn-secondary mt-6 inline-block">← Terug naar home</a>
      </div>
    </div>
  );
}

function VoorwaardenPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="max-w-2xl card">
        <h1 className="font-heading font-bold text-primary text-2xl mb-4">Algemene Voorwaarden</h1>
        <p className="text-text-muted font-body mb-4">
          Door gebruik te maken van NetCongestie Navigator gaat u akkoord met deze Algemene Voorwaarden.
        </p>
        <p className="text-text-muted font-body mb-4">
          Het rapport heeft uitsluitend een informatief karakter. NetCongestie Navigator is niet aansprakelijk voor beslissingen genomen op basis van het rapport. Bij vragen kunt u contact opnemen via onderstaand e-mailadres.
        </p>
        <p className="text-text-muted font-body text-sm">
          KVK: 12345678 · BTW: NL123456789B01<br />
          Contact: <a href="mailto:info@netcongestienavigator.nl" className="text-accent hover:underline">info@netcongestienavigator.nl</a>
        </p>
        <a href="/" className="btn-secondary mt-6 inline-block">← Terug naar home</a>
      </div>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="text-center">
        <div className="text-6xl mb-4">⚡</div>
        <h1 className="font-heading font-bold text-primary text-3xl mb-3">Pagina niet gevonden</h1>
        <p className="text-text-muted font-body mb-6">De pagina die u zoekt bestaat niet.</p>
        <a href="/" className="btn-primary inline-block px-6 py-3">← Terug naar home</a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <WizardProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/wizard" element={<WizardPage />} />
        <Route path="/preview" element={<PreviewPage />} />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/voorwaarden" element={<VoorwaardenPage />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </WizardProvider>
  );
}
