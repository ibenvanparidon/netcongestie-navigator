/**
 * WizardStep — wrapper component voor elke stap
 */
export default function WizardStep({ title, subtitle, children, className = '' }) {
  return (
    <div className={`animate-fade-in-up ${className}`}>
      {(title || subtitle) && (
        <div className="mb-6">
          {title && (
            <h2 className="font-heading font-bold text-primary text-2xl md:text-3xl mb-2">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-text-muted font-body text-base leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}

/**
 * RadioCard — selecteerbare kaart voor radio-buttons
 */
export function RadioCard({ value, selected, onChange, emoji, label, description }) {
  return (
    <button
      type="button"
      onClick={() => onChange(value)}
      className={`
        w-full flex items-center gap-4 p-4 rounded-card border-2 text-left
        transition-all duration-150 cursor-pointer
        ${selected
          ? 'border-accent bg-accent/5 shadow-md'
          : 'border-gray-200 bg-white hover:border-primary/30 hover:shadow-sm'
        }
      `}
      aria-pressed={selected}
    >
      <div className={`
        w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0
        ${selected ? 'bg-accent/20' : 'bg-gray-100'}
      `}>
        {emoji}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-heading font-semibold text-sm ${selected ? 'text-primary' : 'text-text'}`}>
          {label}
        </p>
        {description && (
          <p className="text-text-muted text-xs font-body mt-0.5 leading-snug">{description}</p>
        )}
      </div>
      <div className={`
        w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center
        ${selected ? 'border-accent bg-accent' : 'border-gray-300'}
      `}>
        {selected && <div className="w-2 h-2 rounded-full bg-white" />}
      </div>
    </button>
  );
}

/**
 * CheckCard — selecteerbare kaart voor checkboxes
 */
export function CheckCard({ value, checked, onChange, emoji, label }) {
  return (
    <button
      type="button"
      onClick={() => onChange(value)}
      className={`
        w-full flex items-center gap-3 p-3.5 rounded-card border-2 text-left
        transition-all duration-150 cursor-pointer
        ${checked
          ? 'border-accent bg-accent/5'
          : 'border-gray-200 bg-white hover:border-primary/30'
        }
      `}
      aria-pressed={checked}
    >
      <div className={`
        w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center
        ${checked ? 'border-accent bg-accent' : 'border-gray-300 bg-white'}
      `}>
        {checked && (
          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>
      {emoji && <span className="text-lg">{emoji}</span>}
      <span className={`font-body text-sm ${checked ? 'text-primary font-medium' : 'text-text'}`}>
        {label}
      </span>
    </button>
  );
}

/**
 * UrgencyCard — grote radio card voor urgentie stap
 */
export function UrgencyCard({ value, selected, onChange, icon, label, description, colorClass }) {
  return (
    <button
      type="button"
      onClick={() => onChange(value)}
      className={`
        w-full flex items-center gap-4 p-4 rounded-card border-2 text-left
        transition-all duration-150 cursor-pointer
        ${selected
          ? `${colorClass} border-opacity-100 shadow-md`
          : 'border-gray-200 bg-white hover:shadow-sm'
        }
      `}
      aria-pressed={selected}
    >
      <span className="text-2xl flex-shrink-0">{icon}</span>
      <div className="flex-1">
        <p className={`font-heading font-semibold text-sm ${selected ? 'text-gray-800' : 'text-text'}`}>
          {label}
        </p>
        <p className="text-text-muted text-xs font-body mt-0.5">{description}</p>
      </div>
      <div className={`
        w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center
        ${selected ? 'border-current bg-current' : 'border-gray-300'}
      `}>
        {selected && <div className="w-2 h-2 rounded-full bg-white" />}
      </div>
    </button>
  );
}
