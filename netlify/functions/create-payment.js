/**
 * Netlify Function: create-payment
 * Maakt een Mollie-betaling aan voor het PDF-rapport.
 *
 * TODO: Replace mock with real Mollie integration when API key is available
 */

const APP_PRICE = process.env.VITE_APP_PRICE || '3495'; // in centen
const APP_URL = process.env.VITE_APP_URL || 'https://netcongestienavigator.nl';

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// ─── Mock betaalflow ──────────────────────────────────────────────────────────
function createMockPayment(email, naam, reportId) {
  const paymentId = `mock_pay_${Date.now()}`;
  // In mock mode: redirect direct naar success pagina
  const successUrl = `${APP_URL}/success?paymentId=${paymentId}&reportId=${reportId}&mock=true`;

  return {
    paymentId,
    paymentUrl: successUrl, // Direct redirect in mock mode
    status: 'mock',
    amount: { value: (parseInt(APP_PRICE, 10) / 100).toFixed(2), currency: 'EUR' },
    isMock: true,
  };
}

// ─── Echte Mollie betaalflow ──────────────────────────────────────────────────
async function createMolliePayment(email, naam, reportId) {
  const mollieApiKey = process.env.MOLLIE_API_KEY;
  const redirectUrl = process.env.MOLLIE_REDIRECT_URL || `${APP_URL}/success`;
  const webhookUrl = process.env.MOLLIE_WEBHOOK_URL;

  const amountValue = (parseInt(APP_PRICE, 10) / 100).toFixed(2);

  const body = {
    amount: { currency: 'EUR', value: amountValue },
    description: `NetCongestie Navigator rapport, ${naam}`,
    redirectUrl: `${redirectUrl}?reportId=${reportId}`,
    metadata: { email, naam, reportId },
  };

  if (webhookUrl) {
    body.webhookUrl = webhookUrl;
  }

  const response = await fetch('https://api.mollie.com/v2/payments', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${mollieApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Mollie fout: ${error.detail || response.statusText}`);
  }

  const payment = await response.json();
  return {
    paymentId: payment.id,
    paymentUrl: payment._links.checkout.href,
    status: payment.status,
    amount: payment.amount,
    isMock: false,
  };
}

// ─── Handler ──────────────────────────────────────────────────────────────────
export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Ongeldige JSON' }) };
  }

  const { email, naam, reportId } = body;

  if (!email || !naam || !reportId) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'email, naam en reportId zijn verplicht' }),
    };
  }

  try {
    const mollieApiKey = process.env.MOLLIE_API_KEY;
    const useMock = !mollieApiKey || mollieApiKey.startsWith('test_xx') || mollieApiKey === 'mock';

    let payment;
    if (useMock) {
      // TODO: Replace with real Mollie integration when MOLLIE_API_KEY is set
      console.log('[MOCK] Mollie betaling aangemaakt voor:', email);
      payment = createMockPayment(email, naam, reportId);
    } else {
      payment = await createMolliePayment(email, naam, reportId);
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(payment),
    };
  } catch (err) {
    console.error('Betaalfout:', err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message || 'Betaling aanmaken mislukt' }),
    };
  }
};
