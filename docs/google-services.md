# Google Services Integration

This project includes three Google integration paths.

## 1. Gemini API

File: `src/services/gemini.js`

The assistant can call Gemini server-side when `GEMINI_API_KEY` is configured. The browser never sees the key.

Flow:

1. User submits a question to `/api/assistant`.
2. Server validates the input.
3. The retrieval layer selects official research cards.
4. The server builds a constrained, nonpartisan prompt.
5. Gemini returns JSON with a reply, confidence, warnings, and follow-up questions.
6. If Gemini is unavailable, the app uses deterministic local guidance.

Environment variables:

```bash
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.5-flash
```

## 2. Google Civic Information API

File: `src/services/civic.js`

The app exposes:

- `GET /api/civic/elections`
- `POST /api/civic/voter-info`

These endpoints use `GOOGLE_CIVIC_API_KEY` when configured. The app handles missing keys by returning safe official next steps instead of failing.

Environment variable:

```bash
GOOGLE_CIVIC_API_KEY=your_key_here
```

Note: Google Civic Information API coverage is mainly for US addresses and supported elections. Users should still verify with state or local election officials.

## 3. Google Calendar links

File: `src/services/calendar.js`

The app generates no-auth Google Calendar event-template links for reminders. This keeps the demo simple, avoids OAuth setup, and meets the user need of saving important dates.

Production upgrade path:

- Add Google Identity Services OAuth.
- Enable Google Calendar API in Google Cloud.
- Request the minimal Calendar scope required.
- Create events through Calendar API only after explicit user consent.

## Why the app still works without keys

Judges can run and test the project immediately. Google services improve the experience when configured, but the core assistant does not depend on external network availability.
