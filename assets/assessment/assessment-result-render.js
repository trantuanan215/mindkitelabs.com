// Renders the scored result: overall level, level ladder, per-domain bars (current vs 12-month target), fit, package, gaps.
import { LEVELS } from './assessment-questions.js';
import { FIT_LABEL } from './assessment-scoring.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (v) => `${(v / 5) * 100}%`;
const fmt = (n) => n.toFixed(1).replace('.', ',');

export function resultMarkup(r, companyName) {
  const fit = FIT_LABEL[r.fit];
  const ladder = LEVELS.map((l) => `<li class="${l.n === r.level.n ? 'is-on' : ''}"><b>${l.n}</b><span>${l.name}<em>${esc(l.vi)}</em></span></li>`).join('');
  const bars = r.domains.map((d) => `<div class="ar-bar">
      <div class="ar-bar-head"><span>${esc(d.name)} <i>${Math.round(d.weight * 100)}%</i></span><span><b>${fmt(d.score)}</b> → ${d.target}</span></div>
      <div class="ar-track" role="img" aria-label="${esc(d.name)}: hiện tại ${fmt(d.score)}, mục tiêu ${d.target} trên 5">
        <span class="ar-now" style="width:${pct(d.score)}"></span><span class="ar-target" style="left:${pct(d.target)}"></span></div></div>`).join('');
  const gaps = r.gaps.map((g, i) => `<li><p class="label"><b>0${i + 1}</b> ${esc(g.name)} · ${fmt(g.score)} → ${g.target}</p>
      <ul>${g.actions.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></li>`).join('');
  const notes = r.notes.length ? `<div class="ar-notes">${r.notes.map((n) => `<p>${esc(n)}</p>`).join('')}</div>` : '';

  return `<div class="ar-head">
      <p class="label">Kết quả đánh giá${companyName ? ` · ${esc(companyName)}` : ''}</p>
      <div class="ar-score"><span class="ar-num">${fmt(r.overall)}</span><span class="ar-of">/ 5</span></div>
      <h2>Level ${r.level.n} · ${r.level.name} <span class="ar-vi">(${esc(r.level.vi)})</span></h2>
      <p class="lead">${esc(r.level.desc)} Mục tiêu khả thi trong 12 tháng: <b>${fmt(r.target)}/5</b>.</p>
    </div>
    <ol class="ar-ladder" aria-label="5 mức trưởng thành">${ladder}</ol>
    <div class="ar-grid">
      <section class="ar-card"><h3>Theo 6 lĩnh vực</h3><p class="af-hint">Thanh xanh: hiện tại · vạch đen: mục tiêu 12 tháng.</p>${bars}</section>
      <section class="ar-card ar-fit ar-fit-${r.fit}"><p class="label">Mức độ phù hợp tư vấn</p><h3>${esc(fit.label)}</h3><p>${esc(fit.body)}</p>
        <p class="label" style="margin-top:22px">Gợi ý bắt đầu · ${esc(r.pkg.duration)}</p><h3>${esc(r.pkg.name)}</h3><p>${esc(r.pkg.body)}</p></section>
    </div>
    ${notes}
    <section class="ar-card"><h3>3 khoảng trống nên ưu tiên</h3><ol class="ar-gaps">${gaps}</ol></section>`;
}

/** Plain-text summary used for the email fallback and the "copy result" button. */
export function resultText(r, payload) {
  const lines = [
    `Doanh nghiệp: ${payload.company.name}`,
    `Điểm tổng: ${fmt(r.overall)}/5 · Level ${r.level.n} ${r.level.name} · mục tiêu 12 tháng ${fmt(r.target)}/5`,
    ...r.domains.map((d) => `- ${d.name}: ${fmt(d.score)} → ${d.target}`),
    `Gợi ý: ${r.pkg.name}`,
    `Mục tiêu: ${(payload.needs.goals || []).join('; ') || '—'}`,
    `Thời điểm: ${payload.needs.timeline || '—'}`,
    `Liên hệ: ${payload.contact.name} · ${payload.contact.email || ''} ${payload.contact.phone || ''}`.trim(),
  ];
  return lines.join('\n');
}
