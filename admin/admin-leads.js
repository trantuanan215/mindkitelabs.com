// Lists self-assessment submissions. Reuses the studio admin session (same sessionStorage token as the player dashboard);
// no session -> back to the sign-in page. Every value is written with textContent.
import { session, signOut } from './admin-api.js';
import { $, fmtTime } from './admin-render.js';
import { ASSESSMENT_API } from '../assets/assessment/assessment-api-config.js';
import { ALL_QUESTIONS } from '../assets/assessment/assessment-questions.js';
import { FIT_LABEL, scoreAssessment } from '../assets/assessment/assessment-scoring.js';

const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
let cursor = null;

function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = String(text);
  return e;
}

async function fetchPage(next) {
  const s = session();
  if (!s) { location.href = './'; return null; }
  if (!ASSESSMENT_API && !LOCAL) throw new Error('API đánh giá chưa được cấu hình.');
  const qs = new URLSearchParams({ limit: '50', ...(next ? { cursor: next } : {}) });
  const res = await fetch(`${ASSESSMENT_API}/v1/assessments?${qs}`, { headers: { authorization: `Bearer ${s.token}` }, cache: 'no-store', credentials: 'omit' });
  if (res.status === 401) { signOut(); location.href = './'; return null; }
  if (!res.ok) throw new Error(`Lỗi máy chủ (${res.status}).`);
  return res.json();
}

function showDetail(item, r) {
  const body = $('detail-body');
  body.replaceChildren();
  const c = item.company || {};
  const n = item.needs || {};
  const k = item.contact || {};
  body.append(el('h2', `${c.name || '—'} · ${r.overall}/5 · Level ${r.level.n} ${r.level.name}`));
  const facts = [
    ['Liên hệ', [k.name, k.role, k.email, k.phone].filter(Boolean).join(' · ')],
    ['Ngành / quy mô / doanh thu', [c.industry, c.size, c.revenue].filter(Boolean).join(' · ')],
    ['IT / dữ liệu', [c.itTeam, c.dataTeam].filter(Boolean).join(' · ')],
    ['Hệ thống', [...(c.systems || []), c.systemsOther].filter(Boolean).join(', ')],
    ['Mục tiêu', (n.goals || []).join('; ')], ['Hỗ trợ mong muốn', (n.support || []).join('; ')],
    ['Bắt đầu / ngân sách', [n.timeline, n.budget].filter(Boolean).join(' · ')],
    ['Vấn đề lớn nhất', n.pains], ['Câu hỏi của lãnh đạo', n.questions],
    ['Theo lĩnh vực', r.domains.map((d) => `${d.name} ${d.score}`).join(' · ')],
    ['Gợi ý', `${r.pkg.name} · ${FIT_LABEL[r.fit].label}`],
  ];
  for (const [label, value] of facts) {
    const p = el('p');
    p.append(el('b', `${label}: `), document.createTextNode(value || '—'));
    body.append(p);
  }
  const list = el('ol', undefined, 'mono');
  for (const q of ALL_QUESTIONS) {
    const v = item.answers?.[q.id];
    list.append(el('li', `${q.text} → ${v === undefined ? '—' : v === 0 ? 'Không rõ' : `${v}. ${q.options[v - 1]}`}`));
  }
  body.append(list);
  $('detail').showModal();
}

function addRows(items) {
  const tbody = $('rows');
  for (const item of items) {
    const r = scoreAssessment(item.answers || {}, item.needs || {});
    const c = item.company || {};
    const k = item.contact || {};
    const tr = el('tr');
    [fmtTime(item.createdAt), c.name, c.industry, c.size, r.overall, `L${r.level.n} ${r.level.name}`, FIT_LABEL[r.fit].label.split(',')[0],
      item.needs?.timeline, item.source === 'ai' ? 'AI' : 'Form', [k.name, k.email || k.phone].filter(Boolean).join(' · ')]
      .forEach((v) => tr.append(el('td', v ?? '—')));
    tr.style.cursor = 'pointer';
    tr.addEventListener('click', () => showDetail(item, r));
    tbody.append(tr);
  }
}

async function load(reset) {
  $('app-error').textContent = '';
  try {
    const data = await fetchPage(reset ? null : cursor);
    if (!data) return;
    if (reset) $('rows').replaceChildren();
    addRows(data.items);
    cursor = data.cursor;
    $('more').hidden = !cursor;
    $('updated').textContent = `Cập nhật ${fmtTime(new Date().toISOString())}`;
  } catch (e) {
    $('app-error').textContent = e.message || 'Có lỗi xảy ra.';
  }
}

$('refresh').addEventListener('click', () => load(true));
$('more').addEventListener('click', () => load(false));
$('detail-close').addEventListener('click', () => $('detail').close());
load(true);
