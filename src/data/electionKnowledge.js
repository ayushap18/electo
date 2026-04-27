export const SOURCE_LAST_CHECKED = '2026-04-27';

export const sources = [
  {
    id: 'eci-register',
    title: 'Election Commission of India - How to Register',
    url: 'https://www.eci.gov.in/faq/en/how-to-register/',
    jurisdiction: 'India',
    notes: 'Online registration for Indian citizens who are 18 on a qualifying date; Form 6 for general voters; check enrollment status after applying.'
  },
  {
    id: 'eci-forms',
    title: 'Voters Services Portal - Forms Dashboard',
    url: 'https://voters.eci.gov.in/home/forms',
    jurisdiction: 'India',
    notes: 'Official forms for new voter registration, address change, corrections, and EPIC replacement.'
  },
  {
    id: 'eci-how-to-vote',
    title: 'Election Commission of India - How to Vote',
    url: 'https://www.eci.gov.in/faq/en/how-to-vote/',
    jurisdiction: 'India',
    notes: 'A person can vote only when their name appears in the voter list/electoral roll; voters can find polling booth, candidate, dates, timings, identity cards, and EVM information.'
  },
  {
    id: 'eci-mcc',
    title: 'Election Commission of India - Model Code of Conduct',
    url: 'https://www.eci.gov.in/mcc/',
    jurisdiction: 'India',
    notes: 'MCC guidance for parties and candidates, including peaceful polling, no bribery or intimidation, and restrictions on campaigning near polling stations and during the silence period.'
  },
  {
    id: 'eci-nomination',
    title: 'Election Commission of India - Candidate Nomination',
    url: 'https://www.eci.gov.in/candidate-nomination',
    jurisdiction: 'India',
    notes: 'Online nomination support lets candidates fill nomination forms, upload affidavits, and deposit security money online.'
  },
  {
    id: 'eci-evm-vvpat',
    title: 'Election Commission of India - EVM/VVPAT',
    url: 'https://www.eci.gov.in/evm-vvpat',
    jurisdiction: 'India',
    notes: 'EVMs include a control unit and balloting unit; VVPAT provides a paper audit trail for transparency.'
  },
  {
    id: 'eci-cvigil',
    title: 'Election Commission of India - cVIGIL Citizen App',
    url: 'https://www.eci.gov.in/cvigil-app',
    jurisdiction: 'India',
    notes: 'cVIGIL lets citizens report Model Code of Conduct violations with location, time, photos, or videos and track complaint progress.'
  },
  {
    id: 'vote-gov-register',
    title: 'Vote.gov - Register to Vote',
    url: 'https://vote.gov/register',
    jurisdiction: 'United States',
    notes: 'Official US government voter registration portal; deadlines and requirements vary by state or territory.'
  },
  {
    id: 'usa-gov-how-to-vote',
    title: 'USAGov - How, When, and Where to Vote',
    url: 'https://www.usa.gov/how-to-vote',
    jurisdiction: 'United States',
    notes: 'Explains in-person, early, absentee, and vote-by-mail options; voters should meet state deadlines and check requirements.'
  },
  {
    id: 'nass-can-i-vote',
    title: 'NASS - Can I Vote',
    url: 'https://www.nass.org/can-I-vote',
    jurisdiction: 'United States',
    notes: 'Nonpartisan portal created by state election officials linking to registration, status, polling place, ID, absentee, early voting, and election official resources.'
  },
  {
    id: 'google-civic-info',
    title: 'Google Civic Information API',
    url: 'https://developers.google.com/civic-information/',
    jurisdiction: 'United States',
    notes: 'Google service for elected-representative and supported-election information, including polling places, early vote locations, candidates, and election officials for US residential addresses when available.'
  },
  {
    id: 'google-gemini',
    title: 'Gemini API - Google AI for Developers',
    url: 'https://ai.google.dev/gemini-api/docs',
    jurisdiction: 'Global',
    notes: 'Google Gemini API documentation used for the optional server-side natural-language assistant integration.'
  },
  {
    id: 'google-calendar',
    title: 'Google Calendar API - JavaScript Quickstart',
    url: 'https://developers.google.com/workspace/calendar/api/quickstart/js',
    jurisdiction: 'Global',
    notes: 'Official guidance for Google Calendar integration. This project uses no-auth Google Calendar event links by default and documents OAuth upgrade steps.'
  }
];

export const personas = [
  {
    id: 'first-time-voter',
    label: 'First-time voter',
    goals: ['Check eligibility', 'Register or update details', 'Know what to carry', 'Understand voting day']
  },
  {
    id: 'candidate-agent',
    label: 'Candidate or campaign volunteer',
    goals: ['Understand nomination', 'Track MCC responsibilities', 'Know polling-day restrictions', 'Prepare for counting']
  },
  {
    id: 'teacher',
    label: 'Teacher or civic educator',
    goals: ['Explain the process simply', 'Use neutral classroom activities', 'Avoid partisan content']
  },
  {
    id: 'accessibility',
    label: 'Voter needing accessibility support',
    goals: ['Find accessible options', 'Plan documents and assistance', 'Know complaint channels']
  },
  {
    id: 'election-worker',
    label: 'Election worker',
    goals: ['Explain roles', 'Understand polling flow', 'Communicate clearly to voters']
  }
];

export const timelineStages = [
  {
    id: 'eligibility-registration',
    title: '1. Eligibility and registration',
    shortTitle: 'Register',
    timing: 'Months before voting, and before the jurisdiction deadline',
    summary: 'The first step is to confirm eligibility, register, update details after a move or name change, and verify that your name appears on the official voter list.',
    keywords: ['register', 'registration', 'eligibility', 'form 6', 'voter list', 'electoral roll', 'status', 'epic', 'voter id', 'address change', 'deadline'],
    steps: [
      'Check age, citizenship, residence, and any local eligibility rules.',
      'Submit the correct voter registration or update form through the official election authority portal.',
      'Save the acknowledgement/reference number and track the application status.',
      'Before polling, verify that your name appears in the official voter list/electoral roll.'
    ],
    india: [
      'For India, ECI says eligible citizens who have attained 18 years on a qualifying date can register online; general voters use Form 6.',
      'Use the Voters Services Portal forms dashboard for Form 6, address change, corrections, and EPIC replacement.',
      'The qualifying dates listed by ECI are January 1, April 1, July 1, and October 1 of the revision year.'
    ],
    us: [
      'For the United States, registration deadlines and methods vary by state or territory. Vote.gov and state election offices are the source of truth.',
      'Use Can I Vote or your state election office to check registration status and polling-place information.'
    ],
    commonMistakes: [
      'Assuming a voter card alone is enough without checking the latest voter list.',
      'Missing the registration/update deadline after moving.',
      'Using unofficial websites that collect unnecessary personal data.'
    ],
    sourceIds: ['eci-register', 'eci-forms', 'eci-how-to-vote', 'vote-gov-register', 'nass-can-i-vote']
  },
  {
    id: 'schedule-notification',
    title: '2. Election announcement and official schedule',
    shortTitle: 'Schedule',
    timing: 'When the election authority announces the poll program',
    summary: 'The election authority publishes dates such as notification, nomination, scrutiny, withdrawal, polling, and counting. Exact dates differ by election.',
    keywords: ['schedule', 'timeline', 'dates', 'notification', 'poll date', 'counting date', 'when', 'phase', 'calendar'],
    steps: [
      'Find the official election schedule for your constituency or state.',
      'Note registration/update cutoffs, nomination deadlines, campaign silence periods, poll hours, and counting date.',
      'Add important dates to a calendar and confirm them again near voting day.'
    ],
    india: [
      'For India, the official ECI/CEO notification is the authoritative source for the actual dates and phases.',
      'Once the election is announced, the Model Code of Conduct generally becomes the key behavioral framework for parties and candidates.'
    ],
    us: [
      'For the United States, election dates and deadlines are administered by state and local election offices. Google Civic Information API can return supported election data for US addresses when available.'
    ],
    commonMistakes: [
      'Relying on social media screenshots for dates.',
      'Confusing poll date with registration deadline or early voting windows.'
    ],
    sourceIds: ['eci-mcc', 'google-civic-info', 'vote-gov-register', 'usa-gov-how-to-vote']
  },
  {
    id: 'nomination-candidates',
    title: '3. Candidate nomination and scrutiny',
    shortTitle: 'Nomination',
    timing: 'After notification and before campaign finalization',
    summary: 'Candidates file nomination papers, affidavits, and required deposits. Election officials scrutinize nominations and publish the final list of candidates after withdrawals.',
    keywords: ['candidate', 'nomination', 'affidavit', 'deposit', 'scrutiny', 'withdrawal', 'symbol', 'agent'],
    steps: [
      'Candidate prepares nomination paper, affidavits, declarations, and required deposit.',
      'Returning Officer receives and scrutinizes documents under the election rules.',
      'Valid nominations proceed to the ballot; withdrawals happen within the official window.',
      'Voters review official candidate lists and affidavits before voting.'
    ],
    india: [
      'ECI provides online nomination support so candidates can fill the nomination form, upload affidavit material, and deposit security money online.'
    ],
    us: [
      'Candidate filing rules vary by state and office. Voters should use state/local election office candidate lists for official ballot information.'
    ],
    commonMistakes: [
      'Treating campaign posters as the final candidate list.',
      'Forgetting that nomination and withdrawal dates are strict.'
    ],
    sourceIds: ['eci-nomination', 'nass-can-i-vote']
  },
  {
    id: 'campaign-mcc',
    title: '4. Campaign period and rules',
    shortTitle: 'Campaign',
    timing: 'From announcement through the campaign period, ending before poll close according to law/rules',
    summary: 'Campaigning is allowed within rules designed to keep the election fair, peaceful, and free from intimidation, bribery, and misuse of public resources.',
    keywords: ['campaign', 'mcc', 'model code', 'code of conduct', 'bribery', 'silence period', 'rally', 'complaint', 'violation', 'cvigil'],
    steps: [
      'Follow official campaign permissions and expenditure rules.',
      'Avoid intimidation, bribery, hate speech, impersonation, and campaigning where restricted.',
      'Respect silence-period and polling-station restrictions.',
      'Report violations through official complaint channels.'
    ],
    india: [
      'ECI MCC guidance restricts conduct such as bribery, voter intimidation, impersonation, canvassing within 100 meters of polling stations, and public meetings during the 48 hours ending with the close of poll.',
      'cVIGIL lets citizens report MCC violations with incident details, location, time, photos, or videos.'
    ],
    us: [
      'Campaigning and electioneering buffer-zone rules vary by state and locality; check the state or local election office.'
    ],
    commonMistakes: [
      'Sharing unverified campaign misinformation.',
      'Assuming all campaign activity is allowed at or near the polling place.'
    ],
    sourceIds: ['eci-mcc', 'eci-cvigil', 'nass-can-i-vote']
  },
  {
    id: 'pre-poll-readiness',
    title: '5. Before voting day',
    shortTitle: 'Prepare',
    timing: 'One to two weeks before voting, then again the day before',
    summary: 'Prepare by checking your name, polling place, documents, transportation, accessibility needs, and ballot/candidate information.',
    keywords: ['polling booth', 'polling place', 'what to carry', 'id', 'document', 'accessibility', 'voter slip', 'prepare', 'before election'],
    steps: [
      'Verify your registration and polling location through official tools.',
      'Confirm accepted identity documents and poll hours.',
      'Review official candidate and ballot information.',
      'Plan accessibility support, transport, childcare, and time off if needed.'
    ],
    india: [
      'ECI says voters can find polling booth, contesting candidates, election dates and timings, identity cards, and EVM information through official channels.'
    ],
    us: [
      'US voters should check state-specific ID requirements, early voting, absentee/vote-by-mail rules, and polling place details.'
    ],
    commonMistakes: [
      'Waiting until polling day to discover a changed polling place.',
      'Bringing only a non-accepted document where ID is required.'
    ],
    sourceIds: ['eci-how-to-vote', 'usa-gov-how-to-vote', 'nass-can-i-vote']
  },
  {
    id: 'polling-day',
    title: '6. Voting day',
    shortTitle: 'Vote',
    timing: 'During official poll hours',
    summary: 'At the polling place, officials verify eligibility, issue access to the ballot/EVM, protect secrecy, and guide voters through the process.',
    keywords: ['vote', 'voting', 'poll day', 'evm', 'vvpat', 'ballot', 'queue', 'ink', 'polling station', 'secrecy', 'mistake'],
    steps: [
      'Arrive during official poll hours and follow polling staff instructions.',
      'Show required identification or complete the local verification process.',
      'Cast your vote privately. Ask an official for procedural help if needed.',
      'Do not photograph a secret ballot unless your jurisdiction expressly allows it.'
    ],
    india: [
      'In India, ECI states that EVMs include a control unit and balloting unit; VVPAT is part of the transparency process.',
      'Polling-day MCC guidance asks parties and candidates to cooperate with election duty officers and keep polling peaceful and orderly.'
    ],
    us: [
      'In the United States, voting methods differ by state and may include in-person Election Day voting, early voting, absentee voting, and vote by mail.'
    ],
    commonMistakes: [
      'Leaving the polling place without asking officials if a procedural issue occurs.',
      'Sharing photos or personal information in a way that violates local rules.'
    ],
    sourceIds: ['eci-how-to-vote', 'eci-evm-vvpat', 'eci-mcc', 'usa-gov-how-to-vote']
  },
  {
    id: 'counting-results',
    title: '7. Counting, results, and post-election follow-up',
    shortTitle: 'Results',
    timing: 'After polls close, on the official counting date',
    summary: 'Votes are secured, counted under official procedures, and results are declared through the election authority. Voters should rely on official result portals.',
    keywords: ['counting', 'results', 'winner', 'declaration', 'evm counting', 'vvpat slips', 'strong room', 'recount'],
    steps: [
      'Use official result portals or state/local election offices for final results.',
      'Understand that unofficial media projections may differ before final declaration.',
      'Look for official explanations of counting, audit, or recount procedures when relevant.',
      'Keep civic follow-up nonpartisan: track promises, attend public meetings, and contact representatives.'
    ],
    india: [
      'For India, EVM/VVPAT materials and official counting procedures are governed by ECI instructions and manuals.'
    ],
    us: [
      'For the United States, certification, canvass, audits, and recount rules vary by state and local jurisdiction.'
    ],
    commonMistakes: [
      'Treating early leads or exit polls as official results.',
      'Sharing unverified fraud claims without evidence from official processes.'
    ],
    sourceIds: ['eci-evm-vvpat', 'nass-can-i-vote', 'usa-gov-how-to-vote']
  }
];

export const glossary = [
  {
    term: 'Electoral roll / voter list',
    plain: 'The official list of people allowed to vote in a constituency or polling area.',
    relatedStage: 'eligibility-registration'
  },
  {
    term: 'Polling place / polling booth',
    plain: 'The official location where a voter casts a ballot or uses an EVM.',
    relatedStage: 'pre-poll-readiness'
  },
  {
    term: 'Model Code of Conduct (MCC)',
    plain: 'India-specific election conduct guidance for parties and candidates during elections to support a level playing field.',
    relatedStage: 'campaign-mcc'
  },
  {
    term: 'EVM',
    plain: 'Electronic Voting Machine. In India, ECI describes it as a system with a control unit and balloting unit.',
    relatedStage: 'polling-day'
  },
  {
    term: 'VVPAT',
    plain: 'Voter Verifiable Paper Audit Trail, used with EVMs to increase transparency.',
    relatedStage: 'polling-day'
  },
  {
    term: 'Nomination',
    plain: 'The official step where a candidate files required papers to contest an election.',
    relatedStage: 'nomination-candidates'
  },
  {
    term: 'Silence period',
    plain: 'A period before the close of poll during which certain campaigning is restricted. Details depend on the jurisdiction.',
    relatedStage: 'campaign-mcc'
  },
  {
    term: 'Early voting',
    plain: 'A US voting option in some states where eligible voters can vote in person before Election Day.',
    relatedStage: 'pre-poll-readiness'
  },
  {
    term: 'Absentee / vote by mail',
    plain: 'A method of voting by mailed or returned ballot. US rules vary by state and deadline.',
    relatedStage: 'pre-poll-readiness'
  }
];

export const quickPrompts = [
  'I am a first-time voter. What should I do first?',
  'Explain the election timeline in simple steps.',
  'What should I carry on voting day?',
  'What is the Model Code of Conduct?',
  'How do nominations work?',
  'How are EVM and VVPAT used?',
  'How can I report a campaign-rule violation?',
  'Create a checklist for the week before voting.'
];

export function getSourceById(id) {
  return sources.find((source) => source.id === id);
}
