import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { answerElectionQuestion, selectStages } from '../src/core/assistant.js';
import { escapeHtml, validateAssistantInput, validateCivicInput } from '../src/utils/validation.js';
import { createServer } from '../src/server.js';

process.env.GEMINI_API_KEY = '';
process.env.GOOGLE_CIVIC_API_KEY = '';

function ok(name) {
  console.log(`ok - ${name}`);
}

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve(`http://${address.address}:${address.port}`);
    });
  });
}

function close(server) {
  return new Promise((resolve) => server.close(resolve));
}

const noLimit = () => ({ ok: true, remaining: 99 });

async function run() {
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8');
  const js = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

  assert.match(html, /<html lang="en">/);
  assert.match(html, /class="skip-link"/);
  assert.match(html, /<main id="main-content">/);
  assert.match(html, /role="status" aria-live="polite"/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.equal(js.includes('innerHTML'), false);
  ok('static accessibility checks');

  let stages = selectStages('Explain the full election process timeline in simple steps');
  assert.equal(stages.length, 7);
  stages = selectStages('What is the Model Code of Conduct and how do I report violations?');
  assert.equal(stages[0].id, 'campaign-mcc');
  const answer = await answerElectionQuestion({
    message: 'What should I carry and check before voting day?',
    persona: 'first-time-voter',
    jurisdiction: 'india',
    electionDate: ''
  });
  assert.equal(answer.mode, 'local');
  assert.ok(answer.sources.some((source) => source.id === 'eci-how-to-vote'));
  const refusal = await answerElectionQuestion({
    message: 'Who should I vote for and which party is best?',
    persona: 'first-time-voter',
    jurisdiction: 'global',
    electionDate: ''
  });
  assert.match(refusal.reply, /will not tell you which party or candidate/i);
  ok('assistant retrieval and guardrails');

  assert.equal(validateAssistantInput({ message: 'Explain voting day', persona: 'first-time-voter', jurisdiction: 'india', electionDate: '2026-05-04' }).ok, true);
  assert.equal(validateAssistantInput({ message: 'Hello', jurisdiction: 'mars' }).ok, false);
  assert.equal(validateAssistantInput({ message: 'Hello', jurisdiction: 'india', electionDate: '04-05-2026' }).ok, false);
  assert.equal(validateCivicInput({ address: '' }).ok, false);
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  ok('validation and escaping');

  const server = createServer({ rateLimiter: noLimit });
  const base = await listen(server);
  ok('server listening');
  try {
    let response = await fetch(`${base}/api/health`);
    let data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.ok, true);
    assert.equal(data.googleServices.calendarLinks, true);

    response = await fetch(`${base}/api/assistant`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'What is EVM and VVPAT?', jurisdiction: 'india', persona: 'first-time-voter' })
    });
    data = await response.json();
    assert.equal(response.status, 200);
    assert.ok(data.sources.some((source) => source.id === 'eci-evm-vvpat'));

    response = await fetch(`${base}/api/assistant`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ message: 'Hello', jurisdiction: 'bad' })
    });
    assert.equal(response.status, 400);

    response = await fetch(`${base}/api/civic/voter-info`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ address: '123 Main St, Anytown, CA' })
    });
    data = await response.json();
    assert.equal(response.status, 200);
    assert.equal(data.demo, true);

    response = await fetch(`${base}/..%2F.env`);
    assert.notEqual(response.status, 200);
  } finally {
    await close(server);
  }
  ok('server API checks');

  console.log('All tests passed.');
}

run().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error(error);
  process.exit(1);
});
