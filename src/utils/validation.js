const MAX_MESSAGE_LENGTH = 1200;
const MAX_ADDRESS_LENGTH = 300;
const SAFE_ID = /^[a-z0-9-]+$/i;

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function normalizeText(value, maxLength = MAX_MESSAGE_LENGTH) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

export function validateAssistantInput(body = {}) {
  const message = normalizeText(body.message);
  const persona = normalizeText(body.persona || 'first-time-voter', 64);
  const jurisdiction = normalizeText(body.jurisdiction || 'india', 32).toLowerCase();
  const electionDate = normalizeText(body.electionDate || '', 32);

  if (!message) {
    return { ok: false, status: 400, error: 'Message is required.' };
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return { ok: false, status: 413, error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` };
  }
  if (!SAFE_ID.test(persona)) {
    return { ok: false, status: 400, error: 'Persona is invalid.' };
  }
  if (!['india', 'us', 'global'].includes(jurisdiction)) {
    return { ok: false, status: 400, error: 'Jurisdiction must be india, us, or global.' };
  }
  if (electionDate && !/^\d{4}-\d{2}-\d{2}$/.test(electionDate)) {
    return { ok: false, status: 400, error: 'Election date must use YYYY-MM-DD format.' };
  }
  return { ok: true, data: { message, persona, jurisdiction, electionDate } };
}

export function validateCivicInput(body = {}) {
  const address = normalizeText(body.address, MAX_ADDRESS_LENGTH);
  const electionId = normalizeText(body.electionId || '', 40);

  if (!address) {
    return { ok: false, status: 400, error: 'A US residential address is required for Civic Information lookup.' };
  }
  if (address.length > MAX_ADDRESS_LENGTH) {
    return { ok: false, status: 413, error: `Address must be ${MAX_ADDRESS_LENGTH} characters or fewer.` };
  }
  if (electionId && !/^[0-9A-Za-z_-]+$/.test(electionId)) {
    return { ok: false, status: 400, error: 'Election ID contains unsupported characters.' };
  }
  return { ok: true, data: { address, electionId } };
}

export function isProduction() {
  return process.env.NODE_ENV === 'production';
}
