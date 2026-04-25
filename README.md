# NetCongestie Navigator

> AI-gedreven netcongestie-adviesplatform voor Nederlandse MKB-bedrijven

NetCongestie Navigator helpt Nederlandse ondernemers die te maken hebben met netcongestie. Via een gratis 7-staps intake-wizard krijgen gebruikers een gepersonaliseerd AI-adviesrapport als PDF, gegenereerd met de Anthropic Claude API.

---

## Inhoud

- [Projectbeschrijving](#projectbeschrijving)
- [Technische stack](#technische-stack)
- [Lokaal draaien](#lokaal-draaien)
- [Environment variables](#environment-variables)
- [Netlify deployment](#netlify-deployment)
- [Mollie integratie activeren](#mollie-integratie-activeren)
- [Claude API configureren](#claude-api-configureren)
- [Mappenstructuur](#mappenstructuur)
- [Toekomstige uitbreidingen](#toekomstige-uitbreidingen)

---

## Projectbeschrijving

Het platform bestaat uit twee delen:

1. **Gratis intake-wizard** — een meerstappenformulier (7 stappen) dat de situatie van de ondernemer in kaart brengt: bedrijfstype, netcongestie-problemen, aansluiting, provincie, energieprofiel, urgentie en contactgegevens.

2. **Betaald AI-rapport** — een gepersonaliseerd PDF-actieplan gegenereerd met de Claude API (€34,95 per download, betaling via Mollie of simulatie in demo-modus).

**Doelgroep:** Nederlandse MKB-ondernemer, 45–60 jaar, niet-technisch, wil snelle duidelijkheid en praktisch advies.

---

## Technische stack

| Onderdeel | Technologie |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS v3 |
| Routing | React Router v6 |
| State | React Context + useReducer |
| PDF | `@react-pdf/renderer` |
| Backend | Netlify Functions (Node.js ESM) |
| AI | Anthropic Claude API (`claude-sonnet-4-20250514`) |
| Betaling | Mollie (mock beschikbaar voor dev) |
| Hosting | Netlify |
| Fonts | Plus Jakarta Sans + DM Sans (Google Fonts) |

---

## Lokaal draaien

### Vereisten

- Node.js 18+
- npm 9+
- Netlify CLI (optioneel maar aanbevolen voor functions)

### Installatie

```bash
# Clone / pak het project uit
cd netcongestie-navigator

# Installeer dependencies
npm install

# Kopieer en vul de environment variables in
cp .env.example .env
# Bewerk .env en voeg uw API keys toe

# Start de development server
npm run dev
```

De app is nu beschikbaar op `http://localhost:3000`.

### Met Netlify Functions lokaal

```bash
# Installeer Netlify CLI globaal
npm install -g netlify-cli

# Start lokale development omgeving (inclusief functions)
netlify dev
```

Dit start de functions op `http://localhost:8888/.netlify/functions/`.

---

## Environment variables

Kopieer `.env.example` naar `.env` en vul de waarden in:

```env
# Claude API — verplicht voor rapport-generatie
ANTHROPIC_API_KEY=sk-ant-...

# Mollie Betaling — optioneel (mock gebruikt als niet ingesteld)
MOLLIE_API_KEY=test_xxxxxxxxxxxxxxxx
MOLLIE_REDIRECT_URL=https://netcongestienavigator.nl/success
MOLLIE_WEBHOOK_URL=https://netcongestienavigator.nl/.netlify/functions/mollie-webhook

# App configuratie
VITE_APP_PRICE=3495
VITE_APP_NAME=NetCongestie Navigator
VITE_APP_URL=https://netcongestienavigator.nl
```

> Op Netlify stel je deze in via: Site settings → Environment variables

---

## Netlify deployment

### Eerste deployment

```bash
# Login bij Netlify
netlify login

# Initialiseer het project
netlify init

# Handmatig deployen
netlify deploy --build
```

### Via GitHub (aanbevolen)

1. Push de code naar een GitHub repository
2. Ga naar [netlify.com](https://netlify.com) → New site from Git
3. Kies uw repository
4. Build settings worden automatisch ingelezen vanuit `netlify.toml`
5. Voeg environment variables toe onder Site settings → Environment variables
6. Klik op Deploy

### Build instellingen (automatisch via netlify.toml)

```toml
Build command: npm run build
Publish directory: dist
Functions directory: netlify/functions
```

---

## Mollie integratie activeren

1. Maak een account op [mollie.com](https://www.mollie.com)
2. Ga naar Dashboard → Developers → API keys
3. Kopieer uw Live API key (begint met `live_`)
4. Stel in als environment variable: `MOLLIE_API_KEY=live_xxxx`
5. Configureer de webhook URL: `MOLLIE_WEBHOOK_URL=https://uwdomein.nl/.netlify/functions/mollie-webhook`
6. Stel de redirect URL in: `MOLLIE_REDIRECT_URL=https://uwdomein.nl/success`

> In development mode: gebruik een Mollie test key (`test_xxxx`) — betalingen zijn dan gesimuleerd.

### Mock modus (geen Mollie key)

Als `MOLLIE_API_KEY` niet is ingesteld of `test_xx` bevat, gebruikt de app automatisch een mock-betaalflow die direct naar de succespagina redirect. Dit is geschikt voor demos en testing.

---

## Claude API configureren

1. Maak een account op [console.anthropic.com](https://console.anthropic.com)
2. Maak een API key aan onder Settings → API keys
3. Stel in als environment variable: `ANTHROPIC_API_KEY=sk-ant-...`

Het gebruikte model is `claude-sonnet-4-20250514`. Dit is geconfigureerd in `netlify/functions/generate-advice.js`.

De systeemprompt en gebruikersprompt zijn te vinden en aan te passen in `src/utils/generatePrompt.js`.

---

## Mappenstructuur

```
netcongestie-navigator/
├── public/
│   ├── index.html              # HTML template met Google Fonts
│   └── favicon.svg             # SVG favicon
├── src/
│   ├── components/
│   │   ├── WizardStep.jsx      # Wizard stap wrapper + RadioCard/CheckCard/UrgencyCard
│   │   ├── ProgressBar.jsx     # Voortgangsbalk component
│   │   ├── ResultPreview.jsx   # Gratis preview met blur-overlay
│   │   ├── PaymentButton.jsx   # Betaalknop (Mollie / mock)
│   │   └── PdfReport.jsx       # PDF renderer + download trigger
│   ├── pages/
│   │   ├── HomePage.jsx        # Landingspagina met hero, FAQ, footer
│   │   ├── WizardPage.jsx      # 7-staps intake wizard
│   │   ├── PreviewPage.jsx     # Rapport preview + betaal sidebar
│   │   └── SuccessPage.jsx     # Succespagina na betaling + PDF download
│   ├── hooks/
│   │   └── useWizard.js        # Context + useReducer voor wizard state
│   ├── utils/
│   │   ├── generatePrompt.js   # Claude systeemprompt + buildUserPrompt()
│   │   └── pdfGenerator.js     # PDF hulpfuncties (parse, filename)
│   ├── styles/
│   │   └── globals.css         # Tailwind + custom classes + animaties
│   ├── App.jsx                 # Routing + WizardProvider
│   └── main.jsx                # React entry point
├── netlify/
│   └── functions/
│       ├── generate-advice.js  # Claude API endpoint
│       ├── create-payment.js   # Mollie betaling endpoint
│       └── mollie-webhook.js   # Mollie webhook handler
├── .env.example                # Voorbeeld environment variables
├── .gitignore
├── netlify.toml                # Netlify configuratie
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── CHANGES.md                  # Changelog
└── README.md                   # Dit bestand
```

---

## Toekomstige uitbreidingen

### B2B licentie model
- White-label versie voor energieadviseurs en installateurs
- Bulk-aanvraagfunctie voor meerdere klanten tegelijk
- API endpoint voor integratie in bestaande CRM/ERP systemen
- Maandelijks abonnement (€99/maand) voor onbeperkte rapporten

### E-mailmarketing koppeling
- Integratie met Mailchimp/ActiveCampaign voor nieuwsbrief-aanmelders
- Automatische opvolg-e-mails (7 dagen na download: "Heeft u al actie ondernomen?")
- Subsidie-alerting: e-mail wanneer nieuwe regelingen openen

### Uitgebreidere PDF
- Grafische energieprofielen en benchmarks per sector
- Interactieve PDF met klikbare links
- Co-branded PDF voor netbeheerders

### Technische verbeteringen
- Netlify Blob Storage voor rapport-caching (huidige TODO in code)
- Redis-gebaseerde rate limiting (Upstash) voor betere schaalbaarheid
- Webhook e-mail bezorging via SendGrid/Postmark na betaling
- A/B testing op prijspunt (€29,95 / €34,95 / €49,95)
- Analytics dashboard (Plausible / Fathom, privacy-first)

---

## Contact & licentie

NetCongestie Navigator · KVK: 12345678  
info@netcongestienavigator.nl  
[netcongestienavigator.nl](https://netcongestienavigator.nl)

© 2026 NetCongestie Navigator. Alle rechten voorbehouden.
