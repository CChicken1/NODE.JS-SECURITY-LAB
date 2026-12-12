const byId = (id) => document.getElementById(id);
const navigation = document.querySelector('nav');
const sample = byId('sample');
const runButton = byId('run');
const status = byId('status');
const resultSummary = byId('result-summary');
const resultFields = byId('result-fields');
const explanation = byId('explanation');

let catalog;
let view;
let pending;

async function getJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

function setStatus(label, tone = '') {
  status.textContent = label;
  status.className = tone ? 'status ' + tone : 'status';
}

function updateSelection() {
  pending?.abort();
  pending = null;
  runButton.disabled = false;
  const scenario = catalog[view];
  byId('sample-note').textContent = scenario.samples[sample.selectedIndex].note;
  setStatus('Chưa thực hiện');
  resultSummary.textContent = scenario.empty;
  resultFields.replaceChildren();
  resultFields.hidden = true;
  explanation.hidden = true;
  explanation.open = false;
}

function openWorkspace(button) {
  navigation.querySelector('[aria-current]')?.removeAttribute('aria-current');
  button.setAttribute('aria-current', 'page');
  view = button.dataset.view;
  const scenario = catalog[view];
  byId('page-title').textContent = scenario.title;
  byId('page-summary').textContent = scenario.summary;
  byId('form-title').textContent = scenario.formTitle;
  byId('sample-label').textContent = scenario.label;
  runButton.textContent = scenario.action;
  sample.replaceChildren(...scenario.samples.map(({ id, label }) => new Option(label, id)));
  updateSelection();
}

function renderResult(result) {
  setStatus(result.status, result.tone);
  resultSummary.textContent = result.summary;
  resultFields.replaceChildren();
  for (const [label, value] of result.fields) {
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    resultFields.append(term, description);
  }
  resultFields.hidden = false;
}

function renderNotes(notes) {
  explanation.open = false;
  explanation.hidden = !notes;
  if (!notes) return;

  byId('cve-title').textContent = notes.title;
  byId('root-cause').textContent = notes.cause;
  byId('source-file').textContent = notes.file;
  byId('source-code').textContent = notes.code;
  byId('advisory').href = notes.advisory;
}

byId('workflow').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!catalog || pending) return;

  const controller = new AbortController();
  pending = controller;
  runButton.disabled = true;
  setStatus('Đang xử lý');
  resultSummary.textContent = 'Đang chờ kết quả từ Relay…';
  resultFields.hidden = true;
  explanation.hidden = true;
  try {
    const { result, notes } = await getJson('/api/scenarios/' + view + '/' + sample.value, controller.signal);
    if (controller.signal.aborted) return;
    renderResult(result);
    renderNotes(notes);
  } catch {
    if (controller.signal.aborted) return;
    setStatus('Chưa có kết quả', 'warning');
    resultSummary.textContent = 'Không thể lấy kết quả. Vui lòng thử lại.';
  } finally {
    if (pending === controller) {
      pending = null;
      runButton.disabled = false;
    }
  }
});

try {
  catalog = await getJson('/api/scenarios');
  openWorkspace(navigation.querySelector('[aria-current]'));
  sample.disabled = false;
  sample.addEventListener('change', updateSelection);
  navigation.addEventListener('click', (event) => {
    const button = event.target.closest('[data-view]');
    if (button) openWorkspace(button);
  });
} catch {
  setStatus('Chưa tải được', 'warning');
  resultSummary.textContent = 'Không thể tải các mẫu. Vui lòng tải lại trang.';
}
