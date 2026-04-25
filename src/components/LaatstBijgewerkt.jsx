/**
 * LaatstBijgewerkt.jsx
 * Toont "Kaartdata bijgewerkt op: <datum>" dynamisch.
 * Gebruik <time dateTime="..."> voor machine-leesbaarheid (Google).
 *
 * Gebruik: <LaatstBijgewerkt /> — onderaan pagina of in footer
 * Props:
 *   toonTijd {boolean} — ook uur:minuut tonen? (default: false)
 *   label    {string}  — alternatief label
 */

const KLEUR_PRIMAIR = '#0B2447';

export default function LaatstBijgewerkt({
  toonTijd = false,
  label = 'Kaartdata bijgewerkt op',
}) {
  const nu = new Date();
  const datumOpties = {
    year: 'numeric', month: 'long', day: 'numeric',
    ...(toonTijd ? { hour: '2-digit', minute: '2-digit' } : {}),
  };
  const datumTekst = nu.toLocaleDateString('nl-NL', datumOpties);
  const isoTijd = nu.toISOString().split('T')[0];

  return (
    <p style={{ textAlign: 'center', fontSize: '0.8125rem', color: '#9ca3af', padding: '1rem 0', margin: 0 }}>
      {label}:{' '}
      <time dateTime={isoTijd} style={{ fontWeight: 600, color: KLEUR_PRIMAIR }}>
        {datumTekst}
      </time>
    </p>
  );
}
