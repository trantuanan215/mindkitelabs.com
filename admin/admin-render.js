// DOM rendering for the admin dashboard. Every value is written with textContent, never as HTML.

const nf = new Intl.NumberFormat('vi-VN');
const dtf = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });

export const $ = (id) => document.getElementById(id);

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = String(text);
  return e;
}

export function fmtTime(iso) {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? dtf.format(t) : '—';
}

export function ago(iso) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (!Number.isFinite(s)) return '—';
  if (s < 60) return 'vừa xong';
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  return `${Math.floor(s / 86400)} ngày trước`;
}

export function renderKpis(s) {
  const items = [
    ['Đang online', s.activeNow, 'live'], ['DAU', s.dau], ['WAU', s.wau], ['MAU', s.mau],
    ['Tổng người chơi', s.totalPlayers], ['Tài khoản', s.accounts], ['Khách', s.guests],
  ];
  const box = $('kpis');
  box.replaceChildren(...items.map(([label, value, cls]) => {
    const k = el('div', `kpi${cls ? ` ${cls}` : ''}`);
    k.append(el('span', 'kpi-label', label), el('strong', 'kpi-value', nf.format(value ?? 0)));
    return k;
  }));
}

export function renderNewPerDay(days) {
  const max = Math.max(1, ...days.map((d) => d.count));
  $('new-per-day').replaceChildren(...days.map((d) => {
    const col = el('div', 'bar-col');
    col.title = `${d.day}: ${d.count}`;
    const bar = el('div', 'bar');
    bar.style.height = `${(d.count / max) * 100}%`;
    col.append(el('span', 'bar-n', d.count || ''), bar, el('span', 'bar-day', d.day.slice(8)));
    return col;
  }));
}

const LABELS = Object.assign(Object.create(null), { apple: 'Apple', google: 'Google', guest: 'Khách', ios: 'iOS', android: 'Android', web: 'Web', unknown: 'Chưa rõ', other: 'Khác' });

/** Horizontal bars from {key: count} or [{bucket, count}]. */
export function renderBreakdown(id, data) {
  const pairs = Array.isArray(data) ? data.map((d) => [d.bucket, d.count]) : Object.entries(data).sort((a, b) => b[1] - a[1]);
  const total = pairs.reduce((s, [, v]) => s + v, 0) || 1;
  const rows = pairs.map(([k, v]) => {
    const row = el('div', 'hb');
    const fill = el('div', 'hb-fill');
    fill.style.width = `${(v / total) * 100}%`;
    const track = el('div', 'hb-track');
    track.append(fill);
    row.append(el('span', 'hb-label', LABELS[k] ?? k), track, el('span', 'hb-n', `${nf.format(v)} · ${Math.round((v / total) * 100)}%`));
    return row;
  });
  $(id).replaceChildren(...(rows.length ? rows : [el('p', 'muted', 'Chưa có dữ liệu')]));
}

export function renderPlayers(list) {
  const tbody = $('players');
  if (!list.players.length) {
    const tr = el('tr');
    const td = el('td', 'muted', 'Chưa có người chơi');
    td.colSpan = 9;
    tr.append(td);
    tbody.replaceChildren(tr);
    return;
  }
  tbody.replaceChildren(...list.players.map((p) => {
    const tr = el('tr');
    const last = el('td', '', ago(p.lastActiveAt));
    last.title = fmtTime(p.lastActiveAt);
    tr.append(
      el('td', 'mono', p.id), el('td', '', p.kind === 'account' ? 'Tài khoản' : 'Khách'), el('td', '', LABELS[p.channel] ?? p.channel),
      el('td', '', LABELS[p.platform] ?? p.platform), el('td', '', LABELS[p.version] ?? p.version), el('td', 'num', p.level ?? '—'),
      el('td', 'num', p.sessions ?? '—'), el('td', '', fmtTime(p.firstActiveAt)), last,
    );
    return tr;
  }));
}
