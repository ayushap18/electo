# Research Notes

Research last checked: 2026-04-27.

BallotGuide uses official or primary sources where possible. The content is intentionally process-focused and nonpartisan.

## India election process sources

1. Election Commission of India, "How to Register"  
   URL: https://www.eci.gov.in/faq/en/how-to-register/  
   Used for: eligibility, online registration, Form 6, qualifying dates, and checking enrollment status.

2. Voters Services Portal, "Forms Dashboard"  
   URL: https://voters.eci.gov.in/home/forms  
   Used for: official forms for registration, address change, corrections, and EPIC replacement.

3. Election Commission of India, "How to Vote"  
   URL: https://www.eci.gov.in/faq/en/how-to-vote/  
   Used for: voter list requirement, polling booth information, candidate information, dates, timings, identity cards, and EVM information.

4. Election Commission of India, "Model Code of Conduct"  
   URL: https://www.eci.gov.in/mcc/  
   Used for: campaign behavior, anti-bribery and anti-intimidation notes, polling-day cooperation, and restrictions such as canvassing near polling stations and public meetings during the 48-hour period ending with poll close.

5. Election Commission of India, "Candidate Nomination"  
   URL: https://www.eci.gov.in/candidate-nomination  
   Used for: online nomination support, affidavits, and security deposit support.

6. Election Commission of India, "EVM/VVPAT"  
   URL: https://www.eci.gov.in/evm-vvpat  
   Used for: simple explanation of EVM control unit, balloting unit, and VVPAT transparency.

7. Election Commission of India, "cVIGIL Citizen App"  
   URL: https://www.eci.gov.in/cvigil-app  
   Used for: reporting Model Code of Conduct violations with incident details, location, time, photos, or videos.

## United States election process and lookup sources

8. Vote.gov, "Register to Vote"  
   URL: https://vote.gov/register  
   Used for: official US registration guidance and the principle that deadlines vary by state or territory.

9. USAGov, "How, When, and Where to Vote"  
   URL: https://www.usa.gov/how-to-vote  
   Used for: early voting, absentee/vote-by-mail, and state-specific voting rules.

10. National Association of Secretaries of State, "Can I Vote"  
    URL: https://www.nass.org/can-I-vote  
    Used for: registration status, polling place, ID, absentee/early voting, and local official links.

## Google service sources

11. Google Civic Information API  
    URL: https://developers.google.com/civic-information/  
    Used for: supported US address lookup for polling places, early vote locations, candidate data, and election official information.

12. Gemini API documentation  
    URL: https://ai.google.dev/gemini-api/docs  
    Used for: optional Gemini answer generation endpoint design.

13. Google Calendar JavaScript quickstart  
    URL: https://developers.google.com/workspace/calendar/api/quickstart/js  
    Used for: documenting how to upgrade from no-auth Calendar reminder links to full OAuth Calendar API integration.

## Content decisions

- The app never invents exact election dates. Exact dates are election-specific and must come from official notifications or state/local authorities.
- The assistant gives process education, not legal advice.
- The assistant avoids political persuasion. It can explain how to compare official candidate information, but it does not recommend a party or candidate.
- India content is built from ECI sources; US content is built from Vote.gov, USAGov, NASS, and Google Civic Information API documentation.
