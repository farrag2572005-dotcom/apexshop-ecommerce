const crypto = require('crypto');

const STRIPE_API = 'https://api.stripe.com/v1';

function serialize(value, key = '', output = {}) {
  if (value === null || value === undefined) return output;
  if (Array.isArray(value)) {
    value.forEach((item, index) => serialize(item, key ? `${key}[${index}]` : `${index}`, output));
  } else if (typeof value === 'object') {
    Object.entries(value).forEach(([name, item]) => serialize(item, key ? `${key}[${name}]` : name, output));
  } else {
    output[key] = String(value);
  }
  return output;
}

function encodeForm(value) {
  const flat = serialize(value);
  return new URLSearchParams(flat).toString();
}

async function stripeRequest(path, params, method = 'POST') {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret || !secret.startsWith('sk_test_')) throw new Error('Valid Stripe test secret key is not configured');

  const response = await fetch(`${STRIPE_API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${secret}`,
      ...(method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {})
    },
    body: method === 'POST' ? encodeForm(params || {}) : undefined
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || `Stripe API request failed (${response.status})`);
  return data;
}

async function createCheckoutSession({ orderId, amount, items, customer, successUrl, cancelUrl }) {
  const amountMinor = Math.round(Number(amount) * 100);
  const params = {
    mode: 'payment',
    success_url: successUrl,
    cancel_url: cancelUrl,
    client_reference_id: String(orderId),
    customer_email: customer.email,
    'metadata[orderId]': String(orderId),
    'metadata[customerEmail]': customer.email
  };

  items.forEach((item, index) => {
    params[`line_items[${index}][price_data][currency]`] = 'usd';
    params[`line_items[${index}][price_data][unit_amount]`] = Math.round(Number(item.price) * 100);
    params[`line_items[${index}][price_data][product_data][name]`] = item.name;
    params[`line_items[${index}][quantity]`] = Number(item.quantity);
  });

  return stripeRequest('/checkout/sessions', params);
}

function retrieveCheckoutSession(sessionId) {
  return stripeRequest(`/checkout/sessions/${encodeURIComponent(sessionId)}`, {}, 'GET');
}

function verifyWebhookSignature(rawBody, signature) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) throw new Error('STRIPE_WEBHOOK_SECRET is not configured');
  if (!signature) throw new Error('Stripe signature header is missing');

  const parts = Object.fromEntries(signature.split(',').map((part) => {
    const separator = part.indexOf('=');
    return [part.slice(0, separator), part.slice(separator + 1)];
  }));
  const timestamp = parts.t;
  const expected = parts.v1;
  if (!timestamp || !expected) throw new Error('Invalid Stripe signature header');

  const payload = Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : String(rawBody);
  const digest = crypto.createHmac('sha256', webhookSecret).update(`${timestamp}.${payload}`, 'utf8').digest('hex');
  const digestBuffer = Buffer.from(digest, 'utf8');
  const signatureBuffer = Buffer.from(expected, 'utf8');
  if (digestBuffer.length !== signatureBuffer.length || !crypto.timingSafeEqual(digestBuffer, signatureBuffer)) {
    throw new Error('Webhook signature verification failed');
  }
  return true;
}

module.exports = { createCheckoutSession, retrieveCheckoutSession, verifyWebhookSignature };
