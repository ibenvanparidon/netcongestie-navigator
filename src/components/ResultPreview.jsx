import { extractPreviewContent } from '../utils/pdfGenerator';

/**
 * ResultPreview — toont de gratis preview van het rapport
 * Sectie 1 (samenvatting) + eerste actie zijn zichtbaar
 * De rest is geblurd met een betaaloverlay
 */
export default function ResultPreview({ report, naam }) {
  if (!report) return null;

  const { samenvatting, eersteActie } = extractPreviewContent(report);

  return (
    <div className="space-y-4">
      {/* Samenvatting — volledig zichtbaar */}
      <div className="card border-l-4 border-l-accent">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-accent text-xl">📋</span>
          <h3 className="font-heading font-bold text-primary text-lg">
            Samenvatting van uw situatie
          </h3>
        </div>
        <div className="font-body text-text leading-relaxed whitespace-pre-line text-sm">
          {samenvatting || 'Analyse wordt verwerkt...'}
        </div>
      </div>

      {/* Eerste actie — volledig zichtbaar */}
      {eersteActie && (
        <div className="card border-l-4 border-l-success">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-success text-xl">✅</span>
            <h3 className="font-heading font-bold text-primary text-lg">
              Uw eerste prioriteit
            </h3>
          </div>
          <div className="font-body text-text leading-relaxed whitespace-pre-line text-sm">
            {eersteActie}
          </div>
        </div>
      )}

      {/* Geblurde secties */}
      <div className="relative">
        <div className="card filter blur-sm pointer-events-none select-none" aria-hidden="true">
          <div className="space-y-4">
            <div>
              <h3 className="font-heading font-bold text-primary text-lg mb-2">Actie 2 & 3</h3>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-3 bg-gray-200 rounded w-5/6" />
                <div className="h-3 bg-gray-200 rounded w-4/5" />
              </div>
            </div>
            <div>
              <h3 className="font-heading font-bold text-primary text-lg mb-2">Subsidies & Regelingen</h3>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-3 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-5/6" />
              </div>
            </div>
            <div>
              <h3 className="font-heading font-bold text-primary text-lg mb-2">Technische aanbevelingen</h3>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-3 bg-gray-200 rounded w-5/6" />
              </div>
            </div>
          </div>
        </div>

        {/* Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 rounded-card">
          <div className="text-center px-6 py-4">
            <div className="text-4xl mb-3">🔒</div>
            <h3 className="font-heading font-bold text-primary text-xl mb-2">
              Volledig rapport beschikbaar
            </h3>
            <p className="text-text-muted font-body text-sm mb-1">
              Download het complete actieplan inclusief:
            </p>
            <ul className="text-text-muted text-sm font-body space-y-1 mb-4">
              <li>✓ Top 3 acties met stappenplan</li>
              <li>✓ Subsidietabel met bedragen & deadlines</li>
              <li>✓ Technische aanbevelingen op maat</li>
              <li>✓ Routekaart: nu → 3 jaar</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
