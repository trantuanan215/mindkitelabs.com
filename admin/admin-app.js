// Admin dashboard controller: sign-in, auto-refreshing stats, paged player list, change-password dialog.
import * as api from './admin-api.js';
import { $, fmtTime, renderBreakdown, renderKpis, renderNewPerDay, renderPlayers } from './admin-render.js';

const PAGE = 25;
const REFRESH_MS = 60_000;
let offset = 0;
let timer = 0;

const ERRORS = {
  invalid_credentials: 'Email hoặc mật khẩu không đúng.',
  rate_limited: 'Thử quá nhiều lần. Vui lòng đợi rồi thử lại.',
  admin_not_configured: 'Máy chủ chưa thiết lập tài khoản admin.',
  too_short: 'Mật khẩu mới cần ít nhất 12 ký tự.',
  too_long: 'Mật khẩu mới quá dài.',
  too_simple: 'Mật khẩu mới cần 3 trong 4 loại: chữ thường, chữ hoa, số, ký hiệu.',
  same_as_current: 'Mật khẩu mới phải khác mật khẩu hiện tại.',
  contains_email: 'Mật khẩu mới không được chứa tên email.',
};
const message = (e) => ERRORS[e.code] || ERRORS[e.message] || e.message || 'Có lỗi xảy ra.';

function show(view) {
  $('login-view').hidden = view !== 'login';
  $('app-view').hidden = view !== 'app';
  clearInterval(timer);
  if (view === 'app') {
    $('must-change').hidden = !api.session()?.mustChangePassword;
    timer = setInterval(() => { if (!document.hidden) refresh(); }, REFRESH_MS);
    refresh();
  }
}

function onAuthError(e) {
  if (e.status === 401) { show('login'); return true; }
  $('app-error').textContent = message(e);
  return false;
}

async function loadPlayers() {
  const list = await api.players(offset, PAGE);
  renderPlayers(list);
  const from = list.total ? offset + 1 : 0;
  $('page-info').textContent = `${from}–${offset + list.players.length} / ${list.total}`;
  $('players-count').textContent = list.total >= 1000 ? '(1000 người hoạt động gần nhất)' : '';
  $('prev').disabled = offset === 0;
  $('next').disabled = list.nextOffset === null;
}

async function refresh() {
  $('app-error').textContent = '';
  try {
    const s = await api.stats();
    renderKpis(s);
    renderNewPerDay(s.newPerDay);
    renderBreakdown('by-channel', s.byChannel);
    renderBreakdown('platforms', s.platforms);
    renderBreakdown('versions', s.versions);
    renderBreakdown('locales', s.locales);
    renderBreakdown('levels', s.levels);
    $('updated').textContent = `Cập nhật ${fmtTime(s.generatedAt)}`;
    await loadPlayers();
  } catch (e) {
    onAuthError(e);
  }
}

$('login-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const f = ev.currentTarget;
  const btn = f.querySelector('button');
  $('login-error').textContent = '';
  btn.disabled = true;
  try {
    await api.login(f.email.value.trim(), f.password.value);
    f.password.value = '';
    offset = 0;
    show('app');
  } catch (e) {
    $('login-error').textContent = message(e);
  } finally {
    btn.disabled = false;
  }
});

const dialog = $('password-dialog');
const openPassword = () => { $('password-form').reset(); $('password-error').textContent = ''; dialog.showModal(); };
$('open-password').addEventListener('click', openPassword);
$('banner-change').addEventListener('click', openPassword);
$('password-cancel').addEventListener('click', () => dialog.close());
$('password-form').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const f = ev.currentTarget;
  if (f.newPassword.value !== f.confirm.value) { $('password-error').textContent = 'Hai mật khẩu mới không khớp.'; return; }
  try {
    await api.changePassword(f.currentPassword.value, f.newPassword.value);
    f.reset();
    dialog.close();
    $('must-change').hidden = true;
  } catch (e) {
    if (e.status === 401 && e.code !== 'invalid_credentials') { dialog.close(); show('login'); return; }
    $('password-error').textContent = e.code === 'invalid_credentials' ? 'Mật khẩu hiện tại không đúng.' : message(e);
  }
});

$('refresh').addEventListener('click', refresh);
$('logout').addEventListener('click', () => { api.signOut(); show('login'); });
$('prev').addEventListener('click', () => { offset = Math.max(0, offset - PAGE); loadPlayers().catch(onAuthError); });
$('next').addEventListener('click', () => { offset += PAGE; loadPlayers().catch(onAuthError); });

show(api.session() ? 'app' : 'login');
