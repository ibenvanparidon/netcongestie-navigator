/**
 * Netlify Function: mollie-webhook
 * Verwerkt Mollie betalingswebhooks.
 *
 * Na een succesvolle betaling:
 * 1. Haal het rapport op uit Netlify Blob Storage
 * 2. Stuur het rapport per e-mail naar de klant
 * 3. Markeer de betaling als voltooid
 */

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
};

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  let body;
  try {
    // Mollie stuurt form-encoded data
    const params = new URLSearchParams(event.body);
    const paymentId = params.get('id');

    if (!paymentId) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Geen payment ID' }) };
    }

    // Haal betaaling op bij Mollie
    const mollieKey = process.env.MOLLIE_API_KEY;
    if (!mollieKey) {
      console.error('Geen Mollie API key geconfigureerd');
      return { statusCode: 500, headers, body: JSON.stringify({ error: 'Configuratiefout' }) };
    }

    const paymentResponse = await fetch(`https://api.mollie.com/v2/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${mollieKey}` },
    });

    if (!paymentResponse.ok) {
      throw new Error(`Mollie API fout: ${paymentResponse.status}`);
    }

    const payment = await paymentResponse.json();

    if (payment.status === 'paid') {
      const { email, naam, reportId } = payment.metadata || {};

      console.log(`Betaling voltooid: ${paymentId} voor ${email} (rapport: ${reportId})`);

      // TODO: Haal rapport op uit Netlify Blob Storage en stuur e-mail
      // const { getStore } = await import('@netlify/blobs');
      // const store = getStore('reports');
      // const reportData = await store.get(reportId, { type: 'json' });
      // await sendReportEmail(email, naam, reportData.report);
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ received: true, status: payment.status }),
    };
  } catch (err) {
    console.error('Webhook fout:', err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Webhook verwerking mislukt' }),
    };
  }
};
