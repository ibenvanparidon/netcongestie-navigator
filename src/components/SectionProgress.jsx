/**
 * SectionProgress, toont de voortgang van de 4 deelanalyses
 * tijdens het ophalen van de gefragmenteerde rapportage.
 *
 * Gebruik Tailwind hex-kleur (primary #0B2447, accent #F4840A).
 * NB: opacity-modifiers werken niet met hex-definities,
 *     daarom gebruiken we inline style={{ backgroundColor: 'rgba(...)' }}.
 */

const STAPPEN = [
  { key: 'preview',     label: '1. Situatie-analyse',        description: 'Samenvatting en top 3 directe acties' },
  { key: 'technisch',   label: '2. Technische diepgang',     description: 'Sectorspecifieke en technische aanbevelingen' },
  { key: 'financieel',  label: '3. Financieel inzicht',      description: 'ROI, subsidies en marktontwikkelingen' },
  { key: 'strategisch', label: '4. Strategisch kompas',      description: 'Conceptbrief, contractadvies en routekaart' },
];

const LABELS = {
  idle:    'In afwachting...',
  loading: 'Bezig met analyseren...',
  done:    'Voltooid',
  error:   'Fout, probeer opnieuw',
};

export default function SectionProgress({ sectionStatus }) {
  if (!sectionStatus) return null;

  return (
    <div className="space-y-3" aria-live="polite">
      {STAPPEN.map(({ key, label, description }) => {
        const status = sectionStatus[key] || 'idle';
        const isDone = status === 'done';
        const isLoading = status === 'loading';
        const isError = status === 'error';

        return (
          <div
            key={key}
            className="p-4 rounded-card border"
            style={{
              borderColor: isDone
                ? 'rgba(34, 197, 94, 0.4)'
                : isError
                ? 'rgba(220, 38, 38, 0.4)'
                : 'rgba(11, 36, 71, 0.2)',
              backgroundColor: isDone
                ? 'rgba(34, 197, 94, 0.05)'
                : isError
                ? 'rgba(220, 38, 38, 0.05)'
                : 'rgba(11, 36, 71, 0.03)',
            }}
          >
            <div className="flex items-center justify-between gap-3 mb-2">
              <p className="text-primary font-heading font-bold">{label}</p>
              <span
                className="text-xs font-body font-semibold"
                style={{
                  color: isDone
                    ? 'rgb(22, 163, 74)'
                    : isError
                    ? 'rgb(185, 28, 28)'
                    : isLoading
                    ? '#F4840A'
                    : 'rgba(11, 36, 71, 0.5)',
                }}
              >
                {LABELS[status]}
              </span>
            </div>
            <p className="text-sm font-body text-text-muted mb-2">{description}</p>

            {/* Progressbalkje: oranje pulserend tijdens loading, groen bij done */}
            <div
              className="h-2 rounded overflow-hidden"
              style={{ backgroundColor: 'rgba(11, 36, 71, 0.08)' }}
            >
              {isLoading && (
                <div
                  className="h-2 rounded animate-pulse"
                  style={{ width: '70%', backgroundColor: '#F4840A' }}
                />
              )}
              {isDone && (
                <div
                  className="h-2 rounded"
                  style={{ width: '100%', backgroundColor: 'rgb(34, 197, 94)' }}
                />
              )}
              {isError && (
                <div
                  className="h-2 rounded"
                  style={{ width: '100%', backgroundColor: 'rgb(220, 38, 38)' }}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
