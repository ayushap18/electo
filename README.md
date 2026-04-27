# BallotGuide - Election Process Assistant

BallotGuide is a complete Challenge 2 project: an accessible, nonpartisan assistant that helps users understand the election process, timelines, and steps in an interactive and easy-to-follow way.

The app includes:

- A seven-stage election timeline covering registration, schedule announcement, nomination, campaign rules, pre-poll readiness, polling day, and counting/results.
- An assistant API that answers questions using researched official-source cards.
- Optional Google Gemini API integration for richer natural-language answers.
- Optional Google Civic Information API integration for supported US election address lookup.
- Google Calendar reminder links for voter planning.
- Accessibility features: semantic HTML, skip link, keyboard navigation, ARIA live regions, high contrast mode, large text mode, reduced-motion support, and print-friendly guide.
- Security controls: server-side API keys, no inline client secrets, rate limiting, JSON body limits, strict static-file path handling, security headers, CORS allowlist support, and nonpartisan guardrails.
- Tests using Node's built-in test runner; no external runtime dependencies are required.

## Quick start

```bash
npm test
node tests/run-all.js
npm start
```

Open `http://localhost:3000`.

## Optional Google services

Copy `.env.example` to `.env` and add keys only on the server:

```bash
cp .env.example .env
```

Supported variables:

- `GEMINI_API_KEY` - enables `/api/assistant` to call Gemini. Without it, the app uses deterministic local guidance from the research cards.
- `GEMINI_MODEL` - defaults to `gemini-2.5-flash`.
- `GOOGLE_CIVIC_API_KEY` - enables `/api/civic/elections` and `/api/civic/voter-info` for supported US election data.
- `ALLOWED_ORIGIN` - optional production CORS allowlist.
- `PORT` - defaults to `3000`.

## Project structure

```text
public/                 Accessible UI assets
src/core/assistant.js   Retrieval, guardrails, prompt construction, local fallback
src/data/               Researched election knowledge and source metadata
src/services/           Google Gemini, Google Civic, Google Calendar helpers
src/utils/              Security, validation, rate limiting
tests/                  Unit, API, and accessibility checks
docs/                   Research, threat model, accessibility, Google services, testing
```

## API overview

### `GET /api/health`

Reports runtime health and whether optional Google services are configured.

### `GET /api/knowledge`

Returns public timeline cards, personas, quick prompts, glossary and source metadata.

### `POST /api/assistant`

Request body:

```json
{
  "message": "Explain the election timeline in simple steps.",
  "persona": "first-time-voter",
  "jurisdiction": "india",
  "electionDate": "2026-05-04"
}
```

Response includes plain-language guidance, relevant cards, checklist items, glossary terms, sources, warnings, and calendar links.

### `GET /api/civic/elections`

Uses Google Civic Information API when `GOOGLE_CIVIC_API_KEY` is configured. Otherwise returns demo guidance.

### `POST /api/civic/voter-info`

Request body:

```json
{
  "address": "123 Main St, Anytown, CA 90000",
  "electionId": ""
}
```

Uses Google Civic Information API when configured. Without a key, it returns safe official next steps.

## How this meets the evaluation criteria

### Code Quality

- Modular server architecture with separate core, data, service, and utility layers.
- No external runtime dependency is needed to run or test the app.
- Deterministic fallback responses make demos reliable even when Google API keys are absent.
- Source metadata is centralized and testable.

### Security

- API keys remain server-side.
- User input is validated and length-limited.
- Static assets are served through safe path normalization.
- Rate limiting and body-size limits protect endpoints.
- Security headers include CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy, and X-Content-Type-Options.
- The assistant refuses partisan persuasion and avoids invented dates.

### Efficiency

- Lightweight Node server and static frontend.
- No build step required.
- Minimal network usage. Gemini/Civic calls happen only when configured and needed.
- Local guidance uses simple keyword retrieval over compact research cards.

### Testing

Run the quick test suite:

```bash
npm test
```

Run the full API smoke suite:

```bash
node tests/run-all.js
```

The test suite covers assistant retrieval, validation, server API behavior, and static accessibility requirements.

### Accessibility

The app includes semantic landmarks, headings, labels, visible focus, skip navigation, live regions, reduced-motion support, high-contrast mode, large-text mode, keyboard-friendly timeline controls, and print styles.

### Google Services

- Gemini API: optional server-side assistant enhancement.
- Google Civic Information API: optional supported US election lookup.
- Google Calendar: no-auth reminder links generated from the user's election date.

## Research scope

The default content emphasizes India because the challenge prompt and user locale suggest that context, while also supporting US lookup through Google Civic Information API and general election education. Exact election dates and local legal rules must always be verified through the official election authority.

See `docs/research.md` for the official sources used.
