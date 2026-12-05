// Page controller: step navigation + validation, local draft, AI prompt copy / paste import, scoring and submit.
import { buildPrompt, parsePasted, PasteError } from './assessment-ai-prompt.js';
import { ASSESSMENT_API } from './assessment-api-config.js';
import { fillForm, readForm, stepsMarkup } from './assessment-form-render.js';
import { MAX_GOALS } from './assessment-profile-fields.js';
import { DOMAINS } from './assessment-questions.js';
import { resultMarkup, resultText } from './assessment-result-render.js';
import { scoreAssessment } from './assessment-scoring.js';

const $ = (id) => document.getElementById(id);
const DRAFT_KEY = 'mk-assessment-draft-v1';
const form = $('af-form');
form.querySelector('#af-steps').innerHTML = stepsMarkup();
const steps = [...form.querySelectorAll('.af-step')];
let current = 0;
let source = 'form';

const ERRORS = {
  name_required: 'Vui lòng nhập họ tên.', contact_required: 'Cần ít nhất email hoặc số điện thoại.', bad_email: 'Email chưa đúng định dạng.',
  bad_phone: 'Số điện thoại chưa đúng định dạng.', rate_limited: 'Đã gửi quá nhiều lần hôm nay.', consent_required: 'Vui lòng đồng ý để chúng tôi lưu và liên hệ.', company_required: 'Vui lòng nhập tên doanh nghiệp.',
};

function renderProgress() {
  $('af-progress').innerHTML = steps.map((s, i) => `<li class="${i === current ? 'is-on' : i < current ? 'is-done' : ''}"><span>${i + 1}</span><em>${s.dataset.title}</em></li>`).join('');
  const answered = Object.keys(readForm(form).answers).length;
  $('af-count').textContent = `${answered}/24 câu đã trả lời`;
}

function show(i) {
  current = Math.max(0, Math.min(steps.length - 1, i));
  steps.forEach((s, k) => { s.hidden = k !== current; });
  $('af-prev').hidden = current === 0;
  $('af-next').hidden = current === steps.length - 1;
  $('af-submit').hidden = current !== steps.length - 1;
  $('af-error').textContent = '';
  renderProgress();
}

/** Returns an error message for step i, or ''. Marks unanswered questions. */
function stepError(i) {
  const data = readForm(form);
  if (i === 0) return data.company.name ? '' : ERRORS.company_required;
  if (i <= DOMAINS.length) {
    const missing = DOMAINS[i - 1].questions.filter((qq) => data.answers[qq.id] === undefined);
    steps[i].querySelectorAll('.af-q').forEach((el) => el.classList.toggle('is-missing', missing.some((m) => m.id === el.dataset.q)));
    return missing.length ? `Còn ${missing.length} câu chưa chọn. Nếu không biết, chọn “Không rõ”.` : '';
  }
  const c = data.contact;
  if (!c.name) return ERRORS.name_required;
  if (!c.email && !c.phone) return ERRORS.contact_required;
  if (c.email && !form.elements['contact.email'].checkValidity()) return ERRORS.bad_email;
  if (!data.consent) return ERRORS.consent_required;
  return '';
}

function go(delta) {
  if (delta > 0) {
    const err = stepError(current);
    if (err) { $('af-error').textContent = err; return; }
  }
  show(current + delta);
  $('af-top').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function saveDraft() {
  try { const { website, ...d } = readForm(form); localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...d, source })); } catch { /* private mode */ }
}

form.addEventListener('change', (ev) => {
  if (ev.target.name === 'needs.goals') {
    const on = [...form.querySelectorAll('[name="needs.goals"]:checked')];
    if (on.length > MAX_GOALS) ev.target.checked = false;
  }
  ev.target.closest('.af-q')?.classList.remove('is-missing');
  saveDraft();
  renderProgress();
});
form.addEventListener('input', saveDraft);
$('af-prev').addEventListener('click', () => go(-1));
$('af-next').addEventListener('click', () => go(1));

async function send(payload) {
  if (!ASSESSMENT_API) return { ok: false, reason: 'offline' };
  try {
    const res = await fetch(`${ASSESSMENT_API}/v1/assessments`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload), credentials: 'omit' });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true };
    return { ok: false, reason: ERRORS[data?.error?.code] || 'Máy chủ tạm thời không nhận được kết quả.' };
  } catch {
    return { ok: false, reason: 'Không kết nối được máy chủ.' };
  }
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  for (let i = 0; i < steps.length; i++) {
    const err = stepError(i);
    if (err) { show(i); $('af-error').textContent = err; return; }
  }
  const btn = $('af-submit');
  btn.disabled = true;
  btn.textContent = 'Đang gửi…';
  const payload = { ...readForm(form), source };
  const result = scoreAssessment(payload.answers, payload.needs);
  const sent = await send(payload);
  $('ar-body').innerHTML = resultMarkup(result, payload.company.name);
  const summary = resultText(result, payload);
  const mail = `mailto:support@mindkitelabs.com?subject=${encodeURIComponent(`Kết quả tự đánh giá – ${payload.company.name}`)}&body=${encodeURIComponent(summary)}`;
  $('ar-status').innerHTML = sent.ok
    ? '<p class="ar-ok">Đã gửi kết quả cho MindKite Labs. Chúng tôi sẽ liên hệ trong 1 ngày làm việc để trao đổi chi tiết.</p>'
    : `<p class="ar-warn">Chưa gửi được kết quả tự động${sent.reason === 'offline' ? '' : ` (${sent.reason})`}. Bấm <a href="${mail}">gửi bằng email</a> để chúng tôi nhận được và liên hệ lại.</p>`;
  if (sent.ok) { try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ } }
  $('ar-copy').onclick = () => copy(summary, $('ar-copy'));
  form.hidden = true;
  $('af-intro').hidden = true;
  $('ar').hidden = false;
  $('ar').scrollIntoView({ behavior: 'smooth', block: 'start' });
  btn.disabled = false;
  btn.textContent = 'Xem kết quả';
});

$('ar-again').addEventListener('click', () => { $('ar').hidden = true; form.hidden = false; $('af-intro').hidden = false; show(0); });

async function copy(textValue, btn) {
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(textValue); btn.textContent = 'Đã copy ✓'; } catch {
    const ta = Object.assign(document.createElement('textarea'), { value: textValue });
    document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); btn.textContent = 'Đã copy ✓';
  }
  setTimeout(() => { btn.textContent = old; }, 2000);
}

const prompt = buildPrompt();
$('ai-prompt').textContent = prompt;
$('ai-copy').addEventListener('click', () => copy(prompt, $('ai-copy')));
$('ai-import').addEventListener('click', () => {
  $('ai-msg').className = 'ai-msg';
  try {
    const data = parsePasted($('ai-paste').value);
    fillForm(form, data);
    source = 'ai';
    saveDraft();
    const n = Object.keys(data.answers).length;
    const firstGap = steps.findIndex((_, i) => i > 0 && i <= DOMAINS.length && stepError(i));
    $('ai-msg').textContent = `Đã điền ${n}/24 câu từ kết quả AI. Kiểm tra lại, bổ sung phần còn thiếu và thông tin liên hệ rồi bấm “Xem kết quả”.`;
    $('ai-msg').classList.add('is-ok');
    show(firstGap > 0 ? firstGap : steps.length - 1);
    $('af-top').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) {
    $('ai-msg').textContent = e instanceof PasteError ? e.message : 'Không đọc được kết quả.';
    $('ai-msg').classList.add('is-err');
  }
});

try {
  const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
  if (draft) { fillForm(form, draft); source = draft.source === 'ai' ? 'ai' : 'form'; form.elements.consent.checked = !!draft.consent; }
} catch { /* corrupt draft: start fresh */ }
show(0);
