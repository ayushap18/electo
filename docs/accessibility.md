# Accessibility Notes

BallotGuide is designed to be usable by keyboard, screen reader, low-vision, and reduced-motion users.

## Implemented features

- Semantic landmarks: `header`, `nav`, `main`, `section`, `footer`.
- A skip link to jump directly to main content.
- Meaningful heading hierarchy.
- Labels for all form controls.
- `aria-live` regions for status, answer updates, checklist/calendar updates, and Civic lookup results.
- Visible `:focus-visible` outline.
- High contrast toggle.
- Large text toggle.
- Reduced motion support through `prefers-reduced-motion`.
- Keyboard-friendly timeline using native `details` and `summary`.
- Print styles for classroom and offline use.
- Minimum 44px tap target sizing for primary controls.
- Dynamic content inserted with DOM APIs and text nodes, which helps screen readers and reduces XSS risk.

## Manual checks to perform

1. Navigate the whole page with Tab and Shift+Tab.
2. Activate timeline cards with Enter/Space on `summary`.
3. Submit a question and confirm the status region announces progress.
4. Enable high contrast and large text.
5. Test at 200 percent browser zoom.
6. Print or save to PDF and confirm the key guide content remains readable.
7. Run a screen reader smoke test with NVDA, VoiceOver, or ChromeVox.

## Known limitations

- The app is English-only in this submission. A production system should add localization and plain-language translations.
- Exact accessibility services at polling places vary by jurisdiction; the app tells users to verify with official election authorities.
