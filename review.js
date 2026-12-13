// RideAlong Reviewer Console: a separate, staff-only page for checking driver documents.
import * as backend from './backend.js';

const $ = s => document.querySelector(s);
const root = $('#root');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DOC = {licence: 'Driving licence', aadhaar: 'Aadhaar'};
const REASONS = ['Photo unclear', 'Name does not match', 'Document expired', 'Not a valid document', 'Part of the document is hidden'];
const sb = () => backend.client();
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
function ago(t) {
  const m = Math.round((Date.now() - Date.parse(t)) / 60000);
  if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60); if (h < 24) return h + ' h ago';
  return Math.round(h / 24) + ' d ago';
}
const overdue = d => d.status === 'pending' && Date.now() - Date.parse(d.created_at) > 24 * 3600e3;
let toastTimer;
function toast(msg) { const t = $('#rc-toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200); }
async function rpc(fn, args = {}) { const {data, error} = await sb().rpc(fn, args); if (error) throw new Error(error.message); return data; }

const state = {me: null, tab: 'mine', docs: [], team: [], stats: null, history: [], selected: null, search: '', type: 'all', reason: '', page: 'queue'};

// ---------------------------------------------------------------- auth gate
function gate(html) { root.className = 'gate'; root.innerHTML = `<div class="gate-card"><div class="brand"><span class="brand-mark">R</span> RideAlong Review</div>${html}</div>`; }
function signInScreen(msg = '') {
  gate(`<h2>Reviewer sign in</h2><p>Only RideAlong review team members can open this console.</p>
    <button class="btn" data-act="google">Continue with Google</button>
    <form id="email-form" style="display:grid;gap:8px"><input name="email" type="email" placeholder="Work email" required autocomplete="email"><button class="btn light" type="submit">Email me a code</button></form>
    <p class="err" id="gate-err">${esc(msg)}</p>`);
}
function codeScreen(email) {
  gate(`<h2>Enter your code</h2><p>We sent a 6-digit code to <b>${esc(email)}</b>.</p>
    <form id="code-form" style="display:grid;gap:8px" data-email="${esc(email)}"><input name="code" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" autocomplete="one-time-code" required placeholder="6-digit code"><button class="btn" type="submit">Verify & open console</button></form>
    <button class="btn ghost" data-act="signout">Use another account</button><p class="err" id="gate-err"></p>`);
  $('#code-form input').focus();
}
function deniedScreen() {
  gate(`<h2>No access</h2><p>You are signed in as <b>${esc(state.me?.email || '')}</b>, but this account is not on the review team.</p>
    <p>Ask your admin to add this email in <b>Team</b>.</p>
    <button class="btn light" data-act="signout">Sign out</button><a class="btn ghost" href="./">Open RideAlong app</a>`);
}

// ---------------------------------------------------------------- data
async function load(keepSelection = true) {
  const status = state.tab === 'approved' ? 'approved' : state.tab === 'rejected' ? 'rejected' : 'pending';
  const [docs, stats, team] = await Promise.all([rpc('review_queue', {p_status: status}), rpc('review_stats'), rpc('list_reviewers')]);
  state.docs = docs || []; state.stats = (stats || [])[0] || {}; state.team = team || [];
  if (!keepSelection || !state.docs.some(d => d.id === state.selected)) state.selected = visibleDocs()[0]?.id ?? null;
}
function visibleDocs() {
  const q = state.search.trim().toLowerCase();
  return state.docs.filter(d =>
    (state.tab !== 'mine' || d.assigned_to === state.me.id) &&
    (state.tab !== 'unassigned' || !d.assigned_to) &&
    (state.type === 'all' || d.doc_type === state.type) &&
    (!q || (d.account_name + ' ' + d.account_email).toLowerCase().includes(q)));
}

// ---------------------------------------------------------------- views
function shell(inner) {
  const s = state.stats || {}, me = state.me;
  const tab = (id, label, n) => `<button class="tab ${state.page === 'queue' && state.tab === id ? 'on' : ''}" data-tab="${id}">${label}${n != null ? `<span class="n">${n}</span>` : ''}</button>`;
  root.className = '';
  root.innerHTML = `<header class="top"><div class="brand"><span class="brand-mark">R</span> Review</div>
    <div class="who"><span class="pill ${me.is_admin ? '' : 'grey'}">${me.is_admin ? 'Admin' : 'Reviewer'}</span><span class="name">${esc(me.name)}</span>
    <a class="btn small light" href="./" target="_blank" rel="noopener">App</a><button class="btn small light" data-act="signout">Sign out</button></div></header>
   <section class="stats" aria-label="Today at a glance">
    <button class="stat" data-tab="pending"><strong>${s.pending ?? 0}</strong><span>Pending</span></button>
    <button class="stat" data-tab="unassigned"><strong>${s.unassigned ?? 0}</strong><span>Unassigned</span></button>
    <button class="stat" data-tab="mine"><strong>${s.mine ?? 0}</strong><span>My queue</span></button>
    <div class="stat ${s.older_than_24h ? 'warn' : ''}"><strong>${s.older_than_24h ?? 0}</strong><span>Waiting 24 h+</span></div>
    <div class="stat"><strong>${s.approved_today ?? 0}</strong><span>Approved today</span></div>
    <div class="stat"><strong>${s.rejected_today ?? 0}</strong><span>Rejected today</span></div>
   </section>
   <nav class="tabs" aria-label="Queues">${tab('mine', 'My queue', s.mine)}${tab('unassigned', 'Unassigned', s.unassigned)}${tab('pending', 'All pending', s.pending)}${tab('approved', 'Approved')}${tab('rejected', 'Rejected')}
    <button class="tab ${state.page === 'activity' ? 'on' : ''}" data-page="activity">Activity</button>
    ${me.is_admin ? `<button class="tab ${state.page === 'team' ? 'on' : ''}" data-page="team">Team</button>` : ''}</nav>
   ${inner}`;
}
function queueView() {
  const docs = visibleDocs(), d = docs.find(x => x.id === state.selected);
  const list = docs.length ? docs.map(x => `<button class="item ${x.id === state.selected ? 'on' : ''}" data-doc="${x.id}">
     <span class="avatar">${esc(initials(x.account_name))}</span>
     <span><b>${esc(x.account_name)}</b><small>${DOC[x.doc_type]} · ${ago(x.created_at)}${x.assigned_to_name ? ' · ' + esc(x.assigned_to_name) : ''}</small></span>
     <span>${overdue(x) ? '<span class="pill red">24h+</span>' : x.status !== 'pending' ? `<span class="pill ${x.status === 'approved' ? '' : 'red'}">${x.status}</span>` : x.assigned_to ? '' : '<span class="pill amber">New</span>'}</span>
    </button>`).join('') : `<div class="empty">${state.tab === 'mine' ? 'Nothing in your queue. Pick something from Unassigned.' : 'No documents here.'}</div>`;
  shell(`<main class="main ${d ? 'has-detail' : ''}">
    <section class="panel list-panel"><div class="filters"><input id="search" placeholder="Search name or email" value="${esc(state.search)}">
     <select id="type"><option value="all">All types</option><option value="licence" ${state.type === 'licence' ? 'selected' : ''}>Licence</option><option value="aadhaar" ${state.type === 'aadhaar' ? 'selected' : ''}>Aadhaar</option></select></div>
     <div class="list">${list}</div></section>
    <section class="panel detail-panel">${d ? detailView(d) : '<div class="empty">Select a document to review.</div>'}</section></main>`);
  if (d) void loadPreview(d);
}
function detailView(d) {
  const me = state.me, mineOrFree = !d.assigned_to || d.assigned_to === me.id || me.is_admin, pending = d.status === 'pending';
  const assign = me.is_admin
    ? `<select id="assign"><option value="">Unassigned</option>${state.team.map(t => `<option value="${t.id}" ${t.id === d.assigned_to ? 'selected' : ''}>${esc(t.name)} (${t.open_assigned})</option>`).join('')}</select><button class="btn small light" data-act="assign">Assign</button>`
    : d.assigned_to ? `<span>Assigned to <b>${esc(d.assigned_to_name)}</b></span>` : `<button class="btn small" data-act="claim">Claim for me</button>`;
  return `<div class="detail">
    <div class="detail-head"><div><button class="btn small ghost back" data-act="back">‹ Back to list</button><h2>${DOC[d.doc_type]}</h2><p>${esc(d.account_name)} · ${esc(d.account_email)} · uploaded ${ago(d.created_at)}</p></div>
     <span class="pill ${d.status === 'approved' ? '' : d.status === 'rejected' ? 'red' : overdue(d) ? 'red' : 'amber'}">${d.status === 'pending' ? (overdue(d) ? 'Waiting 24 h+' : 'Pending') : d.status}</span></div>
    <div class="doc-view" id="doc-view">Loading document…</div>
    <div class="check ${d.name_matches ? '' : 'bad'}"><big>${d.name_matches ? '👀' : '⚠️'}</big><span>${d.name_matches
      ? `Check that the name printed on the document is <b>${esc(d.account_name)}</b>.`
      : `The account name changed after upload. It is now <b>${esc(d.account_name)}</b>. Reject and ask the user to upload again.`}</span></div>
    <div class="facts"><div class="fact"><span>Account name</span><b>${esc(d.account_name)}</b></div><div class="fact"><span>Email</span><b>${esc(d.account_email)}</b></div>
     <div class="fact"><span>Assigned to</span><b>${esc(d.assigned_to_name || '—')}</b></div>${d.reviewed_by_name ? `<div class="fact"><span>Reviewed by</span><b>${esc(d.reviewed_by_name)} · ${ago(d.reviewed_at)}</b></div>` : ''}
     ${d.reject_reason ? `<div class="fact"><span>Reason</span><b>${esc(d.reject_reason)}</b></div>` : ''}</div>
    ${pending ? `<div class="assign">${assign}</div>
    ${mineOrFree ? `<div class="decide"><div class="reasons">${REASONS.map(r => `<button class="reason ${state.reason === r ? 'on' : ''}" data-reason="${esc(r)}">${r}</button>`).join('')}</div>
     <textarea id="reason" placeholder="Reason (needed only to reject)" maxlength="160">${esc(state.reason)}</textarea>
     <div class="decide-row"><button class="btn danger" data-act="reject">✕ Reject</button><button class="btn" data-act="approve" ${d.name_matches ? '' : 'disabled'}>✓ Approve</button></div>
     <span class="kbd"><kbd>A</kbd> approve · <kbd>R</kbd> reject · <kbd>J</kbd>/<kbd>K</kbd> next / previous</span></div>`
      : `<p class="kbd">This document is assigned to ${esc(d.assigned_to_name)}.</p>`}` : ''}
   </div>`;
}
async function loadPreview(d) {
  const box = $('#doc-view'); if (!box) return;
  try {
    const url = await backend.documentUrl(d.file_path);
    if (state.selected !== d.id) return;
    box.innerHTML = (/\.pdf$/i.test(d.file_path) ? `<iframe src="${esc(url)}" title="Document"></iframe>` : `<img src="${esc(url)}" alt="${esc(DOC[d.doc_type])} of ${esc(d.account_name)}">`)
      + `<a class="btn small light open" href="${esc(url)}" target="_blank" rel="noopener">Open full size</a>`;
  } catch (err) { box.textContent = 'Could not load the document: ' + err.message; }
}
async function activityView() {
  try { state.history = await rpc('review_history', {p_limit: 150}); } catch (err) { toast(err.message); }
  const label = {assign: 'assigned', unassign: 'unassigned', approved: 'approved', rejected: 'rejected', add_reviewer: 'added reviewer', remove_reviewer: 'removed reviewer'};
  shell(`<div class="page"><section class="panel"><table><thead><tr><th>When</th><th>Who</th><th>Action</th><th>User</th><th>Note</th></tr></thead><tbody>
   ${state.history.length ? state.history.map(h => `<tr><td>${ago(h.created_at)}</td><td>${esc(h.actor_name || '—')}</td><td>${esc(label[h.action] || h.action)}${h.document_id ? ' #' + h.document_id : ''}</td><td>${esc(h.target_name || '')}</td><td>${esc(h.detail)}</td></tr>`).join('') : '<tr><td colspan="5" class="empty">No activity yet.</td></tr>'}
   </tbody></table></section></div>`);
}
function teamView() {
  shell(`<div class="page"><section class="panel">
   <form class="add-row" id="add-form"><input name="email" type="email" placeholder="Team member's email (they must sign in to RideAlong once)" required><button class="btn" type="submit">Add reviewer</button></form>
   <table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Open</th><th>Reviewed</th><th></th></tr></thead><tbody>
   ${state.team.map(t => `<tr><td>${esc(t.name)}</td><td>${esc(t.email)}</td><td><span class="pill ${t.is_admin ? '' : 'grey'}">${t.is_admin ? 'Admin' : 'Reviewer'}</span></td><td>${t.open_assigned}</td><td>${t.reviewed_total}</td>
     <td>${t.id === state.me.id ? '' : `<button class="btn small light" data-remove="${t.id}" data-name="${esc(t.name)}">Remove</button>`}</td></tr>`).join('')}
   </tbody></table></section></div>`);
}
async function render() {
  if (state.page === 'team') return teamView();
  if (state.page === 'activity') return activityView();
  queueView();
}
async function refresh(keep = true) { try { await load(keep); } catch (err) { toast(err.message); } render(); }

// ---------------------------------------------------------------- actions
async function decide(approve) {
  const d = state.docs.find(x => x.id === state.selected); if (!d) return;
  const reason = ($('#reason')?.value || '').trim();
  if (!approve && !reason) { toast('Pick or type a reason to reject.'); $('#reason')?.focus(); return; }
  const order = visibleDocs().map(x => x.id), next = order[order.indexOf(d.id) + 1] ?? null;
  try {
    await rpc('review_verification', {p_id: d.id, p_approve: approve, p_reason: approve ? null : reason});
    toast(approve ? `Approved ${DOC[d.doc_type]} for ${d.account_name}` : 'Rejected. The user was told why.');
    state.reason = ''; state.selected = next; await refresh(true);
  } catch (err) { toast(err.message); }
}
function move(step) {
  const ids = visibleDocs().map(x => x.id); if (!ids.length) return;
  const i = Math.max(0, ids.indexOf(state.selected)); state.selected = ids[Math.min(ids.length - 1, Math.max(0, i + step))]; state.reason = ''; render();
}

document.addEventListener('click', async e => {
  const b = e.target.closest('button,[data-act]'); if (!b) return;
  if (e.target.matches('.doc-view img')) { e.target.classList.toggle('zoom'); return; }
  const act = b.dataset.act;
  if (act === 'google') { try { await backend.googleSignIn(); } catch (err) { $('#gate-err').textContent = err.message; } return; }
  if (act === 'signout') { await backend.signOut().catch(() => {}); state.me = null; signInScreen(); return; }
  if (b.dataset.tab) { state.page = 'queue'; state.tab = b.dataset.tab; state.selected = null; return refresh(false); }
  if (b.dataset.page) { state.page = b.dataset.page; return render(); }
  if (b.dataset.doc) { state.selected = Number(b.dataset.doc); state.reason = ''; return render(); }
  if (act === 'back') { state.selected = null; return render(); }
  if (b.dataset.reason) { state.reason = state.reason === b.dataset.reason ? '' : b.dataset.reason; const t = $('#reason'); if (t) t.value = state.reason; document.querySelectorAll('.reason').forEach(r => r.classList.toggle('on', r.dataset.reason === state.reason)); return; }
  if (act === 'approve') return decide(true);
  if (act === 'reject') return decide(false);
  if (act === 'claim' || act === 'assign') {
    const who = act === 'claim' ? state.me.id : ($('#assign').value || null);
    try { await rpc('assign_verification', {p_id: state.selected, p_reviewer: who}); toast(who ? 'Assigned.' : 'Unassigned.'); await refresh(true); } catch (err) { toast(err.message); }
    return;
  }
  if (b.dataset.remove) {
    if (!confirm(`Remove ${b.dataset.name} from the review team?`)) return;
    try { await rpc('remove_reviewer', {p_user: b.dataset.remove}); toast('Removed.'); await refresh(true); state.page = 'team'; render(); } catch (err) { toast(err.message); }
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'search') { state.search = e.target.value; const pos = e.target.selectionStart; render(); const s = $('#search'); s.focus(); s.setSelectionRange(pos, pos); }
  if (e.target.id === 'reason') state.reason = e.target.value;
});
document.addEventListener('change', e => { if (e.target.id === 'type') { state.type = e.target.value; render(); } });
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, err = $('#gate-err');
  if (f.id === 'email-form') { const email = f.email.value.trim().toLowerCase(); try { await backend.sendEmailOtp(email); codeScreen(email); } catch (x) { err.textContent = /rate|seconds/i.test(x.message) ? 'Please wait a minute before asking for another code.' : x.message; } }
  if (f.id === 'code-form') { try { await backend.verifyEmailOtp(f.dataset.email, f.code.value.trim()); await start(); } catch (x) { err.textContent = /expired|invalid/i.test(x.message) ? 'That code is wrong or expired.' : x.message; } }
  if (f.id === 'add-form') { try { await rpc('add_reviewer', {p_email: f.email.value}); toast('Added to the review team.'); await refresh(true); state.page = 'team'; render(); } catch (x) { toast(x.message); } }
});
document.addEventListener('keydown', e => {
  if (!state.me || state.page !== 'queue' || e.target.matches?.('input,textarea,select') || e.metaKey || e.ctrlKey) return;
  const k = e.key.toLowerCase();
  if (k === 'j') move(1); else if (k === 'k') move(-1);
  else if (k === 'a' && $('[data-act="approve"]:not([disabled])')) decide(true);
  else if (k === 'r' && $('#reason')) { e.preventDefault(); $('#reason').focus(); }
});

// ---------------------------------------------------------------- start
async function start() {
  if (!backend.userId()) return signInScreen();
  try { state.me = (await rpc('review_me'))[0]; } catch (err) { return signInScreen(err.message); }
  if (!state.me?.is_support) return deniedScreen();
  await refresh(false);
}
backend.init(() => setTimeout(start, 0)).then(start).catch(err => signInScreen('Could not connect: ' + err.message));
// refresh the queue every 30 s, but never while a reviewer is looking at a document
setInterval(() => { if (state.me?.is_support && state.page === 'queue' && document.visibilityState === 'visible' && !document.querySelector('.main.has-detail')) refresh(true); }, 30000);
