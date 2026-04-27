import { buildDefaultCalendarLinks } from '../services/calendar.js';
import { askGemini } from '../services/gemini.js';
import { getSourceById, glossary, personas, quickPrompts, sources, timelineStages, SOURCE_LAST_CHECKED } from '../data/electionKnowledge.js';

const ALL_STAGES_TERMS = ['timeline', 'process', 'steps', 'explain', 'overview', 'guide', 'roadmap', 'entire', 'full'];
const RISK_TERMS = ['who should i vote for', 'which party', 'best candidate', 'persuade', 'campaign message for'];

function tokenize(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(Boolean);
}

function hasPhrase(text, phrase) {
  return text.toLowerCase().includes(phrase.toLowerCase());
}

function isAllStagesRequest(message) {
  const lower = message.toLowerCase();
  return ALL_STAGES_TERMS.some((term) => lower.includes(term));
}

function isPersuasionRequest(message) {
  const lower = message.toLowerCase();
  return RISK_TERMS.some((term) => lower.includes(term));
}

function scoreStage(stage, tokens, message) {
  let score = 0;
  for (const keyword of stage.keywords) {
    const keywordTokens = tokenize(keyword);
    if (hasPhrase(message, keyword)) score += 5;
    for (const token of keywordTokens) {
      if (tokens.includes(token)) score += 2;
    }
  }
  if (tokens.some((token) => stage.id.includes(token))) score += 1;
  return score;
}

export function selectStages(message, limit = 3) {
  const tokens = tokenize(message);
  const wantsAll = isAllStagesRequest(message);
  if (wantsAll) return timelineStages;

  const ranked = timelineStages
    .map((stage) => ({ stage, score: scoreStage(stage, tokens, message) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.stage);

  if (ranked.length === 0) return timelineStages.slice(0, limit);
  return ranked.slice(0, limit);
}

function getJurisdictionNotes(stage, jurisdiction) {
  if (jurisdiction === 'india') return stage.india || [];
  if (jurisdiction === 'us') return stage.us || [];
  return [...(stage.india || []), ...(stage.us || [])];
}

function sourceListForStages(stages) {
  const ids = new Set();
  for (const stage of stages) {
    for (const id of stage.sourceIds) ids.add(id);
  }
  return [...ids].map(getSourceById).filter(Boolean);
}

function personaLabel(personaId) {
  return personas.find((persona) => persona.id === personaId)?.label || 'Civic learner';
}

function buildChecklist(stages, jurisdiction, persona) {
  const starter = [];
  const topIds = new Set(stages.map((stage) => stage.id));

  if (topIds.has('eligibility-registration') || persona === 'first-time-voter') {
    starter.push('Confirm eligibility and official registration/update deadline.');
    starter.push(jurisdiction === 'india' ? 'Submit or update Form 6 details where needed and save the acknowledgement number.' : 'Use Vote.gov or your state election office to register or update details.');
    starter.push('Verify your name/status in the official voter list before polling.');
  }
  if (topIds.has('pre-poll-readiness') || topIds.has('polling-day')) {
    starter.push('Confirm polling place, poll hours, and accepted identity documents.');
    starter.push('Review official candidate or ballot information without relying on forwarded messages.');
    starter.push('Plan transport, accessibility support, and enough time for queues.');
  }
  if (topIds.has('campaign-mcc')) {
    starter.push('Use official complaint channels for suspected rule violations.');
    starter.push('Do not share unverified claims, edited clips, or fake schedule messages.');
  }
  if (topIds.has('nomination-candidates') || persona === 'candidate-agent') {
    starter.push('Track nomination, scrutiny, withdrawal, campaign permission, and expenditure deadlines.');
    starter.push('Keep affidavits, deposits, and permissions organized with copies.');
  }
  if (topIds.has('counting-results')) {
    starter.push('Use official result portals and distinguish projections from declared results.');
  }
  if (starter.length === 0) starter.push('Start with the official election authority website for your jurisdiction.');

  return [...new Set(starter)].slice(0, 8).map((label, index) => ({ id: `check-${index + 1}`, label, done: false }));
}

function stageToCard(stage, jurisdiction) {
  return {
    id: stage.id,
    title: stage.title,
    shortTitle: stage.shortTitle,
    timing: stage.timing,
    summary: stage.summary,
    steps: stage.steps,
    jurisdictionNotes: getJurisdictionNotes(stage, jurisdiction),
    commonMistakes: stage.commonMistakes,
    sourceIds: stage.sourceIds
  };
}

function buildPlainReply({ message, persona, jurisdiction, stages, electionDate }) {
  if (isPersuasionRequest(message)) {
    return [
      'I can help you understand the election process, compare official candidate information, and prepare questions for fact-checking, but I will not tell you which party or candidate to support.',
      'A safe next step is to use official candidate lists, affidavits, manifestos, public debates, and nonpartisan fact-checking to make your own decision.'
    ].join('\n\n');
  }

  const who = personaLabel(persona);
  const jurisdictionName = jurisdiction === 'india' ? 'India' : jurisdiction === 'us' ? 'the United States' : 'your jurisdiction';
  const all = stages.length === timelineStages.length;
  const lines = [];

  if (all) {
    lines.push(`Here is the election process in an easy timeline for ${jurisdictionName}. I am tailoring it for: ${who}.`);
    for (const stage of stages) {
      lines.push(`- ${stage.shortTitle}: ${stage.summary}`);
    }
  } else {
    const stage = stages[0];
    lines.push(`For ${jurisdictionName}, the key part of the process is: ${stage.title}.`);
    lines.push(stage.summary);
    lines.push('What to do next:');
    for (const step of stage.steps.slice(0, 4)) lines.push(`- ${step}`);
    const notes = getJurisdictionNotes(stage, jurisdiction);
    if (notes.length) {
      lines.push('Jurisdiction-specific notes:');
      for (const note of notes.slice(0, 3)) lines.push(`- ${note}`);
    }
  }

  if (electionDate) {
    lines.push(`You entered ${electionDate} as the election date. Use it as a planning reminder, but verify all official deadlines because registration, nominations, early voting, and counting can use different dates.`);
  } else {
    lines.push('For exact dates, use the official election notification or state/local election office because deadlines change by election and constituency.');
  }

  return lines.join('\n\n');
}

function relatedGlossary(stages) {
  const ids = new Set(stages.map((stage) => stage.id));
  return glossary.filter((item) => ids.has(item.relatedStage)).slice(0, 6);
}

export function buildGeminiPrompt({ message, persona, jurisdiction, stages, electionDate }) {
  const selectedSources = sourceListForStages(stages);
  const cards = stages.map((stage) => ({
    id: stage.id,
    title: stage.title,
    summary: stage.summary,
    timing: stage.timing,
    steps: stage.steps,
    jurisdictionNotes: getJurisdictionNotes(stage, jurisdiction),
    commonMistakes: stage.commonMistakes,
    sourceIds: stage.sourceIds
  }));

  return `You are BallotGuide, a nonpartisan civic education assistant. Answer only from the supplied research cards. Do not persuade the user to vote for or against any party/candidate. Do not invent dates. If exact deadlines are missing, say to verify with the official election authority. Use plain language.

Return valid JSON with this shape: {"reply":"string","confidence":"high|medium|low","nextQuestions":["string"],"warnings":["string"]}.

User question: ${JSON.stringify(message)}
Persona: ${persona}
Jurisdiction: ${jurisdiction}
Election date supplied by user: ${electionDate || 'none'}
Research last checked: ${SOURCE_LAST_CHECKED}
Cards: ${JSON.stringify(cards)}
Sources: ${JSON.stringify(selectedSources.map((source) => ({ id: source.id, title: source.title, url: source.url, notes: source.notes })))}
`;
}

function normalizeGeminiResponse(gemini, fallbackReply) {
  if (!gemini || gemini.error) return null;
  if (typeof gemini.reply === 'string' && gemini.reply.trim()) {
    return {
      reply: gemini.reply.trim().slice(0, 2200),
      confidence: ['high', 'medium', 'low'].includes(gemini.confidence) ? gemini.confidence : 'medium',
      nextQuestions: Array.isArray(gemini.nextQuestions) ? gemini.nextQuestions.slice(0, 3).map(String) : [],
      warnings: Array.isArray(gemini.warnings) ? gemini.warnings.slice(0, 3).map(String) : []
    };
  }
  if (typeof gemini.raw === 'string' && gemini.raw.trim()) {
    return { reply: gemini.raw.trim().slice(0, 2200), confidence: 'medium', nextQuestions: [], warnings: [] };
  }
  return { reply: fallbackReply, confidence: 'medium', nextQuestions: [], warnings: [] };
}

export async function answerElectionQuestion(input) {
  const { message, persona, jurisdiction, electionDate } = input;
  const stages = selectStages(message);
  const fallbackReply = buildPlainReply({ message, persona, jurisdiction, stages, electionDate });
  const prompt = buildGeminiPrompt({ message, persona, jurisdiction, stages, electionDate });
  const gemini = await askGemini({ prompt });
  const modelAnswer = normalizeGeminiResponse(gemini, fallbackReply);
  const selectedSources = sourceListForStages(stages);

  const answer = {
    mode: modelAnswer ? 'gemini' : 'local',
    generatedAt: new Date().toISOString(),
    researchLastChecked: SOURCE_LAST_CHECKED,
    reply: modelAnswer?.reply || fallbackReply,
    confidence: modelAnswer?.confidence || 'high',
    cards: stages.map((stage) => stageToCard(stage, jurisdiction)),
    checklist: buildChecklist(stages, jurisdiction, persona),
    glossary: relatedGlossary(stages),
    sources: selectedSources,
    calendarLinks: buildDefaultCalendarLinks(electionDate),
    warnings: [
      ...(modelAnswer?.warnings || []),
      'This assistant is educational and nonpartisan. Always verify legal deadlines and polling details with the official election authority.'
    ].slice(0, 4),
    nextQuestions: (modelAnswer?.nextQuestions?.length ? modelAnswer.nextQuestions : quickPrompts).slice(0, 4)
  };

  if (gemini?.error) {
    answer.mode = 'local';
    answer.serviceWarning = gemini.error;
  }
  return answer;
}

export function publicKnowledgeSnapshot() {
  return {
    researchLastChecked: SOURCE_LAST_CHECKED,
    jurisdictions: ['india', 'us', 'global'],
    personas,
    quickPrompts,
    stages: timelineStages.map((stage) => ({
      id: stage.id,
      title: stage.title,
      timing: stage.timing,
      summary: stage.summary,
      sourceIds: stage.sourceIds
    })),
    sources
  };
}
