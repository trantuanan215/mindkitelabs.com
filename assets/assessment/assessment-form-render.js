// Renders the stepped form (profile, 6 domains, needs + contact) and moves data in and out of it.
// Markup comes only from our own static lists; visitor / AI values are only ever set through .value / .checked.
import { DOMAINS } from './assessment-questions.js';
import * as F from './assessment-profile-fields.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const select = (name, label, options, required = false) => `<label class="af-field"><span>${label}${required ? ' <b>*</b>' : ''}</span>
  <select name="${name}"${required ? ' required' : ''}><option value="">— Chọn —</option>${options.map((o) => `<option>${esc(o)}</option>`).join('')}</select></label>`;
const checks = (name, legend, options, note = '') => `<fieldset class="af-checks"><legend>${legend}${note ? ` <span>${note}</span>` : ''}</legend>
  ${options.map((o) => `<label><input type="checkbox" name="${name}" value="${esc(o)}"> ${esc(o)}</label>`).join('')}</fieldset>`;
const radios = (name, legend, options) => `<fieldset class="af-checks"><legend>${legend}</legend>
  ${options.map((o) => `<label><input type="radio" name="${name}" value="${esc(o)}"> ${esc(o)}</label>`).join('')}</fieldset>`;

function question(qq, n) {
  const items = qq.options.map((o, i) => `<label class="af-opt"><input type="radio" name="${qq.id}" value="${i + 1}"><span class="af-lv">${i + 1}</span><span>${esc(o)}</span></label>`).join('');
  return `<fieldset class="af-q" data-q="${qq.id}"><legend><span class="af-qn">${n}</span>${esc(qq.text)}</legend>
    ${qq.hint ? `<p class="af-hint">${esc(qq.hint)}</p>` : ''}
    <div class="af-opts">${items}<label class="af-opt af-unknown"><input type="radio" name="${qq.id}" value="0"><span class="af-lv">?</span><span>Không rõ / chưa đo</span></label></div></fieldset>`;
}

export function stepsMarkup() {
  const profile = `<section class="af-step" data-title="Doanh nghiệp"><h2>Thông tin doanh nghiệp</h2>
    <p class="af-sub">Giúp đánh giá đúng bối cảnh. Không cần số liệu chính xác.</p>
    <div class="af-grid">
      <label class="af-field"><span>Tên doanh nghiệp <b>*</b></span><input name="company.name" required maxlength="200" autocomplete="organization"></label>
      ${select('company.industry', 'Lĩnh vực', F.INDUSTRIES)}${select('company.size', 'Quy mô nhân sự', F.SIZES)}
      ${select('company.revenue', 'Doanh thu năm', F.REVENUES)}${select('company.itTeam', 'Đội IT', F.IT_TEAMS)}${select('company.dataTeam', 'Đội dữ liệu', F.DATA_TEAMS)}
    </div>
    ${checks('company.systems', 'Hệ thống đang dùng', F.SYSTEMS)}
    <label class="af-field">Hệ thống khác<input name="company.systemsOther" maxlength="200"></label></section>`;

  let n = 0;
  const domains = DOMAINS.map((d, i) => `<section class="af-step" data-title="${esc(d.name)}"><p class="label"><b>Lĩnh vực ${i + 1}/6</b> · trọng số ${Math.round(d.weight * 100)}%</p>
    <h2>${esc(d.name)}</h2><p class="af-sub">${esc(d.about)} Chọn mô tả gần nhất với thực tế hiện nay, không phải mong muốn.</p>
    ${d.questions.map((qq) => question(qq, ++n)).join('')}</section>`).join('');

  const needs = `<section class="af-step" data-title="Nhu cầu & liên hệ"><h2>Nhu cầu và thông tin liên hệ</h2>
    <p class="af-sub">Để nhận kết quả chi tiết và lộ trình gợi ý.</p>
    ${checks('needs.goals', 'Mục tiêu ưu tiên', F.GOALS, `chọn tối đa ${F.MAX_GOALS}`)}
    ${checks('needs.support', 'Hình thức hỗ trợ mong muốn', F.SUPPORT)}
    ${radios('needs.timeline', 'Khi nào muốn bắt đầu?', F.TIMELINES)}
    <div class="af-grid">${select('needs.budget', 'Ngân sách dự kiến (không bắt buộc)', F.BUDGETS)}</div>
    <label class="af-field">Vấn đề lớn nhất hiện nay<textarea name="needs.pains" rows="3" maxlength="2000" placeholder="VD: số liệu doanh thu giữa kế toán và bán hàng không khớp…"></textarea></label>
    <label class="af-field">Lãnh đạo muốn dữ liệu trả lời câu hỏi nào?<textarea name="needs.questions" rows="3" maxlength="2000" placeholder="VD: sản phẩm nào lời nhất? kênh nào hiệu quả nhất? nên nhập bao nhiêu hàng?"></textarea></label>
    <h3 class="af-h3">Liên hệ</h3>
    <div class="af-grid">
      <label class="af-field"><span>Họ tên <b>*</b></span><input name="contact.name" required maxlength="120" autocomplete="name"></label>
      <label class="af-field">Chức vụ<input name="contact.role" maxlength="120" autocomplete="organization-title"></label>
      <label class="af-field">Email<input name="contact.email" type="email" maxlength="254" autocomplete="email"></label>
      <label class="af-field">Số điện thoại / Zalo<input name="contact.phone" type="tel" maxlength="20" autocomplete="tel"></label>
    </div>
    <p class="af-hint">Cần ít nhất email hoặc số điện thoại.</p>
    <label class="af-hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <label class="af-consent"><input type="checkbox" name="consent" required> <span>Tôi đồng ý để MindKite Labs lưu thông tin này và liên hệ tư vấn, theo <a href="/privacy.html" target="_blank" rel="noopener">chính sách quyền riêng tư</a>.</span></label></section>`;
  return profile + domains + needs;
}

const all = (form, name) => [...form.querySelectorAll(`[name="${name}"]`)];

/** Reads the form into the API payload shape. */
export function readForm(form) {
  const v = (name) => (form.elements[name]?.value ?? '').trim();
  const checked = (name) => all(form, name).filter((el) => el.checked).map((el) => el.value);
  const answers = {};
  for (const d of DOMAINS) for (const qq of d.questions) {
    const el = all(form, qq.id).find((x) => x.checked);
    if (el) answers[qq.id] = Number(el.value);
  }
  return {
    company: { name: v('company.name'), industry: v('company.industry'), size: v('company.size'), revenue: v('company.revenue'),
      itTeam: v('company.itTeam'), dataTeam: v('company.dataTeam'), systems: checked('company.systems'), systemsOther: v('company.systemsOther') },
    answers,
    needs: { goals: checked('needs.goals'), support: checked('needs.support'), timeline: checked('needs.timeline')[0] || '',
      budget: v('needs.budget'), pains: v('needs.pains'), questions: v('needs.questions') },
    contact: { name: v('contact.name'), role: v('contact.role'), email: v('contact.email'), phone: v('contact.phone') },
    consent: form.elements.consent.checked,
    website: v('website'),
  };
}

/** Puts saved or AI-produced data back into the form. Values not in a list are ignored for selects / checkboxes. */
export function fillForm(form, data = {}) {
  const setText = (name, val) => { const el = form.elements[name]; if (el && typeof val === 'string' && val) el.value = val; };
  const setSelect = (name, val) => {
    const el = form.elements[name];
    if (!el || typeof val !== 'string') return;
    const hit = [...el.options].find((o) => o.value && o.value.toLowerCase() === val.trim().toLowerCase());
    if (hit) el.value = hit.value;
  };
  const setChecks = (name, vals) => {
    if (!Array.isArray(vals)) return;
    const want = vals.map((x) => String(x).trim().toLowerCase());
    all(form, name).forEach((el) => { el.checked = want.includes(el.value.toLowerCase()); });
  };
  const c = data.company || {};
  setText('company.name', c.name); setText('company.systemsOther', c.systemsOther);
  ['industry', 'size', 'revenue', 'itTeam', 'dataTeam'].forEach((k) => setSelect(`company.${k}`, c[k]));
  setChecks('company.systems', c.systems);
  for (const [id, val] of Object.entries(data.answers || {})) {
    const el = all(form, id).find((x) => Number(x.value) === Number(val));
    if (el) el.checked = true;
  }
  const n = data.needs || {};
  setChecks('needs.goals', n.goals); setChecks('needs.support', n.support);
  if (n.timeline) setChecks('needs.timeline', [n.timeline]);
  setSelect('needs.budget', n.budget); setText('needs.pains', n.pains); setText('needs.questions', n.questions);
  const k = data.contact || {};
  ['name', 'role', 'email', 'phone'].forEach((f) => setText(`contact.${f}`, k[f]));
}
