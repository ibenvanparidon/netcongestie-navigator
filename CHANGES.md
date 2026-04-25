# Changelog — NetCongestie Navigator

## [1.1.0] — 15 april 2026

### Gewijzigd

#### Backend
- `netlify/functions/generate-advice.js` — AI-provider gewisseld van Anthropic direct naar **OpenRouter**
  - Anthropic SDK (`@anthropic-ai/sdk`) vervangen door native `fetch` naar `https://openrouter.ai/api/v1/chat/completions`
  - OpenAI-compatibel request formaat gebruikt (`messages[]` met `system` + `user` rollen)
  - Model gewijzigd naar `google/gemini-2.5-flash` als default
  - `HTTP-Referer` en `X-Title` headers toegevoegd conform OpenRouter-documentatie
  - Verbeterde foutafhandeling: controle op lege response body + leesbare foutmeldingen
  - `model` teruggegeven in de JSON response (handig voor debugging)

- `netlify/functions/package.json` — `@anthropic-ai/sdk` dependency verwijderd (geen externe SDK meer nodig, alleen native fetch)

#### Configuratie
- `.env.example` — `ANTHROPIC_API_KEY` vervangen door `OPENROUTER_API_KEY` + nieuw veld `OPENROUTER_MODEL=google/gemini-2.5-flash`

### Technische notities
- Het model is nu configureerbaar via `OPENROUTER_MODEL` zonder code-aanpassingen; voor andere modellen bijv. `anthropic/claude-sonnet-4` of `openai/gpt-4o`
- OpenRouter ondersteunt 200+ modellen via één API-sleutel — eenvoudig wisselen zonder nieuwe SDK
- Native `fetch` is beschikbaar in Node.js 18+ (standaard op Netlify Functions)

---

## [1.0.0] — 15 april 2026

### Toegevoegd

#### Projectstructuur & configuratie
- Volledige mappenstructuur aangemaakt (`src/`, `netlify/functions/`, `public/`)
- `package.json` met React 18, Vite, Tailwind CSS, React Router v6, `@react-pdf/renderer`
- `vite.config.js` — Vite build configuratie
- `netlify.toml` — Netlify build, functions en redirect configuratie
- `tailwind.config.js` met custom kleurenpalet (donkerblauw #0B2447, accent oranje #F4840A)
- `postcss.config.js`
- `.env.example` met alle benodigde environment variabelen
- `.gitignore`
- `public/index.html` met Google Fonts (Plus Jakarta Sans + DM Sans)
- `public/favicon.svg` — SVG favicon met bliksem-icoon

#### Frontend
- `src/styles/globals.css` — Tailwind base + custom component classes + netwerk SVG achtergrond + animaties
- `src/main.jsx` — React entry point met BrowserRouter
- `src/App.jsx` — Routing met React Router v6, WizardProvider wrapper, placeholder pagina's voor Privacy/Voorwaarden/404

#### State management
- `src/hooks/useWizard.js` — React Context + useReducer voor wizardstate, inclusief `submitWizard()` die de Netlify Function aanroept

#### Componenten
- `src/components/ProgressBar.jsx` — Voortgangsbalk met stap-labels, percentage en dot-indicators met checkmarks
- `src/components/WizardStep.jsx` — Wizard stap wrapper + RadioCard, CheckCard, UrgencyCard sub-componenten
- `src/components/ResultPreview.jsx` — Gratis preview: toont samenvatting + eerste actie, rest geblurd
- `src/components/PaymentButton.jsx` — Betaalknop met Mollie/mock betaalflow, laadstatus en foutafhandeling
- `src/components/PdfReport.jsx` — Volledige PDF-renderer met `@react-pdf/renderer`: header, 7 secties, visuele tijdlijn, footer met paginanummers

#### Pagina's
- `src/pages/HomePage.jsx` — Volledige landingspagina: hero met netwerk-achtergrond, "hoe het werkt", USP-sectie met vergelijkingskaart, statistieken, FAQ-accordion, CTA-banner, footer
- `src/pages/WizardPage.jsx` — 7-staps wizard: Welkom → Bedrijfstype → Problemen → Aansluiting & provincie → Energieprofiel → Urgentie & budget → Contactgegevens
- `src/pages/PreviewPage.jsx` — Rapport preview met situatie-badges, gratis preview, betaal-sidebar
- `src/pages/SuccessPage.jsx` — Succespagina na betaling: PDF download knop, "wat nu?" checklist, opnieuw starten

#### Utilities
- `src/utils/generatePrompt.js` — Systeemprompt voor Claude, `buildUserPrompt()`, `getNetbeheerder()` mapping
- `src/utils/pdfGenerator.js` — `generatePdfFilename()`, `parseReportSections()`, `extractPreviewContent()`

#### Backend (Netlify Functions)
- `netlify/functions/generate-advice.js` — POST endpoint: valideert input, rate limiting (10/uur/IP), roept Claude API aan (claude-sonnet-4-20250514), retourneert rapport + reportId
- `netlify/functions/create-payment.js` — POST endpoint: maakt Mollie-betaling aan (of mock-redirect als geen API-key), retourneert paymentUrl
- `netlify/functions/mollie-webhook.js` — POST webhook: verwerkt Mollie betaalbevestigingen, markeert betaling als voltooid

### Technische notities
- Mock betaalflow actief: zonder geldige MOLLIE_API_KEY wordt direct naar `/success` geredict
- `@anthropic-ai/sdk` gebruikt als Netlify Function dependency (niet in frontend bundel)
- Rate limiting is in-memory (reset bij nieuwe deployment instance) — voor productie Upstash Redis overwegen
- Netlify Blob Storage code is voorbereid maar uitgecommentarieerd (TODO-markers)
- PDF gegenereerd client-side via `@react-pdf/renderer`
- Wizard state in React Context (geen externe state library)
- Counter voor "geholpen ondernemers" opgeslagen in localStorage, start op 47
