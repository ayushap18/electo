const state = {
  knowledge: null,
  currentChecklist: [],
  checklistPrefix: 'ballotguide-checklist-v1'
};

const elements = {
  body: document.body,
  persona: document.querySelector('#personaSelect'),
  jurisdiction: document.querySelector('#jurisdictionSelect'),
  electionDate: document.querySelector('#electionDate'),
  timelineCards: document.querySelector('#timelineCards'),
  quickPrompts: document.querySelector('#quickPrompts'),
  assistantForm: document.querySelector('#assistantForm'),
  questionInput: document.querySelector('#questionInput'),
  charCount: document.querySelector('#charCount'),
  status: document.querySelector('#status'),
  answer: document.querySelector('#answer'),
  checklistItems: document.querySelector('#checklistItems'),
  calendarLinks: document.querySelector('#calendarLinks'),
  glossaryTerms: document.querySelector('#glossaryTerms'),
  sourceCards: document.querySelector('#sourceCards'),
  sourceDate: document.querySelector('#sourceDate'),
  expandAll: document.querySelector('#expandAll'),
  resetChecklist: document.querySelector('#resetChecklist'),
  contrastToggle: document.querySelector('#contrastToggle'),
  fontToggle: document.querySelector('#fontToggle'),
  printButton: document.querySelector('#printButton'),
  civicForm: document.querySelector('#civicForm'),
  civicAddress: document.querySelector('#civicAddress'),
  civicElectionId: document.querySelector('#civicElectionId'),
  civicResult: document.querySelector('#civicResult')
};

function create(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(options)) {
    if (key === 'className') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'htmlFor') node.htmlFor = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key.startsWith('aria')) node.setAttribute(key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`), value);
    else node.setAttribute(key, value);
  }
  for (const child of children) node.append(child);
  return node;
}

function setStatus(message) {
  elements.status.textContent = message;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'content-type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function getPrefs() {
  return {
    persona: elements.persona.value,
    jurisdiction: elements.jurisdiction.value,
    electionDate: elements.electionDate.value
  };
}

function checklistKey() {
  const { persona, jurisdiction, electionDate } = getPrefs();
  return `${state.checklistPrefix}:${persona}:${jurisdiction}:${electionDate || 'no-date'}`;
}

function loadChecklistState() {
  try {
    return JSON.parse(localStorage.getItem(checklistKey()) || '{}');
  } catch {
    return {};
  }
}

function saveChecklistState() {
  const saved = {};
  for (const item of state.currentChecklist) saved[item.id] = Boolean(item.done);
  localStorage.setItem(checklistKey(), JSON.stringify(saved));
}

function renderTimeline(stages) {
  elements.timelineCards.replaceChildren();
  stages.forEach((stage, index) => {
    const details = create('details', { className: 'timeline-card' });
    if (index === 0) details.open = true;
    const summary = create('summary', {}, [
      create('span', { className: 'timeline-number', text: String(index + 1) }),
      create('span', { text: stage.title })
    ]);
    const body = create('div', { className: 'timeline-body' });
    body.append(create('p', { className: 'card-meta', text: stage.timing }));
    body.append(create('p', { text: stage.summary }));
    const sourceTags = create('div', { className: 'tag-list', ariaLabel: `Sources for ${stage.title}` });
    for (const id of stage.sourceIds) sourceTags.append(create('span', { className: 'tag', text: id }));
    body.append(sourceTags);
    details.append(summary, body);
    elements.timelineCards.append(details);
  });
}

function renderSources(sources, date) {
  elements.sourceDate.textContent = date || 'not available';
  elements.sourceCards.replaceChildren();
  for (const source of sources) {
    const card = create('article', { className: 'source-card' });
    card.append(create('h3', { text: source.title }));
    card.append(create('p', { className: 'source-notes', text: source.notes }));
    const link = create('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer', text: 'Open official source' });
    card.append(link);
    elements.sourceCards.append(card);
  }
}

function renderGlossary(items) {
  elements.glossaryTerms.replaceChildren();
  for (const item of items) {
    const card = create('article', { className: 'glossary-term' });
    card.append(create('h3', { text: item.term }));
    card.append(create('p', { text: item.plain }));
    elements.glossaryTerms.append(card);
  }
}

function renderQuickPrompts(prompts) {
  elements.quickPrompts.replaceChildren();
  for (const prompt of prompts) {
    const button = create('button', { type: 'button', className: 'prompt-button', text: prompt });
    button.addEventListener('click', () => {
      elements.questionInput.value = prompt;
      updateCharCount();
      elements.questionInput.focus();
    });
    elements.quickPrompts.append(button);
  }
}

function appendReplyText(container, text) {
  const chunks = String(text || '').split(/\n\n+/).filter(Boolean);
  for (const chunk of chunks) {
    const lines = chunk.split(/\n/).filter(Boolean);
    const bulletLines = lines.filter((line) => line.trim().startsWith('- '));
    if (bulletLines.length === lines.length) {
      const ul = create('ul');
      for (const line of lines) ul.append(create('li', { text: line.replace(/^\s*-\s*/, '') }));
      container.append(ul);
    } else {
      for (const line of lines) container.append(create('p', { text: line.replace(/^\s*-\s*/, '') }));
    }
  }
}

function renderChecklist(items) {
  const saved = loadChecklistState();
  state.currentChecklist = items.map((item) => ({ ...item, done: saved[item.id] || item.done }));
  elements.checklistItems.replaceChildren();

  for (const item of state.currentChecklist) {
    const checkbox = create('input', { type: 'checkbox', id: item.id });
    checkbox.checked = Boolean(item.done);
    const label = create('label', { htmlFor: item.id, text: item.label });
    checkbox.addEventListener('change', () => {
      item.done = checkbox.checked;
      saveChecklistState();
    });
    elements.checklistItems.append(create('li', {}, [checkbox, label]));
  }
}

function renderCalendarLinks(links) {
  elements.calendarLinks.replaceChildren();
  if (!links || links.length === 0) {
    elements.calendarLinks.append(create('p', { className: 'help-text', text: 'Add an election date above to generate Google Calendar planning links.' }));
    return;
  }
  elements.calendarLinks.append(create('h3', { text: 'Google Calendar reminders' }));
  for (const item of links) {
    if (!item.url) continue;
    elements.calendarLinks.append(create('a', { href: item.url, target: '_blank', rel: 'noopener noreferrer', text: item.label }));
  }
}

function renderAnswer(data) {
  elements.answer.replaceChildren();
  const badge = create('p', { className: 'card-meta', text: `Mode: ${data.mode}. Research last checked: ${data.researchLastChecked}. Confidence: ${data.confidence}.` });
  elements.answer.append(badge);
  appendReplyText(elements.answer, data.reply);

  if (data.cards?.length) {
    elements.answer.append(create('h4', { text: 'Relevant timeline cards' }));
    for (const card of data.cards) {
      const detail = create('details', { className: 'timeline-card' });
      detail.append(create('summary', { text: card.title }));
      const body = create('div', { className: 'timeline-body' });
      body.append(create('p', { text: card.summary }));
      if (card.jurisdictionNotes?.length) {
        const notes = create('ul');
        for (const note of card.jurisdictionNotes) notes.append(create('li', { text: note }));
        body.append(create('h5', { text: 'Jurisdiction notes' }), notes);
      }
      detail.append(body);
      elements.answer.append(detail);
    }
  }

  if (data.warnings?.length) {
    const warningList = create('ul');
    for (const warning of data.warnings) warningList.append(create('li', { text: warning }));
    elements.answer.append(create('h4', { text: 'Important notes' }), warningList);
  }

  if (data.sources?.length) {
    const sourceList = create('ul', { className: 'answer-source-list' });
    for (const source of data.sources) {
      const item = create('li');
      item.append(create('strong', { text: source.title }), create('br'));
      item.append(create('span', { text: source.notes }), create('br'));
      item.append(create('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer', text: 'Open source' }));
      sourceList.append(item);
    }
    elements.answer.append(create('h4', { text: 'Sources used' }), sourceList);
  }

  if (data.nextQuestions?.length) renderQuickPrompts(data.nextQuestions);
  if (data.checklist?.length) renderChecklist(data.checklist);
  renderCalendarLinks(data.calendarLinks);
  if (data.glossary?.length) renderGlossary(data.glossary);
  elements.answer.focus();
}

function updateCharCount() {
  elements.charCount.textContent = `${elements.questionInput.value.length} / ${elements.questionInput.maxLength}`;
}

async function askQuestion(question) {
  const prefs = getPrefs();
  setStatus('Creating guidance...');
  elements.answer.setAttribute('aria-busy', 'true');
  try {
    const data = await api('/api/assistant', {
      method: 'POST',
      body: JSON.stringify({
        message: question,
        persona: prefs.persona,
        jurisdiction: prefs.jurisdiction,
        electionDate: prefs.electionDate
      })
    });
    setStatus('Guidance ready.');
    renderAnswer(data);
  } catch (error) {
    setStatus(error.message);
    elements.answer.replaceChildren(create('p', { text: error.message }));
  } finally {
    elements.answer.removeAttribute('aria-busy');
  }
}

async function initKnowledge() {
  const data = await api('/api/knowledge');
  state.knowledge = data;
  renderTimeline(data.stages);
  renderSources(data.sources, data.researchLastChecked);
  renderQuickPrompts(data.quickPrompts);
  renderGlossary([]);
  renderChecklist([
    { id: 'default-1', label: 'Ask the assistant for your election timeline.', done: false },
    { id: 'default-2', label: 'Verify exact deadlines using the official election authority.', done: false },
    { id: 'default-3', label: 'Save accepted documents and polling-place details.', done: false }
  ]);
  renderCalendarLinks([]);
}

function setupEvents() {
  elements.questionInput.addEventListener('input', updateCharCount);
  elements.assistantForm.addEventListener('submit', (event) => {
    event.preventDefault();
    askQuestion(elements.questionInput.value.trim());
  });
  elements.expandAll.addEventListener('click', () => {
    const details = [...document.querySelectorAll('#timelineCards details')];
    const shouldOpen = details.some((detail) => !detail.open);
    details.forEach((detail) => { detail.open = shouldOpen; });
    elements.expandAll.textContent = shouldOpen ? 'Collapse all' : 'Expand all';
  });
  elements.resetChecklist.addEventListener('click', () => {
    localStorage.removeItem(checklistKey());
    renderChecklist(state.currentChecklist.map((item) => ({ ...item, done: false })));
  });
  elements.contrastToggle.addEventListener('click', () => {
    document.body.classList.toggle('high-contrast');
    elements.contrastToggle.setAttribute('aria-pressed', String(document.body.classList.contains('high-contrast')));
  });
  elements.fontToggle.addEventListener('click', () => {
    document.body.classList.toggle('large-text');
    elements.fontToggle.setAttribute('aria-pressed', String(document.body.classList.contains('large-text')));
  });
  elements.printButton.addEventListener('click', () => window.print());
  for (const element of [elements.persona, elements.jurisdiction, elements.electionDate]) {
    element.addEventListener('change', () => renderChecklist(state.currentChecklist));
  }
  elements.civicForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    elements.civicResult.textContent = 'Checking...';
    try {
      const data = await api('/api/civic/voter-info', {
        method: 'POST',
        body: JSON.stringify({
          address: elements.civicAddress.value,
          electionId: elements.civicElectionId.value
        })
      });
      elements.civicResult.textContent = JSON.stringify(data, null, 2);
    } catch (error) {
      elements.civicResult.textContent = error.message;
    }
  });
}

setupEvents();
updateCharCount();
initKnowledge().catch((error) => {
  setStatus(error.message);
});
