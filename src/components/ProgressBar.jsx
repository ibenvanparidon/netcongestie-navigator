/**
 * ProgressBar — toont de voortgang van de wizard
 */
export default function ProgressBar({ currentStep, totalSteps }) {
  const steps = Array.from({ length: totalSteps }, (_, i) => i);
  const progressPercent = totalSteps > 1
    ? Math.round((currentStep / (totalSteps - 1)) * 100)
    : 0;

  const stepLabels = [
    'Welkom',
    'Bedrijf',
    'Situatie',
    'Aansluiting',
    'Energie',
    'Urgentie',
    'Contact',
  ];

  return (
    <div className="w-full">
      {/* Stap indicator tekst */}
      <div className="flex justify-between items-center mb-3">
        <span className="text-sm font-body text-text-muted">
          Stap {currentStep + 1} van {totalSteps}
        </span>
        <span className="text-sm font-heading font-semibold text-primary">
          {stepLabels[currentStep] || ''}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-4">
        <div
          className="h-full bg-accent rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
          role="progressbar"
          aria-valuenow={currentStep + 1}
          aria-valuemin={1}
          aria-valuemax={totalSteps}
        />
      </div>

      {/* Stap dots (desktop) */}
      <div className="hidden sm:flex justify-between px-1">
        {steps.map((step) => {
          const isCompleted = step < currentStep;
          const isCurrent = step === currentStep;
          return (
            <div key={step} className="flex flex-col items-center">
              <div
                className={`
                  w-3 h-3 rounded-full border-2 transition-all duration-300
                  ${isCompleted
                    ? 'bg-success border-success'
                    : isCurrent
                    ? 'bg-accent border-accent scale-125'
                    : 'bg-white border-gray-300'
                  }
                `}
              >
                {isCompleted && (
                  <svg className="w-full h-full" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6l2.5 2.5 4.5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
