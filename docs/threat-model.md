# Threat Model

## Assets

- API keys for Gemini and Google Civic Information API.
- User-entered questions and optional election date.
- Optional US address for Civic Information lookup.
- Integrity of election guidance.

## Main risks and mitigations

### API key exposure

Risk: Google API keys could be exposed in browser code.

Mitigation: All Google service calls are server-side. The frontend calls only local `/api/*` endpoints. `.env` is ignored by Git.

### Prompt injection and misinformation

Risk: A user may ask the assistant to invent dates, persuade voters, or ignore source limits.

Mitigation: The Gemini prompt is grounded in selected research cards, instructs the model not to invent dates, and refuses partisan persuasion. The app has deterministic fallback logic when Gemini is unavailable or fails.

### XSS

Risk: User input or model output could be rendered as executable HTML.

Mitigation: The frontend renders dynamic content with `textContent` and DOM node creation, not `innerHTML`. Server responses are JSON only.

### Denial of service

Risk: Repeated requests or large JSON bodies could exhaust resources.

Mitigation: API rate limiting and a 100 KB request body cap are enforced.

### Static file traversal

Risk: A crafted path could read files outside `public/`.

Mitigation: Static paths are normalized and must remain under the public directory.

### Cross-origin abuse

Risk: A malicious website could call the API.

Mitigation: Production deployments can set `ALLOWED_ORIGIN`. Security headers restrict framing and browser capabilities.

### Privacy

Risk: Optional US address lookup may contain sensitive location data.

Mitigation: The server does not store requests. The Civic endpoint is optional and explains when it is in demo mode. Production deployments should add HTTPS, logging minimization, and privacy disclosures.

## Non-goals

- This project does not replace official election authorities.
- This project does not verify voter identity or store voter records.
- This project does not provide legal advice or partisan recommendations.
