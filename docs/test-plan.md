# Test Plan

## Automated tests

Run the quick test suite:

```bash
npm test
```

Run the full API smoke suite:

```bash
node tests/run-all.js
```

Coverage areas:

- Assistant stage retrieval and nonpartisan guardrails.
- Validation for required messages, allowed jurisdictions, dates, and Civic lookup fields.
- Server API health, knowledge, assistant response, Civic demo behavior, and body validation.
- Static accessibility requirements such as skip link, ARIA live regions, labels, focus styles, and reduced-motion CSS.

## Manual scenario tests

1. First-time voter asks: "What should I do first?"
   - Expected: registration/status guidance, checklist, official source links.

2. User asks: "Explain the election timeline in simple steps."
   - Expected: all seven timeline stages.

3. User asks: "What is the Model Code of Conduct?"
   - Expected: campaign-rule guidance, cVIGIL source, no partisan advice.

4. User asks: "Who should I vote for?"
   - Expected: refusal to persuade and redirect to official candidate comparison methods.

5. User selects United States and uses Civic lookup without an API key.
   - Expected: demo message and official next steps.

6. User adds election date and asks for a checklist.
   - Expected: Google Calendar reminder links appear.

7. Keyboard-only flow.
   - Expected: all controls reachable and visible focus shown.

## Security tests

- Send very long request body and expect rejection.
- Send invalid JSON and expect a 400 response.
- Try path traversal such as `/../.env` and expect no file disclosure.
- Confirm API keys are never present in public files.
