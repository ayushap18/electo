const CIVIC_BASE = 'https://www.googleapis.com/civicinfo/v2';

async function getJson(url, timeoutMs = 7000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      return { ok: false, status: response.status, error: (await response.text()).slice(0, 300) };
    }
    return { ok: true, data: await response.json() };
  } catch (error) {
    return { ok: false, status: 503, error: error.message };
  } finally {
    clearTimeout(timer);
  }
}

export async function listCivicElections() {
  const apiKey = process.env.GOOGLE_CIVIC_API_KEY;
  if (!apiKey) {
    return {
      demo: true,
      elections: [],
      message: 'Set GOOGLE_CIVIC_API_KEY to fetch live supported US elections from Google Civic Information API.'
    };
  }
  const url = `${CIVIC_BASE}/elections?key=${encodeURIComponent(apiKey)}`;
  const result = await getJson(url);
  if (!result.ok) {
    return { demo: false, elections: [], error: `Google Civic request failed with ${result.status}.` };
  }
  return {
    demo: false,
    elections: result.data.elections || []
  };
}

export async function fetchVoterInfo({ address, electionId }) {
  const apiKey = process.env.GOOGLE_CIVIC_API_KEY;
  if (!apiKey) {
    return {
      demo: true,
      normalizedInput: { address, electionId },
      message: 'Live Google Civic lookup is disabled because GOOGLE_CIVIC_API_KEY is not set.',
      nextSteps: [
        'Use Vote.gov for registration and deadline information.',
        'Use Can I Vote or a state election office to verify registration, polling place, ID, and absentee or early voting rules.',
        'Set GOOGLE_CIVIC_API_KEY in .env to enable this endpoint.'
      ]
    };
  }
  const query = new URLSearchParams({ address, key: apiKey });
  if (electionId) query.set('electionId', electionId);
  const url = `${CIVIC_BASE}/voterinfo?${query.toString()}`;
  const result = await getJson(url);
  if (!result.ok) {
    return {
      demo: false,
      error: `Google Civic voterInfo lookup failed with ${result.status}.`,
      nextSteps: [
        'Confirm the address is complete and in the United States.',
        'Use your state or local election office when Google Civic does not have coverage for the selected election.'
      ]
    };
  }
  return { demo: false, ...result.data };
}
