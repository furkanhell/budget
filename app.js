/* Budgie — personal finance app (no AI, data stays on this phone) */
(function () {
'use strict';

/* ---------------- helpers ---------------- */
const app = document.getElementById('app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SYM = { TRY: '₺', USD: '$', EUR: '€' };
const nf0 = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const nfx = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function fmt(n, cur = 'TRY', o = {}) {
  const v = Math.abs(+n || 0);
  const s = nfx.format(v);
  return (n < 0 && !o.abs ? '−' : '') + SYM[cur] + ' ' + s;
}
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const ym = d => d.getFullYear() + '-' + pad(d.getMonth() + 1);
const nowStr = () => { const d = new Date(); return ymd(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const parseD = s => { const [a, b] = String(s).split('T'); const [y, m, d] = a.split('-').map(Number); const [h, mi] = (b || '12:00').split(':').map(Number); return new Date(y, m - 1, d, h || 0, mi || 0); };
const dayStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, 1);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dShort = d => pad(d.getDate()) + ' ' + MONTHS[d.getMonth()];
function dRel(s) { const d = dayStart(parseD(s)), t = dayStart(new Date()); const diff = Math.round((t - d) / 864e5); if (diff === 0) return 'Today'; if (diff === 1) return 'Yesterday'; return dShort(d) + (d.getFullYear() !== t.getFullYear() ? ' ' + d.getFullYear() : ''); }
const ymLabel = s => { const [y, m] = s.split('-').map(Number); return MONTHS_L[m - 1] + ' ' + y; };
const uid = () => Math.random().toString(36).slice(2, 10);
const num = v => { if (typeof v === 'number') return v; v = String(v || '').trim().replace(/\s/g, ''); if (/,\d{1,2}$/.test(v) || (v.includes(',') && !v.includes('.'))) v = v.replace(/\./g, '').replace(',', '.'); else v = v.replace(/,/g, ''); const n = parseFloat(v); return isNaN(n) ? 0 : n; };
const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------------- icons ---------------- */
const IC = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11L21 7H6"/>',
  food: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2.5 2-2.5 7 0 9v9"/>',
  coffee: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6"/>',
  repeat: '<path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4"/>',
  bus: '<rect x="4" y="3" width="16" height="15" rx="2"/><path d="M4 11h16M7 21v-3M17 21v-3"/><circle cx="8" cy="14.5" r=".8"/><circle cx="16" cy="14.5" r=".8"/>',
  car: '<path d="M5 16v-5l2-5h10l2 5v5M3 16h18v3H3zM7 19v2M17 19v2M5 11h14"/>',
  bag: '<path d="M5 8h14l-1 13H6L5 8zM9 8V6a3 3 0 0 1 6 0v2"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  scissors: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 8l12 10M8 16L20 6"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 12h18"/>',
  gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8c-2-4-6-3-5 0M12 8c2-4 6-3 5 0"/>',
  plane: '<path d="M2 16l20-8-3 13-6-5-3 4v-6l9-6-11 5z"/>',
  stroller: '<path d="M4 5a8 8 0 0 0 8 8V5H4zM4 13h13l3-7"/><circle cx="7" cy="19" r="2"/><circle cx="16" cy="19" r="2"/>',
  book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6M20 4v14h-6"/>',
  bank: '<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18"/>',
  dots: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  swap: '<path d="M7 7h13l-4-4M17 17H4l4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  chev: '<path d="M9 18l6-6-6-6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 0 0 4 0"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  bed: '<path d="M3 19V7M21 19v-6H3M7 13v-3h5v3"/>',
  shirt: '<path d="M8 3L3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
  bottle: '<path d="M10 2h4v3h-4zM9 5h6l1 3v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8zM8 12h8"/>',
  drop: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  suitcase: '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v5M15 11v5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.1A1.6 1.6 0 0 0 7.5 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 1.8 14H1.7a2 2 0 0 1 0-4h.1A1.6 1.6 0 0 0 3.3 7.6a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 7.6 3.3h.1A1.6 1.6 0 0 0 9 1.8V1.7a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1A1.6 1.6 0 0 0 22.3 9h.1a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  upload: '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9a3 3 0 0 0-2.5-1c-1.7 0-3 1-3 2s1.3 1.6 3 2 3 1 3 2-1.3 2-3 2a3 3 0 0 1-2.5-1M12 6v2M12 16v2"/>'
};
const ico = (n, size = 20, sw = 2) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${IC[n] || IC.dots}</svg>`;

/* ---------------- seed ---------------- */
function seed() {
  const accounts = [{ id: 'cash', name: 'Cash', type: 'cash', color: '#37B24D', tint: '#CDE9D3' }];
  const cats = [
    ['groceries', 'Groceries', 'cart', '#2F9E44', 1500], ['food', 'Food & drink', 'food', '#FF6B4A', 7000], ['coffee', 'Coffee', 'coffee', '#8B5E3C', 1500],
    ['home', 'Home', 'home', '#12A594', 0], ['bills', 'Bills & fees', 'receipt', '#3B3FB6', 0], ['subs', 'Subscriptions', 'repeat', '#7048E8', 0],
    ['transport', 'Transport', 'bus', '#2B6CE5', 0], ['car', 'Car', 'car', '#495057', 4000], ['shopping', 'Shopping', 'bag', '#E0457B', 3000],
    ['health', 'Health', 'heart', '#D9363E', 0], ['personal', 'Personal care', 'scissors', '#AE3EC9', 1500], ['fun', 'Entertainment', 'film', '#8E4DFF', 2000],
    ['gift', 'Gift', 'gift', '#F76707', 1500], ['travel', 'Travel', 'plane', '#1098AD', 0], ['baby', 'Baby', 'stroller', '#F06595', 0],
    ['education', 'Education', 'book', '#5C940D', 0], ['loan', 'Bank loan', 'bank', '#364FC7', 0], ['other', 'Other', 'dots', '#868E96', 750]
  ].map(([id, name, icon, color, limit]) => ({ id, name, icon, color, limit, type: 'exp' }))
   .concat([
    ['salary', 'Salary', 'briefcase', '#2F9E44'], ['bonus', 'Bonus / premium', 'star', '#F59F00'], ['side', 'Side income', 'spark', '#12A594'],
    ['cashback', 'Refund / cashback', 'undo', '#1098AD'], ['reimb', 'Paid back to me', 'swap', '#5C7CFA'], ['giftin', 'Gift received', 'gift', '#F76707'],
    ['investin', 'Investment income', 'trend', '#364FC7'], ['otherin', 'Other income', 'dots', '#868E96']
   ].map(([id, name, icon, color]) => ({ id, name, icon, color, type: 'inc' })));
  return {
    v: 1, accounts, cats, schedules: [], paid: {}, tx: [],
    baby: { due: ym(addMonths(new Date(), 6)), fund: 0, view: 'area', items: [], after: [{ id: 'a1', name: 'Diapers', amount: 0, on: false }, { id: 'a2', name: 'Formula', amount: 0, on: false }, { id: 'a3', name: 'Wipes & care', amount: 0, on: false }] },
    trips: [], activeTrip: null, words: {},
    settings: { rates: { USD: null, EUR: null, at: null, manual: false }, lockId: null, lastBackup: null, balancesChecked: true },
    stmtOverride: {}
  };
}
const BABY_AREAS = [['room', 'Room', 'bed', '#8E4DFF'], ['clothes', 'Clothes', 'shirt', '#D6336C'], ['feeding', 'Feeding', 'bottle', '#FF6B4A'], ['hygiene', 'Hygiene & bath', 'drop', '#12A594'], ['outings', 'Outings', 'stroller', '#2B6CE5'], ['health', 'Health', 'heart', '#D9363E'], ['bag', 'Hospital bag', 'suitcase', '#F59F00'], ['toys', 'Toys & books', 'book', '#5C940D'], ['other', 'Other', 'dots', '#868E96']];

/* ---------------- storage ---------------- */
let S = null;
const DBN = 'money-app', ST = 'kv';
function idb() { return new Promise((res, rej) => { const r = indexedDB.open(DBN, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function load() {
  try { const db = await idb(); return await new Promise(res => { const q = db.transaction(ST).objectStore(ST).get('state'); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); }
  catch (e) { try { return JSON.parse(localStorage.getItem('money-state') || 'null'); } catch (_) { return null; } }
}
let saveT = null;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    try { const db = await idb(); db.transaction(ST, 'readwrite').objectStore(ST).put(S, 'state'); }
    catch (e) { try { localStorage.setItem('money-state', JSON.stringify(S)); } catch (_) {} }
  }, 150);
  queueNotifSync();
}

/* ---------------- phone notifications (via your own Cloudflare sender) ---------------- */
function NS() { S.settings.notif = S.settings.notif || { url: '', on: false, token: '', days: [3, 0], hour: 9 }; return S.settings.notif; }
function notifUrl() { return (NS().url || '').trim().replace(/\/+$/, ''); }
let notifT = null, notifSig = '';
function queueNotifSync() { if (!S || !S.settings || !S.settings.notif || !S.settings.notif.on) return; clearTimeout(notifT); notifT = setTimeout(() => syncNotif(false), 2500); }
function whenTxt(off) { return off === 0 ? 'due today' : off === 1 ? 'due tomorrow' : 'due in ' + off + ' days'; }
function buildReminders() {
  const n = NS(), out = [], now = Date.now();
  for (const u of upcoming(62)) {
    let id, name, body;
    if (u.type === 'stmt') {
      const L = u.st.left, parts = [];
      if (L.TRY) parts.push(fmt(L.TRY)); if (L.USD) parts.push(fmt(L.USD, 'USD')); if (L.EUR) parts.push(fmt(L.EUR, 'EUR'));
      id = 'st-' + u.a.id + '-' + ymd(u.date); name = u.a.name + ' statement';
      body = (parts.join(' + ') || fmt(0)) + (u.est ? ' so far (statement not closed yet)' : ' left to pay');
    } else {
      const s = u.o.s; id = 'sc-' + u.o.key; name = schedLabel(s, u.o.idx);
      body = s.variable ? 'Not paid yet' + (u.amount ? ' · last ' + fmt(u.amount) : '') + ' · ' + acc(s.acc).name : fmt(u.amount, u.cur) + ' · ' + acc(s.acc).name;
      if (s.variable && s.invDay) { const inv = new Date(u.date.getFullYear(), u.date.getMonth(), s.invDay, n.hour, 0, 0); if (inv.getTime() >= now - 3600e3 && inv < u.date) out.push({ id: 'inv-' + u.o.key, at: inv.toISOString(), off: -1, name, short: 'bill out', title: name + ' bill is out', body: 'Due ' + pad(u.date.getDate()) + ' ' + MONTHS[u.date.getMonth()] + ' · tap Mark paid when you pay it' }); }
    }
    for (const off of n.days) {
      const d = new Date(u.date.getFullYear(), u.date.getMonth(), u.date.getDate() - off, n.hour, 0, 0);
      if (d.getTime() < now - 3600e3) continue;
      out.push({ id: id + '-' + off, at: d.toISOString(), off, name, short: body.split(' · ')[0].replace(' left to pay', '').replace('Not paid yet', 'not paid'), title: name + ' ' + whenTxt(off), body });
    }
  }
  /* several reminders at the same moment become one notification */
  const groups = {};
  for (const r of out) (groups[r.at + '|' + r.off] = groups[r.at + '|' + r.off] || []).push(r);
  const res = Object.values(groups).map(g => g.length === 1 ? { id: g[0].id, at: g[0].at, title: g[0].title, body: g[0].body } : {
    id: 'grp-' + g.map(r => r.id).sort().join('+').slice(0, 60), at: g[0].at,
    title: g[0].off === -1 ? g.length + ' bills are out' : g.length + ' payments ' + whenTxt(g[0].off),
    body: g.map(r => r.name + ' ' + r.short).join(' · ')
  });
  /* baby list: one summary on the 1st of the month */
  const nowD = new Date();
  let first = new Date(nowD.getFullYear(), nowD.getMonth(), 1, n.hour, 0, 0);
  if (first.getTime() < now - 3600e3) first = new Date(nowD.getFullYear(), nowD.getMonth() + 1, 1, n.hour, 0, 0);
  const fm = ym(first);
  const due = (S.baby.items || []).filter(i => i.state === 'todo' && i.by && i.by <= fm);
  if (due.length) res.push({ id: 'baby-' + fm, at: first.toISOString(), title: due.length + ' baby item' + (due.length > 1 ? 's' : '') + ' to buy by ' + MONTHS_L[first.getMonth()], body: due.slice(0, 3).map(i => i.name).join(' · ') + (due.length > 3 ? ' +' + (due.length - 3) + ' more' : '') });
  /* backup: when 2 weeks pass without one */
  const base = S.settings.lastBackup || n.since || now;
  const b = new Date(base + 7 * 864e5); b.setHours(n.hour, 0, 0, 0);
  while (b.getTime() < now - 3600e3) b.setDate(b.getDate() + 7); /* then once a week until you back up */
  res.push({ id: 'backup-' + ymd(new Date(base)), at: b.toISOString(), title: 'Time for a Budgie backup', body: 'Tap here, then Save to Files → iCloud Drive.' });
  return res;
}
/* spending limits: shown right away on this phone (80% and 100%, once each per month) */
async function checkLimits() {
  const n = NS(); if (!n.on) return;
  let changed = false;
  if (!n.since) { n.since = Date.now(); changed = true; }
  if (!window.Notification || Notification.permission !== 'granted') { if (changed) save(); return; }
  n.limSent = n.limSent || {};
  const m = ym(new Date()), st = monthStats(m), fire = [];
  for (const c of S.cats) {
    if (!c.limit || c.type !== 'exp') continue;
    const v = st.byCat[c.id] || 0, pct = v / c.limit;
    for (const lvl of [100, 80]) {
      const k = c.id + '|' + m + '|' + lvl;
      if (pct * 100 >= lvl && !n.limSent[k]) {
        n.limSent[c.id + '|' + m + '|80'] = 1; n.limSent[k] = 1; changed = true;
        if (n.limInit) fire.push({ title: lvl === 100 ? c.name + ': over this month\'s limit' : c.name + ': 80% of this month\'s limit used', body: fmt(v) + ' of ' + fmt(c.limit) + ' spent' });
        break;
      }
    }
  }
  for (const k of Object.keys(n.limSent)) if (k.split('|')[1] < ym(addMonths(new Date(), -2))) delete n.limSent[k];
  if (!n.limInit) { n.limInit = true; save(); return; } /* first run: don't alert for what is already over */
  if (changed) save();
  if (!fire.length) return;
  try { const reg = await navigator.serviceWorker.ready; for (const f of fire) await reg.showNotification(f.title, { body: f.body, icon: 'assets/icons/bird-192.png', tag: 'limit-' + f.title }); } catch (e) {}
}
async function notifPost(path, body) {
  const r = await fetch(notifUrl() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: NS().token }, body || {})) });
  const d = await r.json().catch(() => ({})); if (!r.ok || d.ok === false) throw new Error(d.error || ('Error ' + r.status)); return d;
}
async function syncNotif(force) {
  const n = NS(); if (!n.on || !notifUrl()) return;
  try { await checkLimits(); } catch (e) {}
  const items = buildReminders(), sig = JSON.stringify(items);
  if (!force && sig === notifSig) return;
  try { const d = await notifPost('/sync', { items }); notifSig = sig; n.lastSync = Date.now(); n.count = d.count; n.err = ''; }
  catch (e) { n.err = String(e.message || e); }
}
function b64uToBytes(str) { str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '='; const s = atob(str), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
async function notifTurnOn() {
  const n = NS(); const inp = document.getElementById('n_url'); if (inp) n.url = inp.value.trim();
  if (!notifUrl().startsWith('https://')) { toast('Paste your sender address first (starts with https://)'); return; }
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !window.Notification) { toast('Open Budgie from the home screen icon to turn on notifications'); return; }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') { toast('Notifications are not allowed. iPhone Settings → Notifications → Budgie'); return; }
  try {
    const info = await fetch(notifUrl() + '/vapid').then(r => r.json());
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (sub) { const cur = sub.options && sub.options.applicationServerKey; if (cur && btoaKey(cur) !== info.key) { await sub.unsubscribe(); sub = null; } }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToBytes(info.key) });
    if (!n.token) n.token = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('');
    await notifPost('/register', { sub: sub.toJSON() });
    n.on = true; if (!n.since) n.since = Date.now(); notifSig = ''; await syncNotif(true); save(); render();
    toast('Notifications are on ✓');
  } catch (e) { n.err = String(e.message || e); save(); render(); toast('Could not turn on: ' + n.err); }
}
function btoaKey(buf) { const b = new Uint8Array(buf); let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }

/* ---------------- lookups ---------------- */

const DARKQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
function themePref() { return (S && S.settings && S.settings.theme) || 'auto'; }
function isDark() { const t = themePref(); return t === 'dark' || (t === 'auto' && DARKQ.matches); }
function applyTheme() {
  const d = isDark(); document.documentElement.classList.toggle('dark', d);
  const m = document.getElementById('themeMeta'); if (m) m.content = d ? '#0D1130' : '#F4F2FF';
}
function tintC(c) { /* card tints: pale in light mode, a deep version of the same colour in dark mode */
  if (!c || !isDark()) return c;
  const h = c.replace('#', ''); if (h.length !== 6) return '#0D1130';
  let [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let hu = 0;
  if (d) hu = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hu = (hu * 60 + 360) % 360; const sat = d < 0.04 ? 0.12 : 0.55, L = 0.2;
  const C = (1 - Math.abs(2 * L - 1)) * sat, X = C * (1 - Math.abs((hu / 60) % 2 - 1)), m = L - C / 2;
  const [r1, g1, b1] = hu < 60 ? [C, X, 0] : hu < 120 ? [X, C, 0] : hu < 180 ? [0, C, X] : hu < 240 ? [0, X, C] : hu < 300 ? [X, 0, C] : [C, 0, X];
  return '#' + [r1, g1, b1].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
}
function glowCss(c) { /* soft glow in the card colour over the normal background */
  if (!c) return '';
  const h = c.replace('#', ''); if (h.length !== 6) return '';
  let [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let hu = 0;
  if (d) hu = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hu = Math.round((hu * 60 + 360) % 360); const grey = d < 0.04;
  const dk = isDark(), col = `hsla(${hu}, ${grey ? 8 : 70}%, ${dk ? 50 : 72}%, ${dk ? 0.42 : 0.75})`;
  return `background-color:var(--bg);background-image:radial-gradient(140% 60% at 50% 0%, ${col}, transparent 72%);background-repeat:no-repeat`;
}
function setBodyGlow(c) { document.body.style.cssText = glowCss(c); }
if (DARKQ.addEventListener) DARKQ.addEventListener('change', () => { applyTheme(); render(); });
const acc = id => S.accounts.find(a => a.id === id) || { id, name: id, type: 'debit', color: '#868E96', tint: '#F6F5FB' };
const cat = id => S.cats.find(c => c.id === id) || { id, name: 'Other', icon: 'dots', color: '#868E96' };
const activeAccs = () => S.accounts.filter(a => !a.archived);
const accCurs = a => a.type === 'credit' ? ['TRY', 'USD', 'EUR'] : (a.type === 'fx' ? [a.cur] : ['TRY']);
const isSpend = t => t.kind === 'expense';

function balances(accId) {
  const b = {};
  const add = (c, v) => { b[c] = (b[c] || 0) + v; };
  for (const t of S.tx) {
    const cur = t.cur || 'TRY';
    if (t.kind === 'transfer') { if (t.from === accId) add(cur, -t.amount); if (t.to === accId) add(t.curTo || cur, t.amountTo != null ? t.amountTo : t.amount); continue; }
    if (t.acc !== accId) continue;
    if (t.kind === 'expense' || t.kind === 'invest') add(cur, -t.amount);
    else if (t.kind === 'income' || t.kind === 'investout' || t.kind === 'payin' || t.kind === 'loanin') add(cur, t.amount);
    else if (t.kind === 'adjust') add(cur, t.amount);
  }
  Object.keys(b).forEach(k => { b[k] = Math.round(b[k] * 100) / 100; });
  return b;
}
function rate(cur) { if (cur === 'TRY') return 1; const r = S.settings.rates[cur]; return r || null; }
function cardInfo(a) {
  const b = balances(a.id);
  const debt = { TRY: Math.max(0, -(b.TRY || 0)), USD: Math.max(0, -(b.USD || 0)), EUR: Math.max(0, -(b.EUR || 0)) };
  let used = debt.TRY, approx = false;
  for (const c of ['USD', 'EUR']) if (debt[c] > 0) { const r = rate(c); if (r) { used += debt[c] * r; approx = true; } else approx = 'norate'; }
  const credit = Math.max(0, b.TRY || 0); /* overpaid: the bank owes you this, so it adds to Available */
  const avail = Math.round(((a.limit || 0) + credit - used) * 100) / 100;
  return { b, debt, used, avail, approx, credit };
}

/* statement periods for credit cards */
function closeDate(a, y, m) { return new Date(y, m, Math.min(a.stmtDay || 1, daysIn(y, m)), 23, 59); }
function lastClose(a, ref = new Date()) { let c = closeDate(a, ref.getFullYear(), ref.getMonth()); if (c > ref) c = closeDate(a, ref.getFullYear(), ref.getMonth() - 1); return c; }
function shiftClose(a, c, n) { return closeDate(a, c.getFullYear(), c.getMonth() + n); }
function periodIndex(a, d) { /* 0 = period ending at lastClose(of d)+1 */ let c = closeDate(a, d.getFullYear(), d.getMonth()); if (d > c) c = shiftClose(a, c, 1); return c; }
function dueDateFor(a, close) { const dd = a.dueDay || ((a.stmtDay || 1) + 10); let d = new Date(close.getFullYear(), close.getMonth(), Math.min(dd, daysIn(close.getFullYear(), close.getMonth()))); if (dd <= (a.stmtDay || 1)) d = new Date(close.getFullYear(), close.getMonth() + 1, Math.min(dd, daysIn(close.getFullYear(), close.getMonth() + 1))); return d; }
function chargesFor(a, closeEnd) {
  const start = shiftClose(a, closeEnd, -1), res = { TRY: 0, USD: 0, EUR: 0 };
  for (const t of S.tx) {
    if (t.kind !== 'expense' || t.acc !== a.id) continue;
    const d = parseD(t.date), cur = t.cur || 'TRY', n = t.inst || 1;
    if (n <= 1) { if (d > start && d <= closeEnd) res[cur] += t.amount; continue; }
    const first = periodIndex(a, d);
    for (let k = 0; k < n; k++) { const c = shiftClose(a, first, k); if (c.getTime() === closeEnd.getTime()) res[cur] += t.amount / n; }
  }
  return res;
}
function paymentsSince(a, since) {
  const res = { TRY: 0, USD: 0, EUR: 0 };
  for (const t of S.tx) {
    const d = parseD(t.date); if (d <= since) continue;
    if (t.kind === 'transfer' && t.to === a.id) res[t.curTo || t.cur || 'TRY'] += (t.amountTo != null ? t.amountTo : t.amount);
    if (t.kind === 'payin' && t.acc === a.id) res[t.cur || 'TRY'] += t.amount;
  }
  return res;
}
function balAt(a, when) {
  const b = { TRY: 0, USD: 0, EUR: 0 };
  for (const t of S.tx) {
    if (parseD(t.date) > when) continue; const cur = t.cur || 'TRY';
    if (t.kind === 'transfer') { if (t.from === a.id) b[cur] -= t.amount; if (t.to === a.id) b[t.curTo || cur] += (t.amountTo != null ? t.amountTo : t.amount); continue; }
    if (t.acc !== a.id) continue;
    if (t.kind === 'expense' || t.kind === 'invest') b[cur] -= t.amount; else b[cur] += t.amount;
  }
  return b;
}
function futureInst(a, close) { /* instalment parts that belong to statements after this close */
  const f = { TRY: 0, USD: 0, EUR: 0 };
  for (const t of S.tx) if (t.kind === 'expense' && t.acc === a.id && (t.inst || 1) > 1 && parseD(t.date) <= close) {
    const first = periodIndex(a, parseD(t.date));
    for (let k = 0; k < t.inst; k++) if (shiftClose(a, first, k) > close) f[t.cur || 'TRY'] += t.amount / t.inst;
  }
  return f;
}
function statement(a) {
  const close = lastClose(a), due = dueDateFor(a, close), next = shiftClose(a, close, 1), nextDue = dueDateFor(a, next);
  const ov = S.stmtOverride[a.id + '|' + ymd(close)];
  const bc = balAt(a, close), fc = futureInst(a, close), amt = {};
  for (const c of ['TRY', 'USD', 'EUR']) amt[c] = ov ? (ov[c] || 0) : Math.max(0, Math.round((-bc[c] - fc[c]) * 100) / 100);
  const pay = paymentsSince(a, close), left = {}; let any = false;
  for (const c of ['TRY', 'USD', 'EUR']) { left[c] = Math.max(0, Math.round((amt[c] - pay[c]) * 100) / 100); if (left[c] > 0.009) any = true; }
  const bn = balAt(a, new Date(8.64e15)), fn = futureInst(a, next), current = {};
  for (const c of ['TRY', 'USD', 'EUR']) current[c] = Math.max(0, Math.round((-bn[c] - fn[c] - left[c]) * 100) / 100);
  const instLeft = [];
  for (const t of S.tx) if (t.kind === 'expense' && t.acc === a.id && (t.inst || 1) > 1) {
    const first = periodIndex(a, parseD(t.date)); let done = 0;
    for (let k = 0; k < t.inst; k++) if (shiftClose(a, first, k) <= close) done++;
    if (done < t.inst) instLeft.push({ t, done, n: t.inst });
  }
  return { close, due, next, nextDue, charges: amt, left, paid: !any, current, instLeft, overridden: !!ov, overdue: any && dayStart(new Date()) > due };
}

/* schedules */
function monthsBetween(a, b) { const [y1, m1] = a.split('-').map(Number), [y2, m2] = b.split('-').map(Number); return (y2 - y1) * 12 + (m2 - m1); }
function occurrence(s, ymStr) {
  const k = monthsBetween(s.start, ymStr); if (k < 0) return null;
  const idx = (s.startIndex || 1) + k;
  if (s.count && idx > s.count) return null;
  const [y, m] = ymStr.split('-').map(Number);
  const date = new Date(y, m - 1, Math.min(s.day, daysIn(y, m - 1)));
  return { s, ym: ymStr, idx, date, key: s.id + '|' + ymStr, paid: !!S.paid[s.id + '|' + ymStr] };
}
function upcoming(days = 30, accId = null) {
  const now = new Date(), t0 = dayStart(now), end = new Date(t0.getTime() + days * 864e5), out = [];
  const months = [ym(addMonths(now, -1)), ym(now), ym(addMonths(now, 1)), ym(addMonths(now, 2))];
  for (const s of S.schedules) {
    if (s.paused) continue;
    if (accId && s.acc !== accId) continue;
    for (const m of months) {
      const o = occurrence(s, m); if (!o || o.paid) continue;
      if (o.date < new Date(t0.getTime() - 20 * 864e5) || o.date > end) continue;
      out.push({ type: 'sched', date: o.date, o, amount: s.variable ? lastBill(s) : s.amount, bill: !!s.variable, cur: s.cur || 'TRY', overdue: o.date < t0 });
    }
  }
  for (const a of S.accounts) {
    if (a.archived || a.type !== 'credit') continue;
    if (accId && a.id !== accId) continue;
    const st = statement(a);
    if (!st.paid && st.due <= end) out.push({ type: 'stmt', date: st.due, a, st, overdue: st.overdue });
    const curTot = st.current.TRY + st.current.USD + st.current.EUR;
    if (curTot > 0 && st.nextDue <= end) out.push({ type: 'stmt', est: true, date: st.nextDue, a, st: Object.assign({}, st, { left: st.current }), overdue: false });
  }
  out.sort((x, y) => x.date - y.date);
  return out;
}
function lastBill(s) {
  const keys = Object.keys(S.paid).filter(k => k.startsWith(s.id + '|')).sort();
  for (let i = keys.length - 1; i >= 0; i--) { const t = S.tx.find(x => x.id === S.paid[keys[i]]); if (t) return t.amount; }
  return 0;
}
/* planning: salary, fixed costs, safe to spend, forecast */
function toTRY(v, cur) { const r = rate(cur || 'TRY'); return r ? v * r : 0; }
function salaryEst() {
  const now = new Date();
  for (let i = 0; i < 4; i++) { const m = ym(addMonths(now, -i)); let v = 0; for (const t of monthTx(m)) if (t.kind === 'income' && t.cat === 'salary') v += toTRY(t.amount, t.cur); if (v > 0) return v; }
  return 0;
}
function instParts(ymStr) { /* card instalments: parts 2..n of earlier purchases that fall in this month */
  const out = [];
  for (const t of S.tx) if (t.kind === 'expense' && (t.inst || 1) > 1) {
    const k = monthsBetween(t.date.slice(0, 7), ymStr);
    if (k >= 1 && k < t.inst) out.push({ name: (t.note || cat(t.cat).name) + ' · ' + (k + 1) + '/' + t.inst, amount: toTRY(t.amount / t.inst, t.cur), inst: true, acc: t.acc });
  }
  return out;
}
function fixedFor(ymStr, unpaidOnly) {
  const items = [];
  for (const s of S.schedules) {
    if (s.paused) continue; const o = occurrence(s, ymStr); if (!o || (unpaidOnly && o.paid)) continue;
    items.push({ name: schedLabel(s, o.idx), amount: s.variable ? lastBill(s) : toTRY(s.amount, s.cur), day: o.date.getDate(), est: !!s.variable, acc: s.acc });
  }
  items.sort((a, b) => a.day - b.day);
  for (const p of instParts(ymStr)) items.push(p);
  return { items, total: items.reduce((a, b) => a + b.amount, 0) };
}
function safeToSpend() {
  const now = new Date(), m = ym(now); let earned = 0, spent = 0;
  for (const t of monthTx(m)) { if (t.kind === 'income') earned += toTRY(t.amount, t.cur); else if (t.kind === 'expense') spent += toTRY(t.amount, t.cur) / ((t.inst || 1) > 1 ? t.inst : 1); }
  const salary = salaryEst(), income = Math.max(earned, salary), fixed = fixedFor(m, true);
  const daysLeft = daysIn(now.getFullYear(), now.getMonth()) - now.getDate() + 1, left = income - spent - fixed.total;
  return { income, earned, salary, spent, fixed, left, daysLeft, perDay: left > 0 ? Math.floor(left / daysLeft) : 0 };
}
function upWindow() { /* upcoming = rest of this month; in the last week also the first week of next month */
  const now = new Date(), y = now.getFullYear(), mo = now.getMonth(), dim = daysIn(y, mo);
  return { days: dim - now.getDate(), label: 'by end of ' + MONTHS_L[mo] };
}
function forecastHtml() {
  const now = new Date(), sal = salaryEst();
  const rows = [1, 2, 3].map(i => {
    const m = ym(addMonths(now, i)), f = fixedFor(m, false), pct = sal ? Math.min(100, f.total / sal * 100) : 0, over = sal && f.total > sal;
    return `<button class="li" data-a="fcMonth" data-m="${m}" style="flex-direction:column;align-items:stretch;gap:7px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span class="t" style="font-weight:800">${MONTHS_L[+m.slice(5) - 1]}</span><span style="font-size:12.5px;color:var(--sub)"><b style="color:var(--ink)">${fmt(Math.round(f.total))}</b> fixed${sal ? ` · <b style="color:${over ? 'var(--bad)' : 'var(--good)'}">${fmt(Math.round(sal - f.total))}</b> ${over ? 'short' : 'left'}` : ''}</span></div>${sal ? `<div style="height:9px;border-radius:6px;background:var(--chipbg);overflow:hidden"><div style="height:100%;width:${pct}%;background:${over ? 'var(--bad)' : 'var(--accent)'};border-radius:6px"></div></div>` : ''}</button>`;
  }).join('');
  return `<div class="row-between"><span class="lbl">Next 3 months · fixed costs</span><span class="muted" style="font-size:12px">${sal ? 'vs salary' : 'add salary to compare'}</span></div><div class="list">${rows}</div>`;
}
function schedLabel(s, idx) { return s.name + (s.count ? ' · ' + idx + '/' + s.count : ''); }
function loanInfo(s) {
  const paidN = Object.keys(S.paid).filter(k => k.startsWith(s.id + '|')).length;
  const lastIdx = (s.startIndex || 1) - 1 + paidN;
  const left = Math.max(0, (s.count || 0) - lastIdx);
  const [y, m] = s.start.split('-').map(Number);
  const endM = new Date(y, m - 1 + (s.count - (s.startIndex || 1)), 1);
  return { done: lastIdx, left, remaining: left * s.amount, end: endM };
}

/* month stats */
function monthTx(ymStr) { return S.tx.filter(t => t.date.slice(0, 7) === ymStr); }
function monthStats(ymStr, cur = 'TRY', acc = '') {
  const r = { earned: 0, spent: 0, invested: 0, byCat: {}, byAcc: {} };
  for (const t of monthTx(ymStr)) {
    if ((t.cur || 'TRY') !== cur) continue;
    if (acc && t.acc !== acc) continue;
    if (t.kind === 'income') r.earned += t.amount;
    else if (t.kind === 'expense') { r.spent += t.amount; r.byCat[t.cat] = (r.byCat[t.cat] || 0) + t.amount; r.byAcc[t.acc] = (r.byAcc[t.acc] || 0) + t.amount; }
    else if (t.kind === 'invest') r.invested += t.amount;
  }
  return r;
}
function insight() {
  const now = new Date(), m0 = ym(now), cur = monthStats(m0);
  const prev = [1, 2, 3].map(i => monthStats(ym(addMonths(now, -i))));
  const frac = now.getDate() / daysIn(now.getFullYear(), now.getMonth());
  let best = null;
  for (const c of S.cats.filter(c => c.type === 'exp' && !['loan', 'baby', 'travel', 'home', 'bills', 'subs', 'health'].includes(c.id))) {
    const avg = prev.reduce((s, p) => s + (p.byCat[c.id] || 0), 0) / 3; const v = cur.byCat[c.id] || 0;
    if (avg < 300 || v < 500) continue;
    const pace = v / Math.max(frac, 0.25);
    const pct = Math.round((pace / avg - 1) * 100);
    if (pct >= 25 && (!best || pct > best.pct)) best = { c, pct };
  }
  if (best) return `${best.c.name} is on track to be ${best.pct}% above your 3-month average.`;
  for (const c of S.cats) if (c.limit && (cur.byCat[c.id] || 0) >= 0.8 * c.limit) return `${c.name}: ${Math.round((cur.byCat[c.id] || 0) / c.limit * 100)}% of this month's limit used.`;
  return null;
}

/* ---------------- UI state ---------------- */
const U = { tab: 'home', view: null, sheet: null, draft: null, month: ym(new Date()), mcur: 'TRY', q: '', fAcc: '', fCat: '', fMonth: '', toast: null, locked: false };
function go(tab) { U.tab = tab; U.view = null; U.sheet = null; render(); window.scrollTo(0, 0); }
function open(view) { U.view = view; render(); window.scrollTo(0, 0); }
function toast(msg) { U.toast = msg; render(); setTimeout(() => { U.toast = null; render(); }, 2200); }

/* ---------------- components ---------------- */
function cardFace(a, w, h, extraStyle = '') {
  const bg = a.imgData || a.img;
  if (bg) return `<div class="ccard" style="width:${w};height:${h};background-color:${a.color};background-image:url('${bg}');${extraStyle}"></div>`;
  return `<div class="ccard" style="width:${w};height:${h};background:${a.color};${extraStyle}"><div class="noimg"><span style="font-size:15px">${esc(a.name)}</span><span style="font-size:11px;opacity:.8">${a.type === 'fx' ? a.cur : a.type}</span></div></div>`;
}
/* category icons as colourful emoji (Apple emoji on iPhone); 'emo:🥩' = custom emoji */
const EMOJI = { cart: '🛒', food: '🍽️', coffee: '☕', home: '🏠', receipt: '🧾', repeat: '📺', bus: '🚌', car: '🚗', bag: '🛍️', heart: '🩺', scissors: '💇', film: '🎬', gift: '🎁', plane: '✈️', stroller: '🍼', book: '📚', bank: '🏦', dots: '📦', briefcase: '💼', star: '⭐', spark: '💡', undo: '💸', swap: '🤝', trend: '📈', coin: '🪙', shirt: '👕', bottle: '🍼', drop: '💧', tag: '🏷️' };
function emojiOf(icon) { return icon && icon.startsWith('emo:') ? icon.slice(4) : EMOJI[icon]; }
function uiBadge(icon, color, size = 38) { return `<div class="badge" style="width:${size}px;height:${size}px;background:${color}">${ico(icon, Math.round(size / 2))}</div>`; }
function badge(icon, color, size = 38) {
  const e = emojiOf(icon);
  if (e) return `<div class="badge emo" style="width:${size}px;height:${size}px;background:${color}33;font-size:${Math.round(size * 0.55)}px;line-height:1">${e}</div>`;
  return `<div class="badge" style="width:${size}px;height:${size}px;background:${color}">${ico(icon, Math.round(size / 2))}</div>`;
}
function txRow(t, opts = {}) {
  let icon, color, title, sub, amt, cls = '';
  const a = acc(t.acc), cur = t.cur || 'TRY';
  if (t.kind === 'expense') { const c = cat(t.cat); icon = c.icon; color = c.color; title = t.note || c.name; sub = c.name + ' · ' + dRel(t.date); amt = (t.amount < 0 ? '+' : '') + fmt(Math.abs(t.amount), cur); if (t.amount < 0) cls = 'in'; if (t.inst > 1) sub += ' · ' + t.inst + ' taksit'; }
  else if (t.kind === 'income') { const c = cat(t.cat); icon = c.icon; color = c.color; title = t.note || c.name; sub = c.name + ' · ' + dRel(t.date); amt = '+' + fmt(t.amount, cur); cls = 'in'; }
  else if (t.kind === 'transfer') { icon = 'swap'; color = '#5C7CFA'; title = t.note || 'Transfer'; sub = acc(t.from).name + ' → ' + acc(t.to).name + ' · ' + dRel(t.date); amt = fmt(t.amount, cur); cls = 'mv'; }
  else if (t.kind === 'invest') { icon = 'trend'; color = '#364FC7'; title = t.note || 'Investment'; sub = 'Moved to investment · ' + dRel(t.date); amt = fmt(t.amount, cur); cls = 'mv'; }
  else if (t.kind === 'investout') { icon = 'trend'; color = '#364FC7'; title = t.note || 'From investment'; sub = 'Investment returned · ' + dRel(t.date); amt = '+' + fmt(t.amount, cur); cls = 'mv'; }
  else if (t.kind === 'payin') { icon = 'card'; color = '#5C7CFA'; title = t.note || 'Card payment'; sub = 'Card payment · ' + dRel(t.date); amt = '+' + fmt(t.amount, cur); cls = 'mv'; }
  else if (t.kind === 'loanin') { icon = 'bank'; color = '#364FC7'; title = t.note || 'Loan received'; sub = 'Loan received · ' + dRel(t.date); amt = '+' + fmt(t.amount, cur); cls = 'mv'; }
  else { icon = 'edit'; color = '#868E96'; title = t.note || 'Balance correction'; sub = 'Correction · ' + dRel(t.date); amt = (t.amount > 0 ? '+' : '') + fmt(t.amount, cur); cls = 'mv'; }
  const thumbAcc = t.kind === 'transfer' ? acc(t.from) : a;
  const thumb = opts.noThumb ? '' : `<span class="ccard" style="width:30px;height:19px;border-radius:4px;display:block;background-color:${thumbAcc.color};${(thumbAcc.imgData || thumbAcc.img) ? `background-image:url('${thumbAcc.imgData || thumbAcc.img}')` : ''}"></span>`;
  const trip = t.trip ? `<span class="tag" style="margin-left:4px">${esc((S.trips.find(x => x.id === t.trip) || {}).name || 'Trip')}</span>` : '';
  return `<button class="li" data-a="editTx" data-id="${t.id}">${badge(icon, color)}<div class="main"><div class="t">${esc(title)}</div><div class="s">${esc(sub)}${trip}</div></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px"><span class="amt ${cls}">${amt}</span>${thumb}</div></button>`;
}
function navBar() {
  const b = (tab, label, icon) => `<button class="${U.tab === tab && !U.view ? 'on' : ''}" data-a="tab" data-tab="${tab}">${ico(icon, 22)}${label}</button>`;
  return `<nav class="nav"><div class="in">${b('home', 'Home', 'home')}${b('month', 'Month', 'chart')}<button data-a="add" aria-label="Add"><span class="add">${ico('plus', 26, 2.6)}</span></button>${b('baby', 'Baby', 'heart')}${b('more', 'More', 'gear')}</div></nav>`;
}
function backHead(title, right = '') {
  return `<div class="top" style="align-items:center"><button data-a="back" style="display:flex;align-items:center;gap:2px;font-weight:700;color:var(--accent);min-height:44px">${ico('back', 20)}Back</button><h2>${esc(title)}</h2><div style="min-width:60px;text-align:right">${right}</div></div>`;
}

/* ---------------- views ---------------- */
function vHome() {
  const now = new Date();
  const W = upWindow(), up = upcoming(30), upM = upcoming(W.days);
  const tot = { TRY: 0, USD: 0, EUR: 0 }; let nStmt = 0, nOther = 0;
  for (const u of upM) { if (u.type === 'stmt') { nStmt++; for (const c in u.st.left) tot[c] += u.st.left[c]; } else { nOther++; tot[u.cur] += u.amount; } }
  const fxp = ['USD', 'EUR'].filter(c => tot[c] > 0).map(c => `<span class="fxpill">+ ${fmt(tot[c], c)}</span>`).join('');
  const cards = activeAccs().map(a => {
    let line1, line2;
    if (a.type === 'credit') {
      const ci = cardInfo(a); const st = statement(a);
      const fx = ['USD', 'EUR'].filter(c => ci.debt[c] > 0).map(c => ` <span style="font-size:12px;font-weight:700;color:var(--accent)">+ ${fmt(ci.debt[c], c)}</span>`).join('');
      line1 = ci.credit ? `<span style="font-size:16px;font-weight:800;color:var(--good)">${fmt(ci.credit, 'TRY', { exact: true })}</span> <span style="font-size:12px;font-weight:700;color:var(--good)">overpaid</span>${fx}` : `<span style="font-size:16px;font-weight:800">${fmt(ci.debt.TRY)}</span>${fx}`;
      line2 = `Available ${ci.approx ? '≈ ' : ''}<b style="color:var(--ink)">${fmt(ci.avail, 'TRY', { exact: ci.credit > 0 })}</b> · due ${dShort(st.paid ? st.nextDue : st.due)}`;
    } else {
      const b = balances(a.id); const c0 = a.type === 'fx' ? a.cur : 'TRY';
      line1 = `<span style="font-size:16px;font-weight:800">${fmt(b[c0] || 0, c0)}</span> <span style="font-size:12px;font-weight:700;color:var(--good)">Balance</span>`;
      line2 = esc(a.type === 'cash' ? 'Cash' : a.type === 'fx' ? 'Currency account' : 'Debit' + (a.info ? ' · ' + a.info : ''));
    }
    return `<button class="cardtile" data-a="openAcc" data-id="${a.id}">${cardFace(a, '214px', '135px')}<div style="padding:0 2px">${line1}</div><div style="font-size:12px;color:var(--sub);padding:0 2px;margin-top:-6px">${line2}</div></button>`;
  }).join('');
  const latest = S.tx.filter(t => t.kind === 'expense' || t.kind === 'income').slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const ins = insight();
  const backupDue = !S.settings.lastBackup || (Date.now() - S.settings.lastBackup) > 7 * 864e5;
  const firstRun = !S.settings.balancesChecked;
  const sf = safeToSpend();
  const safeBox = sf.income ? `<button class="box" data-a="safeInfo" style="display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;width:100%"><div><div style="font-size:12px;font-weight:700;color:var(--sub)">Safe to spend today</div><div style="font-size:28px;font-weight:800;letter-spacing:-.02em;color:${sf.left > 0 ? 'var(--good)' : 'var(--bad)'}">${fmt(sf.perDay)}</div></div><div style="text-align:right;font-size:12.5px;color:var(--sub);line-height:1.45">${sf.left > 0 ? `<b style="color:var(--ink)">${fmt(Math.round(sf.left))}</b> left<br>for ${sf.daysLeft} day${sf.daysLeft === 1 ? '' : 's'}` : `Over by<br><b style="color:var(--bad)">${fmt(Math.round(-sf.left))}</b>`}</div></button>` : `<button class="box" data-a="safeInfo" style="text-align:left;width:100%;font-size:13px;color:var(--sub)"><b style="color:var(--ink)">Safe to spend today</b><br>Add your salary as income (category Salary) to see it.</button>`;
  return `<div class="page">
  <div class="top"><div><div class="kicker">${MONTHS_L[now.getMonth()]} ${now.getFullYear()}</div><h1>Home</h1></div>${S.activeTrip ? `<span class="tag" style="background:#1098AD;color:#fff">${ico('plane', 12)} ${esc((S.trips.find(t => t.id === S.activeTrip) || {}).name)}</span>` : ''}</div>
  ${firstRun ? `<button class="insight" style="background:var(--chipbg);color:var(--ink);text-align:left" data-a="checkBalances">${ico('check', 18)}<span>Welcome! Check your account balances once, so everything matches your bank. Tap here.</span></button>` : ''}
  <div class="hero"><div class="k">Due ${W.label}</div><div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><span class="big">${fmt(tot.TRY)}</span>${fxp}</div><div class="k" style="font-weight:500">${nStmt} card statement${nStmt === 1 ? '' : 's'} · ${nOther} scheduled payment${nOther === 1 ? '' : 's'}</div></div>
  ${safeBox}
  <div class="row-between"><span class="lbl">My cards</span><span class="muted" style="font-size:12px">${activeAccs().length} accounts · swipe</span></div>
  <div class="scroller">${cards}</div>
  <div class="row-between"><span class="lbl">Latest spendings</span><a href="#" data-a="allTx">See all</a></div>
  <div class="list">${latest.map(t => txRow(t)).join('') || '<div class="empty">No transactions yet</div>'}</div>
  <div class="row-between"><span class="lbl">Upcoming · next 30 days</span><a href="#" data-a="scheds">Manage</a></div>
  <div class="list">${up.map(upRow).join('') || '<div class="empty">Nothing due in the next 30 days</div>'}</div>
  ${forecastHtml()}
  ${ins ? `<div class="insight">${ico('trend', 18)}<span>${esc(ins)}</span></div>` : ''}
  ${backupDue ? `<button class="insight" style="background:var(--chipbg);color:var(--ink);text-align:left" data-a="backup">${ico('download', 18)}<span>${S.settings.lastBackup ? 'Last backup was over a week ago.' : 'No backup yet.'} Tap to save a backup file to iCloud Drive.</span></button>` : ''}
  </div>`;
}
function upRow(u) {
  if (u.type === 'stmt') {
    const a = u.a, fx = ['USD', 'EUR'].filter(c => u.st.left[c] > 0).map(c => `<div style="font-size:12px;font-weight:800;color:var(--accent)">+ ${fmt(u.st.left[c], c)}</div>`).join('');
    return `<button class="li" data-a="openAcc" data-id="${a.id}"><div class="badge" style="background:${a.color};flex-direction:column;gap:0"><span style="font-size:9px;font-weight:700">${MONTHS[u.date.getMonth()].toUpperCase()}</span><span style="font-size:16px;font-weight:800;line-height:1">${pad(u.date.getDate())}</span></div><div class="main"><div class="t">${esc(a.name)} statement</div><div class="s">${u.overdue ? '<b style="color:var(--bad)">Overdue</b>' : u.est ? 'So far · closes ' + dShort(u.st.next) + ' · due ' + dShort(u.date) : 'Due ' + dShort(u.date)}</div></div><div style="text-align:right"><div class="amt">${fmt(u.st.left.TRY)}</div>${fx}</div></button>`;
  }
  const s = u.o.s, c = cat(s.cat), a = acc(s.acc);
  return `<div class="li"><div class="badge" style="background:${c.color};flex-direction:column;gap:0"><span style="font-size:9px;font-weight:700">${MONTHS[u.date.getMonth()].toUpperCase()}</span><span style="font-size:16px;font-weight:800;line-height:1">${pad(u.date.getDate())}</span></div><div class="main"><div class="t">${esc(schedLabel(s, u.o.idx))}</div><div class="s">${u.overdue ? '<b style="color:var(--bad)">Not paid yet</b> · ' : ''}${s.variable ? (new Date() < new Date(u.date.getFullYear(), u.date.getMonth(), s.invDay || 1) ? 'Bill out on ' + pad(s.invDay || 1) + ' ' + MONTHS[u.date.getMonth()] + ' · ' : 'Bill out · ') : ''}${esc(c.name)} · ${esc(a.name)}</div></div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">${s.variable ? `<span class="amt" style="font-size:13px;color:var(--sub)">${u.amount ? 'last ' + fmt(u.amount) : 'amount on bill'}</span>` : `<span class="amt">${fmt(s.amount, s.cur || 'TRY')}</span>`}<button class="pill" style="background:var(--chipbg);color:var(--ink);padding:5px 10px" data-a="payOcc" data-key="${u.o.key}">Mark paid</button></div></div>`;
}

function vAccount(id) {
  const a = acc(id); setBodyGlow(a.tint);
  const tx = S.tx.filter(t => t.acc === id || t.from === id || t.to === id).slice().sort((x, y) => y.date.localeCompare(x.date));
  let body = '';
  if (a.type === 'credit') {
    const ci = cardInfo(a), st = statement(a);
    const usedPct = a.limit ? clamp(ci.used / a.limit * 100, 0, 100) : 0;
    const fx = ['USD', 'EUR'].filter(c => ci.debt[c] > 0).map(c => ` <span style="font-size:13px;color:var(--accent)">+ ${fmt(ci.debt[c], c)}</span>`).join('');
    const stFx = ['USD', 'EUR'].filter(c => st.left[c] > 0).map(c => ` + ${fmt(st.left[c], c)}`).join('');
    const curFx = ['USD', 'EUR'].filter(c => st.current[c] > 0).map(c => ` + ${fmt(st.current[c], c)}`).join('');
    const pm = monthStatsAcc(a.id, st.close);
    body = `
    <div class="box" style="display:flex;flex-direction:column;gap:8px">
      <div class="row-between"><span class="muted">${ci.credit ? 'Overpaid' : 'Used'}</span><span style="font-size:18px;font-weight:800${ci.credit ? ';color:var(--good)' : ''}">${ci.credit ? fmt(ci.credit, 'TRY', { exact: true }) : fmt(ci.debt.TRY)}${fx}</span></div>
      <div class="bar" style="height:10px"><div style="width:${usedPct}%;background:${a.color}"></div></div>
      <div class="row-between" style="font-size:12px;color:var(--sub)"><span>Available ${ci.approx ? '≈ ' : ''}<b style="color:var(--ink)">${fmt(ci.avail, 'TRY', { exact: ci.credit > 0 })}</b></span><span>Limit ${fmt(a.limit || 0)}</span></div>
      ${ci.approx === 'norate' ? '<div class="muted" style="font-size:12px">Set USD/EUR rates in More → Exchange rates to include foreign debt in Available.</div>' : ''}
    </div>
    <div class="grid2">
      <div class="box" style="background:${st.paid ? 'var(--card)' : a.color};color:${st.paid ? 'var(--ink)' : '#fff'};display:flex;flex-direction:column;gap:3px">
        <span style="font-size:11px;font-weight:700;opacity:.8">STATEMENT ${dShort(st.close).toUpperCase()} · DUE ${dShort(st.due).toUpperCase()}</span>
        <span style="font-size:19px;font-weight:800">${st.paid ? 'Paid ✓' : fmt(st.left.TRY)}</span>
        <span style="font-size:12px;font-weight:700;opacity:.85">${st.paid ? 'Nothing left to pay' : (stFx ? stFx.slice(3) + ' · ' : '') + (st.overdue ? 'overdue' : 'left to pay')}</span>
      </div>
      <div class="box" style="display:flex;flex-direction:column;gap:3px">
        <span style="font-size:11px;font-weight:700;color:var(--sub)">NEXT STATEMENT · ${dShort(st.next).toUpperCase()}</span>
        <span style="font-size:19px;font-weight:800">${fmt(st.current.TRY)}</span>
        <span style="font-size:12px;color:var(--sub);font-weight:600">${curFx ? curFx.slice(3) + ' · ' : ''}so far · due ${dShort(st.nextDue)}</span>
      </div>
    </div>
    ${catStack(pm)}
    ${st.instLeft.length ? `<span class="lbl">Instalments (taksit)</span><div class="list">${st.instLeft.map(x => `<div class="li">${badge(cat(x.t.cat).icon, cat(x.t.cat).color)}<div class="main"><div class="t">${esc(x.t.note || cat(x.t.cat).name)} · ${x.done}/${x.n}</div><div class="s">${x.n - x.done} left · ${fmt(x.t.amount / x.n, x.t.cur || 'TRY')} per statement</div></div><span class="amt">${fmt(x.t.amount, x.t.cur || 'TRY')}</span></div>`).join('')}</div>` : ''}
    <div class="grid2"><button class="btn" data-a="payStmt" data-id="${a.id}">Mark statement paid</button><button class="btn ghost" data-a="checkStmt" data-id="${a.id}">Check statement</button></div>
    <button class="btn ghost" data-a="setBal" data-id="${a.id}">Set current balance</button>`;
  } else {
    const b = balances(a.id), c0 = a.type === 'fx' ? a.cur : 'TRY';
    const m = ym(new Date()); let inn = 0, out = 0;
    for (const t of S.tx) { if (t.date.slice(0, 7) !== m) continue; if (t.kind === 'transfer') { if (t.to === id) inn += (t.amountTo != null ? t.amountTo : t.amount); if (t.from === id) out += t.amount; } else if (t.acc === id) { if (['income', 'investout', 'payin', 'loanin'].includes(t.kind)) inn += t.amount; else if (['expense', 'invest'].includes(t.kind)) out += t.amount; } }
    body = `<div class="box" style="display:flex;flex-direction:column;gap:6px"><span class="muted">Balance</span><span style="font-size:28px;font-weight:800">${fmt(b[c0] || 0, c0)}</span><div class="row-between" style="font-size:13px"><span style="color:#1E7B36;font-weight:700">In this month ${fmt(inn, c0)}</span><span style="color:var(--sub);font-weight:700">Out ${fmt(out, c0)}</span></div></div>
    <button class="btn ghost" data-a="setBal" data-id="${a.id}">Set current balance</button>`;
  }
  const up = upcoming(45, id).filter(u => u.type === 'sched');
  return `<div class="page">${backHead(a.name, `<button data-a="editAcc" data-id="${a.id}" style="font-weight:700;color:var(--accent);min-height:44px">Edit</button>`)}
  ${cardFace(a, '100%', 'auto', 'aspect-ratio:1.586;border-radius:18px')}
  ${body}
  ${up.length ? `<span class="lbl">Upcoming from this account</span><div class="list">${up.map(upRow).join('')}</div>` : ''}
  ${(() => { const am = U.accMonth || ym(new Date()), st2 = monthStats(am, 'TRY', id); return `<div class="row-between"><span class="lbl">Spending by category</span><div style="display:flex;align-items:center;gap:2px"><button data-a="accMPrev" style="min-height:32px;padding:0 8px;color:var(--accent);font-size:18px">‹</button><button data-a="accMNow" style="font-weight:800;font-size:13px;min-width:92px">${MONTHS_L[+am.slice(5) - 1].slice(0, 3)} ${am.slice(0, 4)}</button><button data-a="accMNext" style="min-height:32px;padding:0 8px;color:var(--accent);font-size:18px">›</button></div></div>${donutHtml(st2.byCat, 'TRY', am, id)}`; })()}
  <div class="row-between"><span class="lbl">Latest on this account</span><a href="#" data-a="allTx" data-acc="${id}">See all</a></div>
  <div class="list">${tx.slice(0, 8).map(t => txRow(t, { noThumb: true })).join('') || '<div class="empty">No transactions</div>'}</div>
  <button class="btn" data-a="add" data-acc="${id}">${ico('plus', 18)} Add expense</button>
  </div>`;
}
function monthStatsAcc(id, close) {
  const start = new Date(close.getTime()); const by = {};
  for (const t of S.tx) if (t.kind === 'expense' && t.acc === id && (t.cur || 'TRY') === 'TRY' && parseD(t.date) > start) by[t.cat] = (by[t.cat] || 0) + t.amount;
  return by;
}
function catStack(by) {
  const ent = Object.entries(by).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]); const tot = ent.reduce((s, e) => s + e[1], 0);
  if (!tot) return '';
  const top = ent.slice(0, 4), rest = ent.slice(4).reduce((s, e) => s + e[1], 0);
  const parts = top.map(([k, v]) => ({ c: cat(k), v })).concat(rest ? [{ c: { name: 'Other', color: '#ADB5BD' }, v: rest }] : []);
  return `<div class="box" style="display:flex;flex-direction:column;gap:10px"><span class="lbl">This period by category</span><div class="stack">${parts.map(p => `<div style="flex:0 0 ${p.v / tot * 100}%;background:${p.c.color}"></div>`).join('')}</div><div class="legend">${parts.map(p => `<span><i style="background:${p.c.color}"></i>${esc(p.c.name)} ${Math.round(p.v / tot * 100)}%</span>`).join('')}</div></div>`;
}

function vMonth() {
  const m = U.month, cur = U.mcur, mc = U.mcard || '', st = monthStats(m, cur, mc);
  if (mc) { setBodyGlow(acc(mc).tint); document.body.dataset.v = 'sub'; } /* card colour like Quick add */
  const left = st.earned - st.spent - st.invested;
  const base = Math.max(st.earned, st.spent + st.invested, 1);
  const accRows = S.accounts.filter(a => (st.byAcc[a.id] || 0) > 0).sort((x, y) => (st.byAcc[y.id] || 0) - (st.byAcc[x.id] || 0));
  const totAcc = accRows.reduce((s, a) => s + st.byAcc[a.id], 0) || 1;
  const catsAll = S.cats.filter(c => c.type === 'exp' && ((st.byCat[c.id] || 0) > 0 || (cur === 'TRY' && c.limit && !mc))).sort((a, b) => (st.byCat[b.id] || 0) - (st.byCat[a.id] || 0));
  const limRows = catsAll.map(c => {
    const v = st.byCat[c.id] || 0, lim = cur === 'TRY' && !mc ? c.limit : 0, pct = lim ? Math.round(v / lim * 100) : 0;
    const over = lim && pct > 100, warn = lim && pct >= 80 && !over;
    const pill = lim ? `<span class="pill" style="${over ? 'background:#D9363E;color:#fff' : warn ? 'background:#F5A524;color:#15161C' : 'background:var(--chipbg);color:var(--sub)'}">${over ? 'Over ' : ''}${pct}%</span>` : '';
    return `<button class="li" data-a="allTx" data-cat="${c.id}" data-month="${m}" data-acc="${mc}">${badge(c.icon, c.color, 36)}<div class="main" style="display:flex;flex-direction:column;gap:6px"><div class="row-between" style="font-size:14px"><span style="font-weight:700">${esc(c.name)}</span><span><b>${fmt(v, cur)}</b>${lim ? ` <span style="color:var(--sub)">/ ${nf0.format(lim)}</span>` : ''}</span></div>${lim ? `<div style="display:flex;align-items:center;gap:8px"><div class="bar" style="flex:1;height:7px"><div style="width:${Math.min(100, pct)}%;background:${c.color}"></div></div>${pill}</div>` : ''}</div></button>`;
  }).join('');
  return `<div class="page">
  <div class="top"><div><div class="kicker" style="display:flex;align-items:center;gap:4px"><button data-a="mPrev" aria-label="Previous month" style="min-height:32px;padding:0 6px;color:var(--accent)">${ico('back', 16)}</button>${ymLabel(m)}<button data-a="mNext" aria-label="Next month" style="min-height:32px;padding:0 6px;color:var(--accent)">${ico('chev', 16)}</button></div><h1>This month</h1></div>
  <div class="seg" style="flex:0 0 auto">${['TRY', 'USD', 'EUR'].map(c => `<button class="${cur === c ? 'on' : ''}" data-a="mcur" data-c="${c}">${c === 'TRY' ? 'TL' : c}</button>`).join('')}</div></div>
  ${mc ? `<div class="hero" style="gap:4px;background:${acc(mc).color}"><div class="k">Spent with ${esc(acc(mc).name)}</div><div style="font-size:26px;font-weight:800">${fmt(st.spent, cur)}</div><div class="k">${monthTx(m).filter(t => t.kind === 'expense' && t.acc === mc && (t.cur || 'TRY') === cur).length} expenses this month</div></div>` : `  <div class="hero" style="gap:12px">
    <div class="grid3"><div><div class="k">Earned</div><div style="font-size:18px;font-weight:800">${fmt(st.earned, cur)}</div></div><div><div class="k">Spent</div><div style="font-size:18px;font-weight:800">${fmt(st.spent, cur)}</div></div><div><div class="k">Left</div><div style="font-size:18px;font-weight:800">${fmt(left, cur)}</div></div></div>
    <div class="stack" style="height:10px;background:var(--accent2)"><div style="flex:0 0 ${st.spent / base * 100}%;background:#fff"></div><div style="flex:0 0 ${st.invested / base * 100}%;background:#FFC857"></div></div>
    <div class="legend" style="color:#DCD4FF;font-weight:600;font-size:11px"><span><i style="background:#fff"></i>Spent</span><span><i style="background:#FFC857"></i>Invested ${fmt(st.invested, cur)}</span><span><i style="background:var(--accent2);box-shadow:inset 0 0 0 1px #B9AAFF"></i>Left</span></div>
  </div>`}
  ${cardPicker(mc, 'mcard')}
  ${accRows.length && !mc ? `<span class="lbl">Spending by card</span><div class="scroller" style="gap:12px">${accRows.map(a => `<button data-a="openAcc" data-id="${a.id}" style="flex:0 0 128px;display:flex;flex-direction:column;gap:6px;text-align:left">${cardFace(a, '128px', '80px', 'border-radius:10px')}<span style="font-size:15px;font-weight:800">${fmt(st.byAcc[a.id], cur)}</span><span style="font-size:11px;color:var(--sub);margin-top:-4px">${esc(a.name)} · ${Math.round(st.byAcc[a.id] / totAcc * 100)}%</span><span class="bar" style="height:5px;display:block"><span style="display:block;height:5px;border-radius:99px;width:${st.byAcc[a.id] / totAcc * 100}%;background:var(--accent)"></span></span></button>`).join('')}</div>` : ''}
  <div class="row-between"><span class="lbl">Categories${cur === 'TRY' && !mc ? ' & limits' : ''}</span><span class="muted" style="font-size:12px">${cur === 'TRY' && !mc ? 'alerts at 80% · 100%' : ''}</span></div>
  <div class="list">${limRows || '<div class="empty">No spending this month</div>'}</div>
  <div class="grid2"><button class="btn" data-a="openReport" data-m="${m}">${ico('mail', 18)} Monthly report</button><button class="btn ghost" data-a="shareReport" data-m="${m}">Share summary</button></div>
  <button class="muted" data-a="reportEmail" style="font-size:12px;text-align:center;min-height:28px">${MONTHS_L[+m.slice(5) - 1]} report goes to ${esc(S.settings.reportEmail || 'furknyucl23@gmail.com')} · change</button>
  ${trendsHtml(cur, mc, m)}
  </div>`;
}

/* ---------- full monthly report (printable / PDF) ---------- */
function vReport(m) {
  const [y, mo] = m.split('-').map(Number), name = MONTHS_L[mo - 1] + ' ' + y;
  const st = monthStats(m), rt = reportText(m), last = new Date(y, mo, 0).getDate();
  const prevM = [1, 2, 3].map(i => ym(new Date(y, mo - 1 - i, 1))), prev = prevM.map(x => monthStats(x));
  const avgSpent = prev.reduce((s2, p) => s2 + p.spent, 0) / 3, vsAvg = avgSpent ? Math.round((st.spent / avgSpent - 1) * 100) : 0;
  const net = st.earned - st.spent;
  const kpi = (l, v, sub, col) => `<div class="rk"><div class="rl">${l}</div><div class="rv" style="${col ? 'color:' + col : ''}">${v}</div>${sub ? `<div class="rs">${sub}</div>` : ''}</div>`;
  /* categories */
  const cats = Object.entries(st.byCat).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]), tot = cats.reduce((a, e) => a + e[1], 0) || 1;
  let a0 = -Math.PI / 2, arcs = '';
  for (const [k, v] of cats) { const a1 = a0 + v / tot * Math.PI * 2, L = a1 - a0 > Math.PI ? 1 : 0, P = (r, a) => (60 + r * Math.cos(a)).toFixed(2) + ' ' + (60 + r * Math.sin(a)).toFixed(2); arcs += cats.length === 1 ? `<circle cx="60" cy="60" r="41" fill="none" stroke="${cat(k).color}" stroke-width="22"/>` : `<path d="M${P(52, a0)} A52 52 0 ${L} 1 ${P(52, a1)} L${P(30, a1)} A30 30 0 ${L} 0 ${P(30, a0)} Z" fill="${cat(k).color}" stroke="#fff" stroke-width="1"/>`; a0 = a1; }
  const catRows = cats.map(([k, v]) => { const c = cat(k), av = prev.reduce((s2, p) => s2 + (p.byCat[k] || 0), 0) / 3, d = av ? Math.round((v / av - 1) * 100) : null, lim = c.limit;
    const flag = lim && v > lim ? `<span class="rflag bad">over limit</span>` : lim ? `<span class="rflag">${Math.round(v / lim * 100)}% of limit</span>` : '';
    return `<tr><td><i class="rdot" style="background:${c.color}"></i>${esc(c.name)}</td><td class="r">${fmt(v)}</td><td class="r">${Math.round(v / tot * 100)}%</td><td class="r ${['loan', 'baby', 'health'].includes(k) ? 'fixed' : d == null ? '' : d > 15 ? 'up' : d < -15 ? 'down' : ''}">${d == null ? '–' : (d > 0 ? '+' : '') + d + '%'}</td><td class="r">${flag}</td></tr>`; }).join('');
  /* cards */
  const byAcc = {}; for (const t of monthTx(m)) if (t.kind === 'expense' && (t.cur || 'TRY') === 'TRY') byAcc[t.acc] = (byAcc[t.acc] || 0) + t.amount;
  const accE = Object.entries(byAcc).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]), accMax = accE.length ? accE[0][1] : 1;
  const accRows = accE.map(([id, v]) => `<div class="rbar"><span class="rbl">${esc(acc(id).name)}</span><span class="rbt"><i style="width:${v / accMax * 100}%;background:${acc(id).color}"></i></span><span class="rbv">${fmt(v)}</span></div>`).join('');
  /* 6-month trend */
  const six = [5, 4, 3, 2, 1, 0].map(i => ym(new Date(y, mo - 1 - i, 1))).map(x => ({ m: x, st: monthStats(x) }));
  const smax = Math.max(1, ...six.map(x => Math.max(x.st.spent, x.st.earned)));
  const short = v => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : Math.round(v) + '';
  let trend = ''; six.forEach((x, i) => { const bx = 18 + i * 58, hS = x.st.spent / smax * 120, hE = x.st.earned / smax * 120;
    trend += `<rect x="${bx}" y="${140 - hE}" width="20" height="${hE}" rx="3" fill="#2F9E44" opacity=".85"/><rect x="${bx + 22}" y="${140 - hS}" width="20" height="${hS}" rx="3" fill="${x.m === m ? '#5B3DF5' : '#A99BF7'}"/>
    <text x="${bx + 21}" y="${136 - Math.max(hS, hE)}" text-anchor="middle" font-size="8" fill="#555">${short(x.st.spent)}</text><text x="${bx + 21}" y="154" text-anchor="middle" font-size="9" font-weight="${x.m === m ? 800 : 500}" fill="#333">${MONTHS[+x.m.slice(5) - 1].slice(0, 3)}</text>`; });
  /* daily */
  const daily = Array(last).fill(0); for (const t of monthTx(m)) if (t.kind === 'expense' && (t.cur || 'TRY') === 'TRY' && t.cat !== 'loan') daily[+t.date.slice(8, 10) - 1] += Math.max(0, t.amount);
  const dmax = Math.max(1, ...daily), dw = 340 / last;
  const dbars = daily.map((v, i) => `<rect x="${i * dw + 1}" y="${80 - v / dmax * 72}" width="${dw - 2}" height="${v / dmax * 72}" rx="1.5" fill="#5B3DF5" opacity="${v === dmax ? 1 : .55}"/>`).join('') + [1, 8, 15, 22, last].map(d => `<text x="${(d - .5) * dw}" y="92" text-anchor="middle" font-size="8" fill="#666">${d}</text>`).join('');
  const topDay = daily.indexOf(dmax) + 1;
  /* top expenses */
  const big = monthTx(m).filter(t => t.kind === 'expense').sort((a, b) => b.amount - a.amount).slice(0, 10);
  const bigRows = big.map(t => `<tr><td>${t.date.slice(8, 10)}.${t.date.slice(5, 7)}</td><td>${esc(t.note || cat(t.cat).name)}</td><td><i class="rdot" style="background:${cat(t.cat).color}"></i>${esc(cat(t.cat).name)}</td><td>${esc(acc(t.acc).name)}</td><td class="r">${fmt(t.amount, t.cur || 'TRY')}</td></tr>`).join('');
  /* next month dues */
  const nm = ym(new Date(y, mo, 1)), dues = upcoming(70).filter(u => ym(u.date) === nm);
  const dueRows = dues.map(u => { const nmz = u.type === 'stmt' ? u.a.name + ' statement' : schedLabel(u.o.s, u.o.idx), amt = u.type === 'stmt' ? fmt(u.st.left.TRY) + (u.est ? ' (so far)' : '') : fmt(u.amount, u.cur); return `<tr><td>${String(u.date.getDate()).padStart(2, '0')}.${String(u.date.getMonth() + 1).padStart(2, '0')}</td><td>${esc(nmz)}</td><td class="r">${amt}</td></tr>`; }).join('');
  const dueTot = dues.reduce((s2, u) => s2 + (u.type === 'stmt' ? (u.st.left.TRY || 0) : (u.cur || 'TRY') === 'TRY' ? u.amount : 0), 0);
  /* insights */
  const ins = [];
  for (const t of rt.too.slice(0, 4)) ins.push(`<li class="bad">${esc(t.txt)}</li>`);
  for (const g of rt.good.slice(0, 3)) ins.push(`<li class="good">${esc(g)}</li>`);
  const pick = rt.too.slice(0, 2), save = pick.reduce((s2, t) => s2 + t.save, 0);
  const advice = pick.length ? `Focus on <b>${pick.map(t => esc(t.c.name)).join(' and ')}</b>: getting back to your normal level saves about <b>${fmt(save)}</b> a month.` : 'Nothing out of the ordinary this month. Keep it up.';
  const genAt = new Date().toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  return `<div class="page reppage">
  <div class="noprint" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><button data-a="back" style="display:flex;align-items:center;gap:2px;font-weight:700;color:var(--accent);min-height:44px">${ico('back', 20)}Back</button><div style="display:flex;gap:8px"><button class="chip" data-a="repPrev">‹</button><button class="chip" data-a="repNext">›</button></div></div>
  <div class="noprint grid2"><button class="btn" data-a="printReport">Save / share PDF</button><button class="btn ghost" data-a="mailReport" data-m="${m}">Email summary</button></div>
  <div class="noprint muted" style="font-size:12px;text-align:center">"Save / share PDF" opens the print screen: tap the Share icon there to save the PDF or send it by Mail / Gmail.</div>
  <div class="rep">
    <div class="rhead"><div><div class="rtitle">Monthly spending report</div><div class="rsub">${name} · 1–${last} ${MONTHS_L[mo - 1]} ${y}</div></div><div class="rlogo"><img src="assets/icons/bird-192.png" alt=""><span>Budgie</span></div></div>
    <div class="rkpis">${kpi('Earned', fmt(st.earned), '', '#2F9E44')}${kpi('Spent', fmt(st.spent), avgSpent ? (vsAvg > 0 ? '+' : '') + vsAvg + '% vs 3-month avg' : '', '#5B3DF5')}${kpi(net >= 0 ? 'Left' : 'Overspent', fmt(Math.abs(net)), net >= 0 ? Math.round(net / (st.earned || 1) * 100) + '% of income kept' : 'spent more than earned', net >= 0 ? '#1C7ED6' : '#E03131')}${kpi('Invested', fmt(st.invested), rt.fx.length ? 'also spent ' + rt.fx.map(([c, v]) => fmt(v, c)).join(' + ') : '')}</div>
    <div class="rsec">Summary</div>
    <div class="rbox"><ul class="rins">${ins.join('') || '<li>All categories close to normal.</li>'}</ul><div class="radv">${advice}</div></div>
    <div class="rsec">Spending by category</div>
    <div class="rrow"><svg viewBox="0 0 120 120" width="130" height="130" class="rdonut">${arcs}<text x="60" y="57" text-anchor="middle" font-size="8" fill="#666">Spent</text><text x="60" y="70" text-anchor="middle" font-size="11" font-weight="800" fill="#15161C">₺${short(tot)}</text></svg>
    <table class="rtab"><thead><tr><th>Category</th><th class="r">Amount</th><th class="r">Share</th><th class="r">vs avg</th><th class="r">Limit</th></tr></thead><tbody>${catRows}</tbody></table></div>
    <div class="rsec">Spending by card</div><div class="rbox">${accRows || '—'}</div>
    <div class="rsec pb">Last 6 months</div>
    <div class="rbox"><svg viewBox="0 0 360 160" width="100%" style="max-height:150px;display:block;margin:0 auto">${trend}</svg><div class="rleg"><span><i style="background:#2F9E44"></i>Earned</span><span><i style="background:#A99BF7"></i>Spent</span></div></div>
    <div class="rsec">Daily spending</div>
    <div class="rbox"><svg viewBox="0 0 340 96" width="100%" preserveAspectRatio="none" style="height:110px;display:block">${dbars}</svg><div class="rs">Busiest day: ${topDay} ${MONTHS_L[mo - 1]} · ${fmt(dmax)} · daily average ${fmt(daily.reduce((a, b) => a + b, 0) / last)} (loan payments left out)</div></div>
    <div class="rsec">Top 10 expenses</div>
    <table class="rtab full"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Card</th><th class="r">Amount</th></tr></thead><tbody>${bigRows}</tbody></table>
    <div class="rsec">Due in ${MONTHS_L[(mo) % 12]}</div>
    <table class="rtab full"><thead><tr><th>Date</th><th>Payment</th><th class="r">Amount</th></tr></thead><tbody>${dueRows || '<tr><td colspan="3">Nothing scheduled</td></tr>'}</tbody>${dueRows ? `<tfoot><tr><td></td><td><b>Total</b></td><td class="r"><b>${fmt(dueTot)}</b></td></tr></tfoot>` : ''}</table>
    <div class="rfoot">Generated by Budgie on ${genAt} · amounts in ₺ unless shown · USD/EUR are never converted · baby, health and loans are not judged</div>
  </div></div>`;
}

/* ---------- simple monthly report (no AI: compares with your own averages & limits) ---------- */
function reportText(m) {
  const [y, mo] = m.split('-').map(Number), name = MONTHS_L[mo - 1] + ' ' + y;
  const st = monthStats(m), prev = [1, 2, 3].map(i => monthStats(ym(new Date(y, mo - 1 - i, 1))));
  const fx = ['USD', 'EUR'].map(c => [c, monthStats(m, c).spent]).filter(x => x[1] > 0);
  const too = [], good = [];
  for (const c of S.cats.filter(c => c.type === 'exp' && !['loan', 'baby', 'health'].includes(c.id))) { /* fixed or necessary costs are not judged */
    const v = st.byCat[c.id] || 0, avg = prev.reduce((s, p) => s + (p.byCat[c.id] || 0), 0) / 3;
    const pct = avg ? Math.round((v / avg - 1) * 100) : 0;
    if (c.limit && v > c.limit) too.push({ c, v, save: v - c.limit, txt: `${c.name} ${fmt(v)}, over your ${fmt(c.limit)} limit` });
    else if (avg >= 500 && v >= 1000 && pct >= 25) too.push({ c, v, save: v - avg, txt: `${c.name} ${fmt(v)}, +${pct}% vs your 3-month average` });
    else if (avg >= 500 && pct <= -25) good.push(`${c.name} ${fmt(v)}, ${pct}% vs average`);
  }
  too.sort((a, b) => b.save - a.save);
  const big = monthTx(m).filter(t => t.kind === 'expense' && (t.cur || 'TRY') === 'TRY' && t.cat !== 'loan').sort((a, b) => b.amount - a.amount).slice(0, 3);
  const L = [];
  L.push('Budgie · ' + name, '');
  const net = st.earned - st.spent;
  L.push(`Earned ${fmt(st.earned)} · Spent ${fmt(st.spent)}`);
  L.push(`${net >= 0 ? 'Left after spending' : 'Spent more than earned'}: ${net >= 0 ? '' : '−'}${fmt(Math.abs(net))}${st.invested ? ' (you also invested ' + fmt(st.invested) + ')' : ''}`);
  if (fx.length) L.push('Also spent: ' + fx.map(([c, v]) => fmt(v, c)).join(' · '));
  L.push('');
  if (too.length) { L.push('Too much:'); for (const t of too.slice(0, 4)) L.push('• ' + t.txt); L.push(''); }
  if (good.length) { L.push('Good:'); for (const g of good.slice(0, 3)) L.push('• ' + g); L.push(''); }
  if (too.length) {
    const pick = too.slice(0, 2), save = pick.reduce((s, t) => s + t.save, 0);
    L.push(`Try to decrease: ${pick.map(t => t.c.name).join(' and ')}. Getting back to normal saves about ${fmt(save)}/month.`, '');
  } else L.push('Nothing out of the ordinary this month. 👍', '');
  if (big.length) L.push('Biggest spends: ' + big.map(t => (t.note || cat(t.cat).name) + ' ' + fmt(t.amount)).join(' · '));
  return { subject: 'Budgie report · ' + name, body: L.join('\n'), too, good, big, fx };
}

/* ---------- card picker (mini cards) & donut ---------- */
function cardPicker(sel, key) {
  const all = `<button class="accbtn ${!sel ? 'on' : ''}" data-a="pickFilterCard" data-key="${key}" data-id=""><span class="th" style="background:linear-gradient(125deg,#EE5C8E,#A24CC8 45%,#4F72E3);font-size:13px">All</span><span class="n">All cards</span></button>`;
  return `<div class="scroller" style="gap:8px;padding:4px 2px 2px">${all}${activeAccs().map(x => `<button class="accbtn ${x.id === sel ? 'on' : ''}" data-a="pickFilterCard" data-key="${key}" data-id="${x.id}"><span class="th ccard" style="background-color:${x.color};${(x.imgData || x.img) ? `background-image:url('${x.imgData || x.img}')` : ''}">${(x.imgData || x.img) ? '' : esc(x.type === 'fx' ? x.cur : x.type === 'cash' ? 'Cash' : x.name.slice(0, 6))}</span><span class="n">${esc(x.name)}</span></button>`).join('')}</div>`;
}
function donutHtml(byCat, cur, m, acc) {
  const ent = Object.entries(byCat).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]), tot = ent.reduce((s, e) => s + e[1], 0);
  if (!tot) return '<div class="empty">No spending this month</div>';
  const R = 70, r = 46, C = 90; let a0 = -Math.PI / 2, arcs = '';
  for (const [k, v] of ent) {
    const a1 = a0 + v / tot * Math.PI * 2, large = a1 - a0 > Math.PI ? 1 : 0, c = cat(k);
    const P = (rad, a) => (C + rad * Math.cos(a)).toFixed(2) + ' ' + (C + rad * Math.sin(a)).toFixed(2);
    arcs += ent.length === 1 ? `<circle cx="${C}" cy="${C}" r="${(R + r) / 2}" fill="none" stroke="${c.color}" stroke-width="${R - r}"/>` : `<path d="M${P(R, a0)} A${R} ${R} 0 ${large} 1 ${P(R, a1)} L${P(r, a1)} A${r} ${r} 0 ${large} 0 ${P(r, a0)} Z" fill="${c.color}" stroke="var(--card)" stroke-width="1.5"/>`;
    a0 = a1;
  }
  const short = v => v >= 1e3 ? Math.round(v / 1e3) + 'k' : Math.round(v) + '';
  const rows = ent.map(([k, v]) => { const c = cat(k); return `<button class="li" data-a="allTx" data-cat="${k}" data-month="${m}" data-acc="${acc}" style="padding:9px 14px">${badge(c.icon, c.color, 30)}<div class="main"><div class="t" style="font-size:14px">${esc(c.name)}</div></div><span class="muted" style="font-size:12px;margin-right:8px">${Math.round(v / tot * 100)}%</span><span class="amt" style="font-size:14px">${fmt(v, cur)}</span></button>`; }).join('');
  return `<div class="box" style="display:flex;justify-content:center;padding:14px"><svg viewBox="0 0 180 180" width="190" height="190">${arcs}<text x="90" y="86" text-anchor="middle" font-size="11" font-weight="600" fill="var(--sub)">Spent</text><text x="90" y="104" text-anchor="middle" font-size="17" font-weight="800" fill="var(--ink)">${(SYM[cur] || '') + ' ' + short(tot)}</text></svg></div><div class="list">${rows}</div>`;
}

/* ---------- Trends: last 12 months ---------- */
function trendsHtml(cur, acc = '', curM = ym(new Date())) {
  const first = S.tx.filter(t => t.kind === 'expense' && (!acc || t.acc === acc)).reduce((a, t) => t.date < a ? t.date : a, '9999');
  if (first === '9999') return '';
  const now = new Date(), months = [];
  for (let i = 11; i >= 0; i--) { const m = ym(addMonths(now, -i)); if (m >= first.slice(0, 7)) months.push(m); }
  const data = months.map(m => ({ m, st: monthStats(m, cur, acc) }));
  const tot = {}; for (const d of data) for (const [k, v] of Object.entries(d.st.byCat)) tot[k] = (tot[k] || 0) + v;
  const top = Object.entries(tot).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => e[0]);
  const sel = U.trendCat && tot[U.trendCat] ? U.trendCat : '';
  const series = data.map(d => {
    if (sel) return { m: d.m, parts: [{ c: cat(sel), v: Math.max(0, d.st.byCat[sel] || 0) }], total: Math.max(0, d.st.byCat[sel] || 0) };
    const parts = top.map(k => ({ c: cat(k), v: Math.max(0, d.st.byCat[k] || 0) }));
    const other = Math.max(0, d.st.spent - parts.reduce((s, p) => s + p.v, 0));
    parts.push({ c: { name: 'Other', color: '#ADB5BD' }, v: other });
    return { m: d.m, parts, total: Math.max(0, d.st.spent) };
  });
  const max = Math.max(1, ...series.map(x => x.total));
  const done = series.filter(x => x.m < ym(now)), avg = done.length ? done.reduce((s, x) => s + x.total, 0) / done.length : 0;
  const W = 340, H = 170, n = series.length, gap = 6, bw = Math.min(28, (W - gap * (n + 1)) / n), x0 = (W - (n * bw + (n - 1) * gap)) / 2;
  const short = v => v >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : Math.round(v) + '';
  let bars = '';
  series.forEach((x, i) => {
    let y = H; const bx = x0 + i * (bw + gap);
    for (const p of x.parts) { if (p.v <= 0) continue; const h = p.v / max * (H - 18); y -= h; bars += `<rect x="${bx}" y="${y}" width="${bw}" height="${h}" fill="${p.c.color}"/>`; }
    const isCur = x.m === U.month;
    bars += `<rect x="${bx - 2}" y="0" width="${bw + 4}" height="${H + 18}" fill="transparent" data-a="trendMonth" data-m="${x.m}" style="cursor:pointer"/>`;
    if (x.total) bars += `<text x="${bx + bw / 2}" y="${y - 4}" text-anchor="middle" font-size="9" font-weight="700" fill="var(--sub)">${short(x.total)}</text>`;
    bars += `<text x="${bx + bw / 2}" y="${H + 13}" text-anchor="middle" font-size="9.5" font-weight="${isCur ? 800 : 600}" fill="${isCur ? 'var(--accent)' : 'var(--sub)'}">${MONTHS[+x.m.slice(5) - 1].slice(0, 3)}</text>`;
  });
  const ay = H - avg / max * (H - 18);
  const avgLine = avg ? `<line x1="0" x2="${W}" y1="${ay}" y2="${ay}" stroke="var(--ink)" stroke-opacity=".45" stroke-dasharray="4 4"/><text x="${W}" y="${ay - 4}" text-anchor="end" font-size="9.5" font-weight="700" fill="var(--sub)">avg ${short(avg)}</text>` : '';
  const chips = `<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px"><button class="chip ${sel ? '' : 'on'}" data-a="trendCat" data-c="" style="min-height:30px;font-size:12px">All</button>${top.map(k => { const c = cat(k); return `<button class="chip ${sel === k ? 'on' : ''}" data-a="trendCat" data-c="${k}" style="min-height:30px;font-size:12px;white-space:nowrap"><i style="width:9px;height:9px;border-radius:3px;background:${c.color};display:inline-block"></i>${esc(c.name)}</button>`; }).join('')}</div>`;
  /* top places this year */
  const pm = U.placesMode === 'year' ? 'year' : 'month', pfx = pm === 'year' ? curM.slice(0, 4) : curM, by = {};
  for (const t of S.tx) {
    if (t.kind !== 'expense' || (t.cur || 'TRY') !== cur || !t.date.startsWith(pfx)) continue;
    if (acc && t.acc !== acc) continue;
    if (sel && t.cat !== sel) continue;
    const key = (t.note || cat(t.cat).name).split(/[-·(]/)[0].trim().toLocaleLowerCase('tr');
    if (!by[key]) by[key] = { name: (t.note || cat(t.cat).name).split(/[-·(]/)[0].trim(), v: 0, n: 0, c: cat(t.cat) };
    by[key].v += t.amount; by[key].n++;
  }
  const places = Object.values(by).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 10), pmax = places[0] ? places[0].v : 1;
  const placeRows = places.map((p, i) => `<div class="li" style="flex-direction:column;align-items:stretch;gap:6px;padding:10px 14px"><div class="row-between"><span style="font-weight:700;font-size:14px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${i + 1}. ${esc(p.name)}</span><span class="amt" style="font-size:14px">${fmt(p.v, cur)}</span></div><div style="height:6px;border-radius:3px;background:var(--chipbg)"><div style="height:6px;border-radius:3px;width:${p.v / pmax * 100}%;background:${p.c.color}"></div></div><span class="muted" style="font-size:11px">${p.n} time${p.n > 1 ? 's' : ''} · ${esc(p.c.name)}</span></div>`).join('');
  return `<div class="row-between" style="margin-top:6px"><span class="lbl">Trends · ${sel ? esc(cat(sel).name) : 'spending per month'}</span><span class="muted" style="font-size:12px">tap a bar to open it</span></div>
  <div class="box" style="display:flex;flex-direction:column;gap:10px">${chips}
  <svg viewBox="0 -14 ${W} ${H + 34}" width="100%" style="display:block;overflow:visible">${avgLine}${bars}</svg>
  <div class="muted" style="font-size:12px">${avg ? 'Average ' + fmt(avg, cur) + ' per month (finished months)' : ''}${sel ? '' : ' · biggest: ' + (() => { const b = series.slice().sort((a, b) => b.total - a.total)[0]; return MONTHS_L[+b.m.slice(5) - 1] + ' ' + fmt(b.total, cur); })()}</div></div>
  <div class="row-between"><span class="lbl">Top places${sel ? ' · ' + esc(cat(sel).name) : ''}</span><div class="seg" style="flex:0 0 auto"><button class="${pm === 'month' ? 'on' : ''}" data-a="placesMode" data-v="month">${MONTHS_L[+curM.slice(5) - 1].slice(0, 3)}</button><button class="${pm === 'year' ? 'on' : ''}" data-a="placesMode" data-v="year">${curM.slice(0, 4)}</button></div></div>
  <div class="list">${placeRows || '<div class="empty">No spending here</div>'}</div>`;
}

function vBaby() {
  const B = S.baby; setBodyGlow('#F7C6DA');
  const sumC = list => { const o = { TRY: 0, USD: 0, EUR: 0 }; for (const i of list) o[i.cur || 'TRY'] += (+i.price || 0); return o; };
  const fmtC = o => { const p = []; if (o.TRY || (!o.USD && !o.EUR)) p.push(fmt(o.TRY)); if (o.EUR) p.push(fmt(o.EUR, 'EUR')); if (o.USD) p.push(fmt(o.USD, 'USD')); return p.join('<br>'); };
  const tot = sumC(B.items), bought = sumC(B.items.filter(i => i.state === 'bought')), gifted = sumC(B.items.filter(i => i.state === 'gift'));
  const toBuy = sumC(B.items.filter(i => i.state === 'todo'));
  const [dy, dm] = B.due.split('-').map(Number); const now = new Date(); const mleft = (dy - now.getFullYear()) * 12 + (dm - 1 - now.getMonth());
  const fx = B.fundFx || {}, fundC = { TRY: +B.fund || 0, USD: +fx.USD || 0, EUR: +fx.EUR || 0 };
  let needT = toBuy.TRY - fundC.TRY; const needFx = [];
  for (const c of ['EUR', 'USD']) { const rem = toBuy[c] - fundC[c]; if (!rem) continue; if (rate(c)) needT += toTRY(rem, c); else if (rem > 0) needFx.push(fmt(rem, c)); }
  const needTxt = needT <= 0 && !needFx.length ? 'Fund covers the list ✓' : `Still needed ${fmt(Math.max(0, Math.round(needT)))}${needFx.length ? ' + ' + needFx.join(' + ') : ''}${needT > 0 ? `<br>Save <b>${fmt(Math.ceil(needT / Math.max(1, mleft)))}</b>/mo until ${MONTHS[dm - 1]}` : ''}`;
  const itemRow = i => {
    const st = i.state;
    const box = st === 'bought' ? `<span class="check b" style="color:#fff">${ico('check', 15, 3)}</span>` : st === 'gift' ? `<span class="check g" style="color:#fff">${ico('gift', 15, 2.2)}</span>` : '<span class="check"></span>';
    const tag = st === 'bought' ? '<span class="pill" style="align-self:flex-start;background:#DDF2E2;color:#1E6B30">Bought</span>' : st === 'gift' ? `<span class="pill" style="align-self:flex-start;background:#FBE0EA;color:#8E1C47">Gift${i.from ? ' · ' + esc(i.from) : ''}</span>` : `<span style="font-size:11px;color:var(--sub);font-weight:600">${i.by ? 'Buy by ' + MONTHS[+i.by.split('-')[1] - 1] : 'No date'}</span>`;
    return `<button class="li" data-a="babyItem" data-id="${i.id}">${box}<div class="main" style="display:flex;flex-direction:column;gap:3px"><span class="t" style="${st === 'bought' ? 'color:var(--sub);text-decoration:line-through' : ''}">${esc(i.name)}</span>${tag}</div><span class="amt">${i.price ? fmt(i.price, i.cur || 'TRY') : ''}</span></button>`;
  };
  let groups = '';
  if (B.view === 'area') {
    groups = BABY_AREAS.map(([id, name, icon, color]) => { const it = B.items.filter(i => i.area === id); if (!it.length) return ''; return `<div class="list"><div style="display:flex;align-items:center;gap:10px;padding:12px 14px 6px">${badge(icon, color, 30)}<span style="font-size:15px;font-weight:800;flex:1">${name}</span><span class="muted" style="font-size:12px">${it.filter(i => i.state === 'todo').length} to buy</span></div>${it.map(itemRow).join('')}</div>`; }).join('');
  } else {
    const done = B.items.filter(i => i.state !== 'todo'), todo = B.items.filter(i => i.state === 'todo');
    const ms = [...new Set(todo.map(i => i.by || 'none'))].sort();
    groups = ms.map(m => { const it = todo.filter(i => (i.by || 'none') === m); const sum = sumC(it); return `<div class="list"><div style="display:flex;align-items:center;gap:10px;padding:12px 14px 6px">${uiBadge('cal', '#2B6CE5', 30)}<span style="font-size:15px;font-weight:800;flex:1">${m === 'none' ? 'No date' : ymLabel(m)}</span><span class="muted" style="font-size:12px;text-align:right">${fmtC(sum).replace(/<br>/g, ' + ')}</span></div>${it.map(itemRow).join('')}</div>`; }).join('')
      + (done.length ? `<div class="list"><div style="display:flex;align-items:center;gap:10px;padding:12px 14px 6px">${uiBadge('check', '#2F9E44', 30)}<span style="font-size:15px;font-weight:800;flex:1">Done</span><span class="muted" style="font-size:12px">${done.length} items</span></div>${done.map(itemRow).join('')}</div>` : '');
  }
  return `<div class="page">
  <div class="top" style="align-items:center"><div><div class="kicker">Due ${ymLabel(B.due)} · ${mleft > 0 ? mleft + ' months to go' : 'any day now'}</div><h1>Baby</h1></div><button class="btn sm" style="background:#D6336C" data-a="babyItem" data-id="">+ Item</button></div>
  <div class="grid2">
    <div class="box" style="background:#D6336C;color:#fff;display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;color:#FFE0EC;font-weight:600">Baby fund</span><span style="font-size:24px;font-weight:800;line-height:1.15">${fmtC(fundC).replace('<br>', '<br><span style="font-size:17px">') + (fundC.USD || fundC.EUR ? '</span>' : '')}</span><span style="font-size:11.5px;color:#FFE0EC;line-height:1.4">${needTxt}</span><button data-a="babyFund" style="align-self:flex-start;font-size:12px;font-weight:700;border-radius:9px;background:#fff;color:#D6336C;min-height:32px;padding:0 10px">+ Add to fund</button></div>
    <div class="box" style="display:flex;flex-direction:column;justify-content:center;gap:5px;font-size:12.5px;white-space:nowrap">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px"><span class="muted" style="font-size:11px;font-weight:600">List total</span><span style="font-weight:800;text-align:right">${fmtC(tot)}</span></div><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px"><span class="muted" style="font-size:11px;font-weight:600">Bought</span><span style="font-weight:800;text-align:right;color:#2F9E44">${fmtC(bought)}</span></div><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px"><span class="muted" style="font-size:11px;font-weight:600">Gifted</span><span style="font-weight:800;text-align:right;color:#D6336C">${fmtC(gifted)}</span></div><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px"><span class="muted" style="font-size:11px;font-weight:600">To buy</span><span style="font-weight:800;text-align:right">${fmtC(toBuy)}</span></div>
    </div>
  </div>
  <div class="seg"><button class="${B.view === 'area' ? 'on' : ''}" data-a="babyView" data-v="area">By area</button><button class="${B.view === 'month' ? 'on' : ''}" data-a="babyView" data-v="month">By month</button></div>
  ${groups || '<div class="list"><div class="empty">Add the things you need with “+ Item”.</div></div>'}
  <div class="row-between"><span class="lbl">After birth · monthly</span><span class="muted" style="font-size:12px">starts ${ymLabel(ym(addMonths(new Date(dy, dm - 1, 1), 1)))}</span></div>
  <div class="list">${B.after.map(x => `<button class="li" data-a="babyAfter" data-id="${x.id}">${badge(x.name.includes('Formula') ? 'bottle' : 'drop', x.on ? '#12A594' : '#ADB5BD', 32)}<div class="main"><div class="t">${esc(x.name)}</div><div class="s">${x.on ? 'Monthly reminder on' : 'Tap to set a monthly amount'}</div></div><span class="amt">${x.amount ? fmt(x.amount) + '<span style="font-size:11px;color:var(--sub);font-weight:600"> /mo</span>' : ''}</span></button>`).join('')}<button class="li" data-a="babyAfterAdd" style="color:var(--accent);font-weight:700">${ico('plus', 18)} Add a monthly baby cost</button></div>
  </div>`;
}

function vMore() {
  const arch = S.accounts.filter(a => a.archived);
  const loans = S.schedules.filter(s => s.loan);
  return `<div class="page">
  <div class="top"><div><div class="kicker">Settings & tools</div><h1>More</h1></div></div>
  <span class="lbl">Accounts</span>
  <div class="list">${activeAccs().map(a => `<button class="li" data-a="editAcc" data-id="${a.id}">${cardFace(a, '46px', '29px', 'border-radius:5px;flex-shrink:0')}<div class="main"><div class="t">${esc(a.name)}</div><div class="s">${a.type === 'credit' ? 'Credit · limit ' + fmt(a.limit || 0) + ' · statement ' + a.stmtDay + '. · due ' + a.dueDay + '.' : a.type === 'fx' ? a.cur + ' account' : a.type === 'cash' ? 'Cash' : 'Debit card'}</div></div>${ico('chev', 18)}</button>`).join('')}
  <button class="li" data-a="editAcc" data-id="" style="color:var(--accent);font-weight:700">${ico('plus', 18)} Add account</button></div>
  ${arch.length ? `<span class="lbl">Archived</span><div class="list">${arch.map(a => `<button class="li" data-a="editAcc" data-id="${a.id}">${cardFace(a, '46px', '29px', 'border-radius:5px;flex-shrink:0;filter:grayscale(.6)')}<div class="main"><div class="t">${esc(a.name)}</div><div class="s">Hidden · history kept · tap to restore</div></div>${ico('chev', 18)}</button>`).join('')}</div>` : ''}
  <span class="lbl">Money flow</span>
  <div class="list">
    <button class="li" data-a="scheds">${uiBadge('repeat', '#7048E8', 34)}<div class="main"><div class="t">Scheduled payments</div><div class="s">${S.schedules.length} bills, subscriptions & loans</div></div>${ico('chev', 18)}</button>
    ${loans.map(s => { const li = loanInfo(s); return `<button class="li" data-a="editSched" data-id="${s.id}">${uiBadge('bank', '#364FC7', 34)}<div class="main"><div class="t">${esc(s.name)} · ${li.done}/${s.count} paid</div><div class="s">${li.left ? li.left + ' left · ' + fmt(li.remaining) + ' remaining · ends ' + MONTHS[li.end.getMonth()] + ' ' + li.end.getFullYear() : 'Completed ✓'}</div></div>${ico('chev', 18)}</button>`; }).join('')}
    <button class="li" data-a="allTx">${uiBadge('search', '#495057', 34)}<div class="main"><div class="t">All transactions</div><div class="s">Search & filter · ${S.tx.length} items</div></div>${ico('chev', 18)}</button>
    <button class="li" data-a="cats">${uiBadge('tag', '#E0457B', 34)}<div class="main"><div class="t">Categories & limits</div><div class="s">Icons, colours, monthly limits</div></div>${ico('chev', 18)}</button>
    <button class="li" data-a="trips">${uiBadge('plane', '#1098AD', 34)}<div class="main"><div class="t">Trips</div><div class="s">${S.activeTrip ? 'Active: ' + esc((S.trips.find(t => t.id === S.activeTrip) || {}).name) : 'No active trip'}</div></div>${ico('chev', 18)}</button>
    <button class="li" data-a="rates">${uiBadge('coin', '#F59F00', 34)}<div class="main"><div class="t">Exchange rates</div><div class="s">${S.settings.rates.USD ? '1 $ = ' + fmt(S.settings.rates.USD) + ' · 1 € = ' + fmt(S.settings.rates.EUR) : 'Not set'} · only for “Available” on cards</div></div>${ico('chev', 18)}</button>
  </div>
  <span class="lbl">Safety</span>
  <div class="list">
    <div class="li" style="flex-wrap:wrap">${uiBadge('moon', '#3B3F8C', 34)}<div class="main"><div class="t">Theme</div><div class="s">${themePref() === 'auto' ? 'Follows your iPhone' : themePref() === 'dark' ? 'Always dark' : 'Always light'}</div></div><div class="seg" style="width:100%">${[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button class="${themePref() === k ? 'on' : ''}" data-a="setTheme" data-v="${k}">${l}</button>`).join('')}</div></div>
    <button class="li" data-a="faceid">${uiBadge('lock', '#15161C', 34)}<div class="main"><div class="t">Face ID lock</div><div class="s">${S.settings.lockId ? 'On · locks after 1 minute away' : 'Off'}</div></div>${ico('chev', 18)}</button>
    <button class="li" data-a="backup">${uiBadge('download', '#1C7ED6', 34)}<div class="main"><div class="t">Back up now</div><div class="s">${S.settings.lastBackup ? 'Last: ' + dShort(new Date(S.settings.lastBackup)) : 'Never'} · save the file to iCloud Drive</div></div>${ico('chev', 18)}</button>
    <button class="li" data-a="restore">${uiBadge('upload', '#495057', 34)}<div class="main"><div class="t">Restore from backup</div><div class="s">Replaces all data on this phone</div></div>${ico('chev', 18)}</button>
    <button class="li" data-a="notif">${uiBadge('bell', '#F76707', 34)}<div class="main"><div class="t">Notifications</div><div class="s">${S.settings.notif && S.settings.notif.on ? 'On · ' + S.settings.notif.days.map(d => d === 0 ? 'on the day' : d + ' day' + (d > 1 ? 's' : '') + ' before').join(', ') + ' · ' + pad(S.settings.notif.hour) + ':00' : 'Off · due dates on your lock screen'}</div></div>${ico('chev', 18)}</button>
  </div>
  <div class="muted" style="text-align:center;font-size:12px;padding:8px 0 4px">Budgie · v1.1 · no AI · your data stays on this phone</div>
  </div>`;
}

function vTxList() {
  const f = U.view;
  const q = (U.q || '').toLowerCase();
  let list = S.tx.slice().sort((a, b) => b.date.localeCompare(a.date));
  if (f.acc) list = list.filter(t => t.acc === f.acc || t.from === f.acc || t.to === f.acc);
  if (f.cat) list = list.filter(t => t.cat === f.cat);
  if (f.month) list = list.filter(t => t.date.slice(0, 7) === f.month);
  if (f.trip) list = list.filter(t => t.trip === f.trip);
  if (q) {
    const eng = Object.entries(window.TR_EN || {}).filter(([tr, en]) => tr.includes(q) || en[0].toLowerCase().includes(q)).flatMap(([tr, en]) => [tr, en[0].toLowerCase()]);
    const terms = [q].concat(eng);
    list = list.filter(t => { const s = ((t.note || '') + ' ' + (t.cat ? cat(t.cat).name : '')).toLowerCase(); return terms.some(x => s.includes(x)); });
  }
  const total = list.filter(t => t.kind === 'expense' && (t.cur || 'TRY') === 'TRY').reduce((s, t) => s + t.amount, 0);
  const title = f.cat ? cat(f.cat).name : f.acc ? acc(f.acc).name : f.trip ? (S.trips.find(t => t.id === f.trip) || {}).name : 'All transactions';
  const chips = [f.month ? `<span class="chip on">${ymLabel(f.month)}</span>` : '', f.cat ? `<span class="chip on">${esc(cat(f.cat).name)}</span>` : '', f.acc ? `<span class="chip on">${esc(acc(f.acc).name)}</span>` : ''].join('');
  let lastDay = '', rows = '';
  for (const t of list.slice(0, 300)) { const d = t.date.slice(0, 7); if (d !== lastDay) { rows += `<div style="padding:10px 14px 4px;font-size:12px;font-weight:800;color:var(--sub);background:var(--bg);--x:#FAFAFD">${ymLabel(d)}</div>`; lastDay = d; } rows += txRow(t); }
  return `<div class="page">${backHead(title)}
  <div class="searchbox">${ico('search', 18)}<input type="search" placeholder="Search notes (Turkish or English)" value="${esc(U.q)}" data-k="q" autocomplete="off"></div>
  ${chips ? `<div class="hscroll">${chips}<button class="chip" data-a="clearF">Clear</button></div>` : ''}
  <div class="muted">${list.length} transactions · spent ${fmt(total)}${list.length > 300 ? ' · showing latest 300' : ''}</div>
  <div class="list">${rows || '<div class="empty">Nothing found</div>'}</div></div>`;
}
function vScheds() {
  const now = new Date(), m = ym(now);
  const rows = S.schedules.slice().sort((a, b) => a.day - b.day).map(s => { const c = cat(s.cat), o = occurrence(s, m); const li = s.count ? loanInfo(s) : null; return `<button class="li" data-a="editSched" data-id="${s.id}">${badge(c.icon, c.color, 36)}<div class="main"><div class="t">${esc(s.name)}${s.count ? ' · ' + (li.left ? (li.done + 1) + '/' + s.count + ' next' : 'done') : ''}</div><div class="s">Every month, ${s.day}. · ${esc(acc(s.acc).name)}${s.paused ? ' · paused' : ''}${o ? (o.paid ? ' · paid this month ✓' : '') : ''}</div></div><span class="amt">${fmt(s.amount, s.cur || 'TRY')}</span></button>`; }).join('');
  const monthly = S.schedules.filter(s => !s.paused && occurrence(s, m)).reduce((x, s) => x + s.amount, 0);
  return `<div class="page">${backHead('Scheduled payments', `<button data-a="editSched" data-id="" style="font-weight:700;color:var(--accent);min-height:44px">+ Add</button>`)}
  <div class="box"><div class="muted">This month in total</div><div style="font-size:24px;font-weight:800">${fmt(monthly)}</div></div>
  <div class="list">${rows}</div>
  <div class="muted">Loans and instalments count themselves (1/6, 2/6…). Tap “Mark paid” on Home when a payment goes out.</div></div>`;
}
function vCats() {
  const row = c => `<button class="li" data-a="editCat" data-id="${c.id}">${badge(c.icon, c.color, 36)}<div class="main"><div class="t">${esc(c.name)}</div><div class="s">${c.type === 'exp' ? (c.limit ? 'Limit ' + fmt(c.limit) + ' / month' : 'No limit') : 'Income'}</div></div>${ico('chev', 18)}</button>`;
  return `<div class="page">${backHead('Categories & limits', `<button data-a="editCat" data-id="" style="font-weight:700;color:var(--accent);min-height:44px">+ Add</button>`)}
  <span class="lbl">Spending</span><div class="list">${S.cats.filter(c => c.type === 'exp').map(row).join('')}</div>
  <span class="lbl">Income</span><div class="list">${S.cats.filter(c => c.type === 'inc').map(row).join('')}</div></div>`;
}
function vTrips() {
  return `<div class="page">${backHead('Trips', `<button data-a="editTrip" data-id="" style="font-weight:700;color:var(--accent);min-height:44px">+ Add</button>`)}
  <div class="muted">While a trip is active, every new expense is tagged with it automatically. Each trip shows its total, and its expenses keep their real categories.</div>
  <div class="list">${S.trips.map(t => { const tx = S.tx.filter(x => x.trip === t.id && x.kind === 'expense'); const sum = tx.filter(x => (x.cur || 'TRY') === 'TRY').reduce((s, x) => s + x.amount, 0); const on = S.activeTrip === t.id; return `<div class="li">${uiBadge('plane', on ? '#1098AD' : '#ADB5BD', 36)}<button class="main" style="text-align:left" data-a="allTx" data-trip="${t.id}"><div class="t">${esc(t.name)}${t.business ? ' <span class="tag">business</span>' : ''}</div><div class="s">${tx.length} expenses · ${fmt(sum)}</div></button><button class="pill" style="${on ? 'background:#1098AD;color:#fff' : 'background:var(--chipbg);color:var(--ink)'};padding:6px 10px" data-a="tripActive" data-id="${t.id}">${on ? 'Active' : 'Start'}</button><button data-a="editTrip" data-id="${t.id}" aria-label="Edit trip" style="color:var(--sub);min-height:40px;padding:0 4px">${ico('edit', 18)}</button></div>`; }).join('')}</div></div>`;
}

/* ---------------- sheets ---------------- */
function sheetWrap(inner, tint) { return `<div class="sheetbg" data-a="closeBg"><div class="sheet" style="${tint ? glowCss(tint) : ''}" data-stop="1">${inner}</div></div>`; }
function sAdd() {
  const d = U.draft, a = acc(d.acc), curs = d.kind === 'transfer' ? accCurs(acc(d.from)) : accCurs(a);
  if (!curs.includes(d.cur)) d.cur = curs[0];
  const tint = d.kind === 'transfer' ? '#E3E1F4' : (a.tint || '#F6F5FB');
  const accBtns = (sel, key) => activeAccs().map(x => `<button class="accbtn ${x.id === sel ? 'on' : ''}" data-a="pickAcc" data-key="${key}" data-id="${x.id}"><span class="th ccard" style="background-color:${x.color};${(x.imgData || x.img) ? `background-image:url('${x.imgData || x.img}')` : ''}">${(x.imgData || x.img) ? '' : esc(x.type === 'fx' ? x.cur : x.type === 'cash' ? 'Cash' : x.name.slice(0, 6))}</span><span class="n">${esc(x.name)}</span></button>`).join('');
  const cats = S.cats.filter(c => c.type === (d.kind === 'income' ? 'inc' : 'exp')).map(c => { const on = d.cat === c.id; return `<button class="catbtn ${on ? 'on' : ''}" style="${on ? 'background:' + c.color + ';border-color:' + c.color : ''}" data-a="pickCat" data-id="${c.id}">${emojiOf(c.icon) ? `<span class="d emo" style="background:${on ? 'rgba(255,255,255,.3)' : c.color + '33'}">${emojiOf(c.icon)}</span>` : `<span class="d" style="background:${on ? 'rgba(255,255,255,.25)' : c.color}">${ico(c.icon, 14)}</span>`}${esc(c.name)}</button>`; }).join('');
  const dt = parseD(d.date), today = ymd(new Date()), yest = ymd(new Date(Date.now() - 864e5)), dsel = d.date.slice(0, 10);
  const preview = d.kind !== 'transfer' ? `<div style="display:flex;justify-content:center">${cardFace(a, '220px', 'auto', 'aspect-ratio:1.586')}</div>` : '';
  const isCredit = a.type === 'credit';
  const fromA = acc(d.from), toA = acc(d.to);
  const diffCur = d.kind === 'transfer' && accCurs(toA)[0] !== d.cur && toA.type !== 'credit';
  return sheetWrap(`
  <div class="sheethead"><button data-a="close">Cancel</button><h2>${d.editing ? 'Edit' : 'New'} ${d.kind}</h2><button data-a="saveTx" style="font-weight:800">Save</button></div>
  <div class="seg">${['expense', 'income', 'transfer'].map(k => `<button class="${d.kind === k ? 'on' : ''}" data-a="kind" data-k="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>
  <div style="display:flex;flex-direction:column;gap:8px;align-items:center">
    <div style="display:flex;align-items:center;justify-content:center;gap:4px;width:100%"><span style="font-size:40px;font-weight:800">${SYM[d.cur]}</span><input class="amountbig" style="width:1.2ch;max-width:78%;text-align:center" inputmode="decimal" placeholder="0" value="${esc(d.amount)}" data-k="amount" autocomplete="off" id="amt"></div>
    <div style="display:flex;gap:6px">${['TRY', 'USD', 'EUR'].map(c => { const ok = curs.includes(c); return `<button class="chip ${d.cur === c ? 'on' : ''}" ${ok ? '' : 'disabled style="opacity:.4"'} data-a="pickCur" data-c="${c}">${SYM[c]} ${c === 'TRY' ? 'TL' : c}</button>`; }).join('')}</div>
  </div>
  ${preview}
  ${d.kind === 'transfer' ? `
    <span class="lbl">From</span><div class="accpick">${accBtns(d.from, 'from')}</div>
    <span class="lbl">To</span><div class="accpick">${accBtns(d.to, 'to')}</div>
    ${diffCur ? `<label class="field">Amount received (${accCurs(toA)[0]})<input inputmode="decimal" value="${esc(d.amountTo || '')}" data-k="amountTo" placeholder="${SYM[accCurs(toA)[0]]} 0"></label>` : ''}
    ${toA.type === 'credit' ? `<label class="field">Pays card debt in<select data-k="curTo"><option value="">${'Same as amount'}</option>${['TRY', 'USD', 'EUR'].map(c => `<option value="${c}" ${d.curTo === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>${d.curTo && d.curTo !== d.cur ? `<label class="field">Debt paid (${d.curTo})<input inputmode="decimal" value="${esc(d.amountTo || '')}" data-k="amountTo"></label>` : ''}` : ''}
  ` : `
    <span class="lbl">${d.kind === 'income' ? 'Into' : 'Paid with'}</span><div class="accpick">${accBtns(d.acc, 'acc')}</div>
    <span class="lbl">Category</span><div class="grid3">${cats}</div>
  `}
  <div class="hscroll" style="align-items:center">
    <button class="chip ${dsel === today ? 'on' : ''}" data-a="pickDate" data-v="${today}">Today</button>
    <button class="chip ${dsel === yest ? 'on' : ''}" data-a="pickDate" data-v="${yest}">Yesterday</button>
    <label class="chip ${dsel !== today && dsel !== yest ? 'on' : ''}" style="position:relative">${ico('cal', 16)} ${dsel !== today && dsel !== yest ? dShort(dt) + ' ' + dt.getFullYear() : 'Pick date'}<input type="date" value="${dsel}" data-k="dateOnly" style="position:absolute;inset:0;opacity:0"></label>
  </div>
  <label class="field">Note<input value="${esc(d.note)}" data-k="note" placeholder="e.g. aidat, Migros, dinner with friends" autocomplete="off" autocapitalize="sentences" id="noteIn"></label>
  <div class="sugg" id="sugg">${suggHtml(d.note)}</div>
  ${d.kind === 'expense' && isCredit ? `<label class="field">Instalments (taksit)<select data-k="inst">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 18, 24].map(n => `<option value="${n}" ${+d.inst === n ? 'selected' : ''}>${n === 1 ? 'Single payment' : n + ' taksit'}</option>`).join('')}</select></label>` : ''}
  ${d.kind === 'expense' ? `<label class="field">Trip<select data-k="trip"><option value="">No trip</option>${S.trips.map(t => `<option value="${t.id}" ${d.trip === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></label>` : ''}
  <div class="muted" id="hint">${addHint(d)}</div>
  <button class="btn" data-a="saveTx">Save ${d.kind}</button>
  ${d.editing ? '<button class="btn danger" data-a="delTx">Delete</button>' : ''}
  `, tint);
}
function addHint(d) {
  const a = acc(d.acc);
  if (d.kind === 'transfer') { const t = acc(d.to); return t.type === 'credit' ? 'Card payment: lowers the card debt. Not counted as spending.' : 'Moves money between your accounts. Not counted as spending or income.'; }
  if (d.kind === 'income') return 'Added to ' + a.name + '.';
  if (a.type === 'credit') { const n = +d.inst || 1; return (n > 1 ? `Full amount counts as spending now and uses your limit; ${n} equal parts go on the next ${n} statements.` : 'Added to this card\'s statement.') + (d.cur !== 'TRY' ? ' Kept in ' + d.cur + ', no conversion.' : ''); }
  return 'Taken from ' + a.name + '.';
}
function suggHtml(note) {
  const D = window.TR_EN || {}; const s = String(note || '').toLowerCase().trim(); if (s.length < 3) return '';
  const words = s.split(/[\s,.\-/]+/).filter(Boolean); const last = words[words.length - 1] || ''; const last2 = words.slice(-2).join(' ');
  const hits = []; const seen = new Set();
  const learned = Object.entries(S.words || {});
  for (const [tr, en] of learned) if ((tr.startsWith(last) || tr === last2) && !seen.has(tr)) { hits.push([tr, en, 'your word']); seen.add(tr); }
  for (const k of Object.keys(D)) { if (seen.has(k)) continue; if ((last.length >= 3 && k.startsWith(last)) || k === last2 || (last2.length > 4 && k.startsWith(last2))) { hits.push([k, D[k][0], D[k][1]]); seen.add(k); } if (hits.length >= 3) break; }
  return hits.slice(0, 3).map(([tr, en, def]) => `<button data-a="useWord" data-tr="${esc(tr)}" data-en="${esc(en)}"><b>${esc(tr)}</b> → <b>${esc(en)}</b>${def ? `<br><span style="font-size:12px;opacity:.8">${esc(def)}</span>` : ''}</button>`).join('');
}
function newDraft(o = {}) {
  const firstAcc = o.acc || (U.view && U.view.name === 'account' ? U.view.id : (S.lastAcc && !acc(S.lastAcc).archived ? S.lastAcc : 'vakif'));
  return Object.assign({ kind: 'expense', amount: '', cur: 'TRY', acc: firstAcc, cat: 'food', date: nowStr(), note: '', inst: 1, trip: S.activeTrip || '', from: 'bonus', to: 'vakif', amountTo: '', curTo: '' }, o);
}

/* baby product suggestions (offline list in babycat.js + your own items) */
const normS = x => String(x || '').toLocaleLowerCase('tr').replace(/[ıi̇]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9³²+ ]/g, ' ').replace(/\s+/g, ' ').trim();
function babySuggest(q) {
  const nq = normS(q); if (nq.length < 2) return [];
  const toks = nq.split(' '), seen = new Set(), res = [];
  const own = (S.baby.items || []).map(i => [i.name, i.area, '', true]);
  for (const [name, area, extra, mine] of own.concat(window.BABY_CAT || [])) {
    const nn = normS(name), hay = nn + ' ' + normS(extra), squash = hay.replace(/ /g, '');
    if (!toks.every(t => hay.includes(t) || squash.includes(t))) continue;
    if (seen.has(nn)) continue; seen.add(nn);
    const score = (nn.startsWith(nq) ? 0 : nn.includes(nq) || nn.replace(/ /g, '').includes(nq.replace(/ /g, '')) ? 1 : 2) + (mine ? -0.5 : 0);
    res.push({ name, area, score });
  }
  return res.sort((a, b) => a.score - b.score || a.name.length - b.name.length).slice(0, 7);
}
function showBabySugg(q) {
  const box = document.getElementById('bi_sugg'); if (!box) return;
  const list = babySuggest(q);
  if (!list.length || (list.length === 1 && normS(list[0].name) === normS(q))) { box.style.display = 'none'; box.innerHTML = ''; return; }
  const areaName = id => (BABY_AREAS.find(a => a[0] === id) || [, ''])[1];
  box.innerHTML = list.map(r => `<button class="li" data-a="pickBabySugg" data-name="${esc(r.name)}" data-area="${r.area}" style="padding:9px 14px"><div class="main"><div class="t" style="font-size:14px">${esc(r.name)}</div><div class="s">${esc(areaName(r.area))}</div></div></button>`).join('');
  box.style.display = '';
}
function sGeneric(title, body, tint) { return sheetWrap(`<div class="sheethead"><button data-a="close">Cancel</button><h2>${esc(title)}</h2><span style="min-width:50px"></span></div>${body}`, tint); }

function sAcc(id) {
  const a = id ? acc(id) : { id: '', name: '', type: 'credit', color: '#5B3DF5', tint: '#E3E1F4', limit: 0, stmtDay: 1, dueDay: 11 };
  const hasTx = id && S.tx.some(t => t.acc === id || t.from === id || t.to === id);
  return sGeneric(id ? 'Edit account' : 'New account', `
  ${cardFace(a, '100%', 'auto', 'aspect-ratio:1.586;border-radius:16px')}
  <label class="field">Card image<input type="file" accept="image/*" data-k="accImg"></label>
  <div class="muted" style="margin-top:-8px">Use the bank's card picture, or a photo of your card's front design only, never the side with numbers. The image is cropped to card shape and stays on this phone.</div>
  <label class="field">Name<input value="${esc(a.name)}" id="f_name" placeholder="e.g. Akbank Axess"></label>
  <label class="field">Type<select id="f_type">${[['credit', 'Credit card'], ['debit', 'Debit card / bank account'], ['cash', 'Cash'], ['fx', 'Foreign currency account']].map(([v, l]) => `<option value="${v}" ${a.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <label class="field">Currency (currency accounts only)<select id="f_cur">${['USD', 'EUR'].map(c => `<option ${a.cur === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
  <div class="grid3"><label class="field">Limit<input inputmode="decimal" id="f_limit" value="${a.limit || ''}"></label><label class="field">Statement day<input inputmode="numeric" id="f_stmt" value="${a.stmtDay || ''}"></label><label class="field">Due day<input inputmode="numeric" id="f_due" value="${a.dueDay || ''}"></label></div>
  <div class="grid2"><label class="field">Card colour<input type="color" id="f_color" value="${a.color}" style="padding:4px;height:46px"></label><label class="field">Screen tint<input type="color" id="f_tint" value="${a.tint || '#F6F5FB'}" style="padding:4px;height:46px"></label></div>
  <button class="btn" data-a="saveAcc" data-id="${id}">Save account</button>
  ${id ? `<div class="grid2"><button class="btn ghost" data-a="moveAcc" data-id="${id}" data-d="-1">Move left</button><button class="btn ghost" data-a="moveAcc" data-id="${id}" data-d="1">Move right</button></div>
  <button class="btn ghost" data-a="setBal" data-id="${id}">Set current balance</button>
  <button class="btn ${a.archived ? '' : 'danger'}" data-a="archAcc" data-id="${id}">${a.archived ? 'Restore account' : 'Archive (hide, keep history)'}</button>
  ${!hasTx ? `<button class="btn danger" data-a="delAcc" data-id="${id}">Delete account</button>` : ''}` : ''}
  `, a.tint);
}
function sSched(id) {
  const s = id ? S.schedules.find(x => x.id === id) : { id: '', name: '', cat: 'bills', acc: 'bonus', amount: '', day: 1, start: ym(new Date()), count: '', startIndex: 1 };
  return sGeneric(id ? 'Scheduled payment' : 'New scheduled payment', `
  <label class="field">Name<input id="s_name" value="${esc(s.name)}" placeholder="e.g. Netflix, Aidat, Akbank loan"></label>
  <div class="grid2"><label class="field">Amount<input inputmode="decimal" id="s_amount" value="${s.amount}"></label><label class="field">Day of month<input inputmode="numeric" id="s_day" value="${s.day}"></label></div>
  <label class="field">Category<select id="s_cat">${S.cats.filter(c => c.type === 'exp').map(c => `<option value="${c.id}" ${s.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
  <label class="field">Paid from<select id="s_acc">${activeAccs().map(a => `<option value="${a.id}" ${s.acc === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
  <label class="field" style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" id="s_var" ${s.variable ? 'checked' : ''} style="width:22px;height:22px"> Bill: amount changes every month (asked when paid)</label>
  <label class="field">Bill comes out on day (optional)<input inputmode="numeric" id="s_inv" value="${s.invDay || ''}" placeholder="e.g. 9"></label>
  <label class="field">First month<input type="month" id="s_start" value="${s.start}"></label>
  <div class="grid2"><label class="field">Number of payments<input inputmode="numeric" id="s_count" value="${s.count || ''}" placeholder="empty = no end"></label><label class="field">First month is payment no.<input inputmode="numeric" id="s_idx" value="${s.startIndex || 1}"></label></div>
  <div class="muted" style="margin-top:-6px">For loans and instalments: enter the total number of payments, and the app labels them 1/6, 2/6… by itself.</div>
  <button class="btn" data-a="saveSched" data-id="${id}">Save</button>
  ${id ? `<button class="btn ghost" data-a="pauseSched" data-id="${id}">${s.paused ? 'Resume' : 'Pause'}</button><button class="btn danger" data-a="delSched" data-id="${id}">Delete</button>` : ''}`);
}
function sCat(id) {
  const c = id ? cat(id) : { id: '', name: '', icon: 'dots', color: '#5B3DF5', limit: 0, type: 'exp' };
  return sGeneric(id ? 'Edit category' : 'New category', `
  <div style="display:flex;justify-content:center">${badge(c.icon, c.color, 56)}</div>
  <label class="field">Name<input id="c_name" value="${esc(c.name)}"></label>
  <label class="field">Type<select id="c_type"><option value="exp" ${c.type === 'exp' ? 'selected' : ''}>Spending</option><option value="inc" ${c.type === 'inc' ? 'selected' : ''}>Income</option></select></label>
  <label class="field">Monthly limit (₺, spending only)<input inputmode="decimal" id="c_limit" value="${c.limit || ''}" placeholder="empty = no limit"></label>
  <label class="field">Colour<input type="color" id="c_color" value="${c.color}" style="padding:4px;height:46px"></label>
  <span class="lbl">Icon</span><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px">${['cart', 'food', 'coffee', 'home', 'receipt', 'repeat', 'bus', 'car', 'bag', 'heart', 'scissors', 'film', 'gift', 'plane', 'stroller', 'book', 'bank', 'briefcase', 'star', 'spark', 'undo', 'trend', 'coin', 'shirt', 'bottle', 'drop', 'tag', 'dots'].map(i => `<button data-a="pickIcon" data-i="${i}" style="height:42px;border-radius:10px;display:flex;align-items:center;justify-content:center;${c.icon === i ? 'background:var(--accent);box-shadow:0 0 0 2px var(--accent)' : 'background:var(--chipbg)'};font-size:22px">${emojiOf(i)}</button>`).join('')}</div>
  <label class="field">Or any emoji you like<input id="c_emo" value="${c.icon && c.icon.startsWith('emo:') ? c.icon.slice(4) : ''}" placeholder="e.g. 🥩 🐶 ⛽" style="font-size:20px"></label>
  <input type="hidden" id="c_icon" value="${c.icon}">
  <button class="btn" data-a="saveCat" data-id="${id}">Save</button>`);
}

/* ---------------- actions ---------------- */
const A = {
  tab(el) { go(el.dataset.tab); },
  back() { U.view = U.view && U.view.prev ? U.view.prev : null; render(); },
  add(el) { U.draft = newDraft(el.dataset.acc ? { acc: el.dataset.acc } : {}); U.sheet = 'add'; render(); setTimeout(() => { const i = document.getElementById('amt'); if (i) i.focus(); }, 60); },
  close() { U.sheet = null; render(); },
  closeBg(el, ev) { if (ev.target === el) A.close(); },
  kind(el) { U.draft.kind = el.dataset.k; if (el.dataset.k === 'income') { U.draft.cat = 'salary'; if (acc(U.draft.acc).type === 'credit') U.draft.acc = 'bonus'; } else if (el.dataset.k === 'expense') U.draft.cat = 'food'; render(); },
  pickAcc(el) { U.draft[el.dataset.key] = el.dataset.id; if (el.dataset.key === 'from') { U.draft.cur = accCurs(acc(el.dataset.id))[0]; } render(); },
  pickCat(el) { U.draft.cat = el.dataset.id; render(); },
  pickCur(el) { U.draft.cur = el.dataset.c; render(); },
  pickDate(el) { U.draft.date = el.dataset.v + 'T' + U.draft.date.slice(11); render(); },
  useWord(el) {
    const d = U.draft, tr = el.dataset.tr, en = el.dataset.en;
    const re = new RegExp('(' + tr.split(' ').pop().slice(0, 3).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^\\s]*)$', 'i');
    d.note = re.test(d.note) ? d.note.replace(re, en) : (d.note ? d.note + ' ' + en : en);
    d.note = d.note.charAt(0).toUpperCase() + d.note.slice(1);
    S.words[tr] = en; save(); render();
  },
  saveTx() {
    const d = U.draft; const amount = num(d.amount);
    if (!amount) { toast('Enter an amount'); return; }
    let t;
    if (d.kind === 'transfer') {
      if (d.from === d.to) { toast('Pick two different accounts'); return; }
      const toA = acc(d.to); let curTo = d.cur, amountTo = amount;
      if (toA.type === 'fx') { curTo = toA.cur; amountTo = num(d.amountTo) || (curTo === d.cur ? amount : 0); if (!amountTo) { toast('Enter the amount received'); return; } }
      if (toA.type === 'credit' && d.curTo && d.curTo !== d.cur) { curTo = d.curTo; amountTo = num(d.amountTo); if (!amountTo) { toast('Enter the debt amount paid'); return; } }
      t = { kind: 'transfer', from: d.from, to: d.to, amount, cur: d.cur, amountTo, curTo, date: d.date, note: d.note || (toA.type === 'credit' ? 'Card payment' : 'Transfer') };
    } else {
      t = { kind: d.kind, acc: d.acc, amount, cur: d.cur, cat: d.cat, date: d.date, note: d.note.trim() };
      if (d.kind === 'expense' && acc(d.acc).type === 'credit' && +d.inst > 1) t.inst = +d.inst;
      if (d.kind === 'expense' && d.trip) t.trip = d.trip;
      S.lastAcc = d.acc;
    }
    if (d.editing) { const i = S.tx.findIndex(x => x.id === d.editing); t.id = d.editing; const old = S.tx[i]; if (old && old.refund) t.refund = true; S.tx[i] = t; }
    else { t.id = uid(); S.tx.push(t); if (d.linkBaby) { const it = S.baby.items.find(x => x.id === d.linkBaby); if (it) { it.state = 'bought'; it.txId = t.id; it.price = amount; it.cur = t.cur || 'TRY'; } } if (d.payKey) S.paid[d.payKey] = t.id; }
    save(); U.sheet = null; U.draft = null; toast(d.editing ? 'Saved' : 'Added ✓');
  },
  editTx(el) {
    const t = S.tx.find(x => x.id === el.dataset.id); if (!t) return;
    if (['expense', 'income', 'transfer'].includes(t.kind)) {
      U.draft = newDraft({ kind: t.kind, amount: String(t.amount).replace('.', ','), cur: t.cur || 'TRY', acc: t.acc || 'bonus', cat: t.cat || 'food', date: t.date, note: t.note || '', inst: t.inst || 1, trip: t.trip || '', from: t.from || 'bonus', to: t.to || 'vakif', amountTo: t.amountTo != null && t.amountTo !== t.amount ? String(t.amountTo).replace('.', ',') : '', curTo: t.curTo && t.curTo !== t.cur ? t.curTo : '', editing: t.id });
      U.sheet = 'add'; render();
    } else {
      U.sheet = { type: 'other', id: t.id }; render();
    }
  },
  delTx() { if (!confirm('Delete this transaction?')) return; const id = U.draft ? U.draft.editing : U.sheet.id; S.tx = S.tx.filter(x => x.id !== id); for (const k in S.paid) if (S.paid[k] === id) delete S.paid[k]; save(); U.sheet = null; toast('Deleted'); },
  openAcc(el) { U.accMonth = null; open({ name: 'account', id: el.dataset.id, prev: U.view }); },
  allTx(el, ev) { ev.preventDefault(); U.q = ''; open({ name: 'tx', acc: el.dataset.acc || '', cat: el.dataset.cat || '', month: el.dataset.month || '', trip: el.dataset.trip || '', prev: U.view }); },
  clearF() { U.view = { name: 'tx', prev: U.view.prev }; render(); },
  scheds(el, ev) { if (ev) ev.preventDefault(); open({ name: 'scheds', prev: U.view }); },
  cats() { open({ name: 'cats', prev: U.view }); },
  trips() { open({ name: 'trips', prev: U.view }); },
  openReport(el) { open({ name: 'report', m: el.dataset.m, prev: U.view }); },
  printReport() { const t = document.title; document.title = 'Budgie report ' + U.view.m; setTimeout(() => { window.print(); document.title = t; }, 50); },
  repPrev() { const [y, m] = U.view.m.split('-').map(Number); U.view.m = ym(new Date(y, m - 2, 1)); render(); },
  repNext() { const [y, m] = U.view.m.split('-').map(Number); U.view.m = ym(new Date(y, m, 1)); render(); },
  mailReport(el) { const r = reportText(el.dataset.m), to = S.settings.reportEmail || 'furknyucl23@gmail.com'; location.href = 'mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent(r.subject) + '&body=' + encodeURIComponent(r.body); },
  async shareReport(el) { const r = reportText(el.dataset.m); try { if (navigator.share) await navigator.share({ title: r.subject, text: r.body }); else { await navigator.clipboard.writeText(r.body); toast('Report copied'); } } catch (e) {} },
  reportEmail() { const v = prompt('Send reports to which email?', S.settings.reportEmail || 'furknyucl23@gmail.com'); if (v && v.includes('@')) { S.settings.reportEmail = v.trim(); save(); render(); } },
  pickFilterCard(el) { U[el.dataset.key] = el.dataset.id; render(); },
  placesMode(el) { U.placesMode = el.dataset.v; render(); },
  accMPrev() { const [y, m] = (U.accMonth || ym(new Date())).split('-').map(Number); U.accMonth = ym(new Date(y, m - 2, 1)); render(); },
  accMNext() { const [y, m] = (U.accMonth || ym(new Date())).split('-').map(Number); U.accMonth = ym(new Date(y, m, 1)); render(); },
  accMNow() { U.accMonth = ym(new Date()); render(); },
  trendCat(el) { U.trendCat = el.dataset.c; render(); },
  trendMonth(el) { U.month = el.dataset.m; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
  mPrev() { const [y, m] = U.month.split('-').map(Number); U.month = ym(new Date(y, m - 2, 1)); render(); },
  mNext() { const [y, m] = U.month.split('-').map(Number); U.month = ym(new Date(y, m, 1)); render(); },
  mcur(el) { U.mcur = el.dataset.c; render(); },
  payOcc(el) {
    const [sid, m] = el.dataset.key.split('|'); const s = S.schedules.find(x => x.id === sid); const o = s && occurrence(s, m); if (!o) return;
    if (s.variable) { U.sheet = { type: 'billpay', key: el.dataset.key }; render(); setTimeout(() => { const i = document.getElementById('bp_amount'); if (i) i.focus(); }, 60); return; }
    const t = { id: uid(), kind: 'expense', acc: s.acc, amount: s.amount, cur: s.cur || 'TRY', cat: s.cat, date: ymd(new Date()) + 'T' + nowStr().slice(11), note: schedLabel(s, o.idx) };
    S.tx.push(t); S.paid[el.dataset.key] = t.id; save(); toast(schedLabel(s, o.idx) + ' marked paid ✓');
  },
  saveBillPay(el) {
    const key = el.dataset.key, [sid, m] = key.split('|'), s = S.schedules.find(x => x.id === sid), o = s && occurrence(s, m); if (!o) return;
    const amount = num(document.getElementById('bp_amount').value); if (!amount) { toast('Enter the amount on the bill'); return; }
    const accId = document.getElementById('bp_acc').value;
    const t = { id: uid(), kind: 'expense', acc: accId, amount, cur: 'TRY', cat: s.cat, date: ymd(new Date()) + 'T' + nowStr().slice(11), note: s.name + ' · ' + MONTHS_L[+m.slice(5) - 1] };
    S.tx.push(t); S.paid[key] = t.id; save(); U.sheet = null; toast(s.name + ' paid ✓ ' + fmt(amount));
  },
  payStmt(el) {
    const a = acc(el.dataset.id), st = statement(a);
    U.draft = newDraft({ kind: 'transfer', from: 'bonus', to: a.id, amount: st.left.TRY ? String(Math.round(st.left.TRY * 100) / 100).replace('.', ',') : '', cur: 'TRY', note: 'Card payment · ' + a.name });
    U.sheet = 'add'; render();
    if (st.left.USD || st.left.EUR) toast('Foreign-currency part: add a second payment with “Pays card debt in” USD/EUR');
  },
  checkStmt(el) { U.sheet = { type: 'check', id: el.dataset.id }; render(); },
  stmtSettled(el) { const a = acc(el.dataset.id), st = statement(a); S.stmtOverride[a.id + '|' + ymd(st.close)] = { TRY: 0, USD: 0, EUR: 0, settled: true }; save(); U.sheet = null; toast('Statement marked as already paid'); },
  doCheck(el) {
    const a = acc(el.dataset.id), st = statement(a); const bank = num(document.getElementById('chk_try').value);
    const diff = Math.round((bank - st.charges.TRY) * 100) / 100;
    const out = document.getElementById('chk_out');
    out.innerHTML = Math.abs(diff) < 1 ? `<div class="insight" style="background:#DDF2E2;color:#1E6B30">${ico('check', 18)} Matches the app (${fmt(st.charges.TRY, 'TRY', { exact: true })}).</div>` :
      `<div class="insight" style="background:#FFE3E3;color:#8A1C1C">Difference: ${fmt(diff, 'TRY', { exact: true })}. ${diff > 0 ? 'The bank shows more: an expense may be missing in the app.' : 'The app shows more: an expense may be on the next statement or entered twice.'}</div><button class="btn ghost" data-a="useBank" data-id="${a.id}" data-v="${bank}">Use the bank's amount for this statement</button>`;
  },
  useBank(el) { const a = acc(el.dataset.id), st = statement(a); S.stmtOverride[a.id + '|' + ymd(st.close)] = Object.assign({}, st.charges, { TRY: +el.dataset.v }); save(); U.sheet = null; toast('Statement set to bank amount'); },
  setBal(el) { const a = acc(el.dataset.id); U.sheet = { type: 'setbal', id: a.id, over: a.type === 'credit' && cardInfo(a).credit > 0 }; render(); },
  balMode(el) { const i = document.getElementById('bal_v'), v = i ? i.value : ''; U.sheet.over = el.dataset.v === '1'; render(); const n = document.getElementById('bal_v'); if (n) n.value = v; },
  doSetBal(el) {
    const a = acc(el.dataset.id), b = balances(a.id), c0 = a.type === 'fx' ? a.cur : 'TRY';
    const raw = document.getElementById('bal_v').value; if (!raw.trim()) { toast('Enter an amount'); return; }
    const over = a.type === 'credit' && U.sheet.over;
    let target = num(raw); if (a.type === 'credit') target = over ? Math.abs(target) : -Math.abs(target);
    if (over) { const st = statement(a); if (st.left.TRY > 0) S.stmtOverride[a.id + '|' + ymd(st.close)] = Object.assign({}, st.charges, { TRY: 0 }); } /* overpaid means the closed statement is paid */
    const diff = Math.round((target - (b[c0] || 0)) * 100) / 100;
    if (Math.abs(diff) >= 0.01) S.tx.push({ id: uid(), kind: 'adjust', acc: a.id, cur: c0, amount: diff, date: nowStr(), note: 'Balance set to match bank' });
    save(); U.sheet = null; toast('Balance updated');
  },
  checkBalances() { U.sheet = { type: 'balances' }; render(); },
  saveBalances() {
    for (const a of activeAccs()) {
      const el = document.getElementById('cb_' + a.id); if (!el || el.value.trim() === '') continue;
      const b = balances(a.id), c0 = a.type === 'fx' ? a.cur : 'TRY'; let target = num(el.value); if (a.type === 'credit') target = -Math.abs(target);
      const diff = Math.round((target - (b[c0] || 0)) * 100) / 100;
      if (Math.abs(diff) >= 0.01) S.tx.push({ id: uid(), kind: 'adjust', acc: a.id, cur: c0, amount: diff, date: nowStr(), note: 'Starting balance (matched to bank)' });
    }
    S.settings.balancesChecked = true; save(); U.sheet = null; toast('Balances set ✓');
  },
  skipBalances() { S.settings.balancesChecked = true; save(); U.sheet = null; render(); },
  editAcc(el) { U.sheet = { type: 'acc', id: el.dataset.id }; U.pendingImg = null; render(); },
  saveAcc(el) {
    const id = el.dataset.id; const g = k => document.getElementById(k).value;
    const name = g('f_name').trim(); if (!name) { toast('Enter a name'); return; }
    const a = id ? acc(id) : { id: 'a' + uid() };
    Object.assign(a, { name, type: g('f_type'), color: g('f_color'), tint: g('f_tint'), limit: num(g('f_limit')), stmtDay: +g('f_stmt') || 1, dueDay: +g('f_due') || 11 });
    if (a.type === 'fx') a.cur = g('f_cur'); else delete a.cur;
    if (U.pendingImg) { a.imgData = U.pendingImg; U.pendingImg = null; }
    if (!id) S.accounts.push(a);
    save(); U.sheet = null; toast('Account saved');
  },
  moveAcc(el) { const i = S.accounts.findIndex(a => a.id === el.dataset.id), j = i + (+el.dataset.d); if (j < 0 || j >= S.accounts.length) return; [S.accounts[i], S.accounts[j]] = [S.accounts[j], S.accounts[i]]; save(); toast('Order changed'); },
  archAcc(el) { const a = acc(el.dataset.id); a.archived = !a.archived; save(); U.sheet = null; toast(a.archived ? 'Archived: hidden, history kept' : 'Restored ✓'); },
  delAcc(el) { if (!confirm('Delete this account?')) return; S.accounts = S.accounts.filter(a => a.id !== el.dataset.id); save(); U.sheet = null; render(); },
  editSched(el) { U.sheet = { type: 'sched', id: el.dataset.id }; render(); },
  saveSched(el) {
    const id = el.dataset.id, g = k => document.getElementById(k).value;
    const name = g('s_name').trim(), amount = num(g('s_amount')), variable = document.getElementById('s_var').checked; if (!name || (!amount && !variable)) { toast('Enter name and amount'); return; }
    const s = id ? S.schedules.find(x => x.id === id) : { id: 's' + uid() };
    const count = parseInt(g('s_count'), 10) || null;
    Object.assign(s, { name, amount: amount || 0, variable, invDay: variable ? clamp(parseInt(g('s_inv'), 10) || 0, 0, 31) || null : null, day: clamp(+g('s_day') || 1, 1, 31), cat: g('s_cat'), acc: g('s_acc'), start: g('s_start') || ym(new Date()), count, startIndex: clamp(parseInt(g('s_idx'), 10) || 1, 1, count || 999), loan: !!count && g('s_cat') === 'loan' });
    if (!id) S.schedules.push(s); save(); U.sheet = null; toast('Saved');
  },
  pauseSched(el) { const s = S.schedules.find(x => x.id === el.dataset.id); s.paused = !s.paused; save(); U.sheet = null; render(); },
  delSched(el) { if (!confirm('Delete this scheduled payment?')) return; S.schedules = S.schedules.filter(s => s.id !== el.dataset.id); save(); U.sheet = null; render(); },
  editCat(el) { U.sheet = { type: 'cat', id: el.dataset.id }; render(); },
  pickIcon(el) { document.getElementById('c_icon').value = el.dataset.i; document.querySelectorAll('[data-a=pickIcon]').forEach(b => { const on = b === el; b.style.background = on ? 'var(--ink)' : '#fff'; b.style.color = on ? '#fff' : ''; }); },
  saveCat(el) {
    const id = el.dataset.id, g = k => document.getElementById(k).value; const name = g('c_name').trim(); if (!name) { toast('Enter a name'); return; }
    const c = id ? cat(id) : { id: 'c' + uid() };
    const ce = g('c_emo').trim(); Object.assign(c, { name, type: g('c_type'), limit: num(g('c_limit')), color: g('c_color'), icon: ce ? 'emo:' + [...ce][0] + ([...ce][1] === '\uFE0F' ? '\uFE0F' : '') : g('c_icon') });
    if (!id) S.cats.push(c); save(); U.sheet = null; toast('Saved');
  },
  editTrip(el) { U.sheet = { type: 'trip', id: el.dataset.id }; render(); },
  saveTrip(el) { const id = el.dataset.id, name = document.getElementById('t_name').value.trim(); if (!name) return; const t = id ? S.trips.find(x => x.id === id) : { id: 't' + uid() }; t.name = name; t.business = document.getElementById('t_bus').checked; if (!id) S.trips.unshift(t); save(); U.sheet = null; render(); },
  delTrip(el) { if (!confirm('Delete this trip? Expenses keep their categories, only the tag is removed.')) return; S.tx.forEach(t => { if (t.trip === el.dataset.id) delete t.trip; }); S.trips = S.trips.filter(t => t.id !== el.dataset.id); if (S.activeTrip === el.dataset.id) S.activeTrip = null; save(); U.sheet = null; render(); },
  tripActive(el) { S.activeTrip = S.activeTrip === el.dataset.id ? null : el.dataset.id; save(); toast(S.activeTrip ? 'Trip started: new expenses get this tag' : 'Trip ended'); },
  rates() { U.sheet = { type: 'rates' }; render(); },
  async fetchRates(el, ev, silent) {
    try { const r = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' }); const j = await r.json(); const tr = j.rates.TRY, eu = j.rates.EUR; S.settings.rates = { USD: Math.round(tr * 100) / 100, EUR: Math.round(tr / eu * 100) / 100, at: Date.now(), manual: false }; save(); if (!silent) toast('Rates updated'); else render(); }
    catch (e) { if (!silent) toast('No connection: enter rates by hand'); }
  },
  saveRates() { const u = num(document.getElementById('r_usd').value), e = num(document.getElementById('r_eur').value); S.settings.rates = { USD: u || null, EUR: e || null, at: Date.now(), manual: true }; save(); U.sheet = null; toast('Rates saved'); },
  backup() { doBackup(); },
  importStart() { pickJson(d => { S = d; U.welcome = false; save(); toast('Your data is loaded ✓'); }); },
  startEmpty() { S = seed(); U.welcome = false; save(); render(); },
  restore() { const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json'; i.onchange = () => { const f = i.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (!d.accounts || !d.tx) throw 0; if (!confirm('Replace all data on this phone with this backup?')) return; S = d; save(); toast('Backup restored'); } catch (e) { toast('Not a valid backup file'); } }; r.readAsText(f); }; i.click(); },
  faceid() { U.sheet = { type: 'faceid' }; render(); },
  async enableLock() {
    try {
      const cred = await navigator.credentials.create({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: 'Money' }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'me', displayName: 'Money app' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' }, timeout: 60000 } });
      S.settings.lockId = btoa(String.fromCharCode(...new Uint8Array(cred.rawId))); save(); U.sheet = null; toast('Face ID lock is on');
    } catch (e) { toast('Face ID not available here (open the app from your home screen)'); }
  },
  setTheme(el) { S.settings.theme = el.dataset.v; save(); render(); },
  disableLock() { S.settings.lockId = null; save(); U.sheet = null; toast('Face ID lock is off'); },
  unlock() { unlock(); },
  safeInfo() { U.sheet = { type: 'safe' }; render(); },
  fcMonth(el) { U.sheet = { type: 'fc', m: el.dataset.m }; render(); },
  notif() { U.sheet = { type: 'notif' }; render(); },
  notifOn() { notifTurnOn(); },
  pickBabySugg(el) { const n = document.getElementById('bi_name'), a = document.getElementById('bi_area'); if (n) n.value = el.dataset.name; if (a) a.value = el.dataset.area; const b = document.getElementById('bi_sugg'); if (b) { b.style.display = 'none'; b.innerHTML = ''; } const p = document.getElementById('bi_price'); if (p) p.focus(); },
  notifDay(el) { const n = NS(), v = +el.dataset.v; n.days = n.days.includes(v) ? n.days.filter(x => x !== v) : n.days.concat(v).sort((a, b) => b - a); if (!n.days.length) n.days = [0]; const u = document.getElementById('n_url'); if (u) n.url = u.value.trim(); notifSig = ''; save(); render(); },
  async notifTest() { try { const d = await notifPost('/test'); toast(d.sent ? 'Test sent: check your lock screen' : 'Sender reached, but the phone did not accept it'); } catch (e) { toast('Could not reach your sender: ' + (e.message || e)); } },
  async notifSync() { notifSig = ''; await syncNotif(true); save(); render(); toast(NS().err ? 'Could not update: ' + NS().err : 'Reminders updated ✓'); },
  async notifOff() { const n = NS(); try { await notifPost('/off'); } catch (e) {} try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) {} n.on = false; save(); U.sheet = null; render(); toast('Notifications are off'); },
  babyView(el) { S.baby.view = el.dataset.v; save(); render(); },
  babyFund() { U.sheet = { type: 'fund' }; render(); },
  saveFund(el) {
    const v = num(document.getElementById('fund_v').value), c = document.getElementById('fund_cur').value, set = el.dataset.mode === 'set';
    if (c === 'TRY') S.baby.fund = set ? v : (+S.baby.fund || 0) + v;
    else { S.baby.fundFx = S.baby.fundFx || {}; S.baby.fundFx[c] = set ? v : (+S.baby.fundFx[c] || 0) + v; }
    save(); U.sheet = null; toast('Baby fund updated'); },
  babyItem(el) { U.sheet = { type: 'baby', id: el.dataset.id }; render(); },
  saveBaby(el) {
    const id = el.dataset.id, g = k => document.getElementById(k).value; const name = g('bi_name').trim(); if (!name) { toast('Enter a name'); return; }
    const it = id ? S.baby.items.find(x => x.id === id) : { id: 'b' + uid(), state: 'todo' };
    Object.assign(it, { name, area: g('bi_area'), price: num(g('bi_price')), cur: g('bi_cur') || 'TRY', by: g('bi_by') });
    if (!id) S.baby.items.push(it); save(); U.sheet = null; toast('Saved');
  },
  babyBought(el) { const it = S.baby.items.find(x => x.id === el.dataset.id); U.draft = newDraft({ kind: 'expense', cat: 'baby', amount: it.price ? String(it.price).replace('.', ',') : '', cur: it.cur || 'TRY', note: it.name, linkBaby: it.id }); U.sheet = 'add'; render(); },
  babyNoCost(el) { const it = S.baby.items.find(x => x.id === el.dataset.id); it.state = 'bought'; delete it.txId; save(); U.sheet = null; render(); },
  babyGift(el) { const it = S.baby.items.find(x => x.id === el.dataset.id); const from = prompt('Gift from whom? (optional)', it.from || ''); if (from === null) return; it.state = 'gift'; it.from = from.trim(); save(); U.sheet = null; render(); },
  babyTodo(el) { const it = S.baby.items.find(x => x.id === el.dataset.id); it.state = 'todo'; delete it.txId; delete it.from; save(); U.sheet = null; render(); },
  babyLink(el) { U.sheet = { type: 'babylink', id: el.dataset.id }; render(); },
  doLink(el) { const it = S.baby.items.find(x => x.id === el.dataset.item); const t = S.tx.find(x => x.id === el.dataset.id); it.state = 'bought'; it.txId = t.id; it.price = t.amount; it.cur = t.cur || 'TRY'; save(); U.sheet = null; toast('Linked ✓ (not counted twice)'); },
  delBaby(el) { if (!confirm('Delete this item? (A linked expense stays in your history.)')) return; S.baby.items = S.baby.items.filter(x => x.id !== el.dataset.id); save(); U.sheet = null; render(); },
  babyAfter(el) { U.sheet = { type: 'after', id: el.dataset.id }; render(); },
  babyAfterAdd() { const n = prompt('Name of the monthly baby cost (e.g. Baby clothes)'); if (!n) return; S.baby.after.push({ id: 'a' + uid(), name: n.trim(), amount: 0, on: false }); save(); render(); },
  saveAfter(el) {
    const x = S.baby.after.find(y => y.id === el.dataset.id); const amount = num(document.getElementById('af_amt').value); const accId = document.getElementById('af_acc').value; const day = clamp(+document.getElementById('af_day').value || 1, 1, 28);
    x.amount = amount; x.on = amount > 0;
    const [dy, dm] = S.baby.due.split('-').map(Number); const start = ym(new Date(dy, dm, 1));
    let s = S.schedules.find(y => y.id === 'baby-' + x.id);
    if (x.on) { if (!s) { s = { id: 'baby-' + x.id }; S.schedules.push(s); } Object.assign(s, { name: x.name, cat: 'baby', acc: accId, amount, day, start }); }
    else if (s) S.schedules = S.schedules.filter(y => y !== s);
    save(); U.sheet = null; toast(x.on ? 'Monthly reminder set from ' + ymLabel(start) : 'Turned off');
  },
  setDue() { const v = document.getElementById('due_v').value; if (v) { S.baby.due = v; save(); toast('Due date saved'); } },
};

function readJsonFile(f, cb) {
  if (!f) return;
  const r = new FileReader();
  r.onload = () => { try { const d = JSON.parse(r.result); if (!d.accounts || !d.tx) throw 0; cb(d); } catch (e) { toast('This is not a Budgie file'); } };
  r.onerror = () => toast('Could not read the file');
  r.readAsText(f);
}
function pickJson(cb) {
  const i = document.createElement('input'); i.type = 'file';
  i.style.cssText = 'position:fixed;left:-9999px;opacity:0';
  document.body.appendChild(i);
  i.addEventListener('change', () => { readJsonFile(i.files[0], cb); setTimeout(() => i.remove(), 1000); });
  i.click();
}
function doBackup() {
  const data = JSON.stringify(S); const name = 'money-backup-' + ymd(new Date()) + '.json';
  const file = new File([data], name, { type: 'application/json' });
  const done = () => { S.settings.lastBackup = Date.now(); if (U.sheet && U.sheet.type === 'backupNow') U.sheet = null; save(); render(); queueNotifSync(); };
  if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: name }).then(done).catch(() => {}); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove(); done();
}

/* other sheets */
function sOther() {
  const sh = U.sheet;
  if (sh.type === 'other') { const t = S.tx.find(x => x.id === sh.id); return sGeneric('Transaction', `<div class="list">${txRow(t)}</div><div class="muted">This is ${({ invest: 'money moved to an investment', investout: 'money returned from an investment', payin: 'a card payment', loanin: 'a loan you received', adjust: 'a balance correction' })[t.kind] || 'a record'}, so it isn't counted as spending or income.</div><button class="btn danger" data-a="delTx">Delete</button>`); }
  if (sh.type === 'acc') return sAcc(sh.id);
  if (sh.type === 'backupNow') return sGeneric('Backup', `<div class="muted">Saves all your Budgie data as one file. Tap the button, then <b>Save to Files</b> → <b>iCloud Drive</b>.</div><button class="btn" data-a="backup" style="margin-top:14px">${ico('download', 18)} Save backup</button>`);
  if (sh.type === 'safe') {
    const f = safeToSpend(), line = (k, v, c) => `<div style="display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--line)"><span>${k}</span><b style="${c ? 'color:' + c : ''}">${v}</b></div>`;
    return sGeneric('Safe to spend', `<div class="box">${line('Income this month' + (f.earned < f.salary ? ' <span class="muted" style="font-size:12px">(expected salary)</span>' : ''), fmt(Math.round(f.income)))}${line('Spent so far', '− ' + fmt(Math.round(f.spent)))}${line('Still to pay this month', '− ' + fmt(Math.round(f.fixed.total)))}${line('Left for ' + f.daysLeft + ' day' + (f.daysLeft === 1 ? '' : 's'), fmt(Math.round(f.left)), f.left > 0 ? 'var(--good)' : 'var(--bad)')}<div style="display:flex;justify-content:space-between;padding:10px 0 2px;font-size:17px"><span>Per day</span><b>${fmt(f.perDay)}</b></div></div>
    ${f.fixed.items.length ? `<div class="lbl" style="margin:16px 0 6px">Still to pay this month</div><div class="list">${f.fixed.items.map(i => `<div class="li"><div class="main"><div class="t">${esc(i.name)}</div><div class="s">${i.inst ? 'card instalment' : 'due ' + i.day + ' ' + MONTHS[new Date().getMonth()]}${i.est ? ' · estimate from last bill' : ''}</div></div><span class="amt">${i.est && !i.amount ? '<span class="muted" style="font-size:12px">not known yet</span>' : fmt(Math.round(i.amount))}</span></div>`).join('')}</div>` : ''}
    <div class="muted" style="margin-top:12px;font-size:12.5px">Card instalments count one part per month. Bills use last month's amount until you pay them.</div>`);
  }
  if (sh.type === 'fc') {
    const f = fixedFor(sh.m, false), sal = salaryEst();
    return sGeneric(ymLabel(sh.m), `<div class="box"><div style="display:flex;justify-content:space-between;padding:6px 0"><span>Fixed costs</span><b>${fmt(Math.round(f.total))}</b></div>${sal ? `<div style="display:flex;justify-content:space-between;padding:6px 0"><span>Salary</span><b>${fmt(Math.round(sal))}</b></div><div style="display:flex;justify-content:space-between;padding:6px 0;font-size:17px"><span>${f.total > sal ? 'Short' : 'Left for everything else'}</span><b style="color:${f.total > sal ? 'var(--bad)' : 'var(--good)'}">${fmt(Math.round(Math.abs(sal - f.total)))}</b></div>` : ''}</div>
    <div class="list" style="margin-top:14px">${f.items.map(i => `<div class="li"><div class="main"><div class="t">${esc(i.name)}</div><div class="s">${i.inst ? 'card instalment · ' + esc(acc(i.acc).name) : 'day ' + i.day + ' · ' + esc(acc(i.acc).name)}${i.est ? ' · estimate' : ''}</div></div><span class="amt">${i.est && !i.amount ? '<span class="muted" style="font-size:12px">not known yet</span>' : fmt(Math.round(i.amount))}</span></div>`).join('') || '<div class="empty">Nothing fixed this month</div>'}</div>
    <div class="muted" style="margin-top:12px;font-size:12.5px">Bills are estimated from the last amount you paid. It updates by itself when payments change.</div>`);
  }
  if (sh.type === 'sched') return sSched(sh.id);
  if (sh.type === 'billpay') {
    const [sid, m] = sh.key.split('|'), s = S.schedules.find(x => x.id === sid), last = lastBill(s);
    return sGeneric('Pay ' + s.name, `<div class="muted">${MONTHS_L[+m.slice(5) - 1]} bill · due ${pad(s.day)} ${MONTHS[+m.slice(5) - 1]}${last ? ' · last time ' + fmt(last) : ''}</div>
      <label class="field">Amount on the bill (₺)<input id="bp_amount" inputmode="decimal" placeholder="0,00" autocomplete="off" style="font-size:22px;font-weight:800"></label>
      <label class="field">Paid from<select id="bp_acc">${activeAccs().map(a => `<option value="${a.id}" ${s.acc === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>
      <button class="btn" data-a="saveBillPay" data-key="${sh.key}">Save as paid</button>`);
  }
  if (sh.type === 'cat') return sCat(sh.id);
  if (sh.type === 'trip') { const t = sh.id ? S.trips.find(x => x.id === sh.id) : { name: '', business: false }; return sGeneric(sh.id ? 'Edit trip' : 'New trip', `<label class="field">Name<input id="t_name" value="${esc(t.name)}" placeholder="e.g. France · Jan 2027"></label><label style="display:flex;align-items:center;gap:10px;font-weight:600"><input type="checkbox" id="t_bus" ${t.business ? 'checked' : ''} style="width:22px;height:22px"> Business trip (company pays)</label><button class="btn" data-a="saveTrip" data-id="${sh.id || ''}">Save</button>${sh.id ? `<button class="btn danger" data-a="delTrip" data-id="${sh.id}">Delete trip</button>` : ''}`); }
  if (sh.type === 'check') { const a = acc(sh.id), st = statement(a); return sGeneric('Check statement', `<div class="muted">Statement closed ${dShort(st.close)}. The app counts <b>${fmt(st.charges.TRY, 'TRY', { exact: true })}</b>${st.charges.USD ? ' + ' + fmt(st.charges.USD, 'USD', { exact: true }) : ''}${st.charges.EUR ? ' + ' + fmt(st.charges.EUR, 'EUR', { exact: true }) : ''} for it.</div><label class="field">Statement total from your bank (₺)<input inputmode="decimal" id="chk_try" placeholder="e.g. 12.240,50"></label><button class="btn" data-a="doCheck" data-id="${a.id}">Compare</button><div id="chk_out"></div><div class="muted" style="margin-top:6px">Already paid this statement from your bank, and the debt on the card is right?</div><button class="btn ghost" data-a="stmtSettled" data-id="${a.id}">Already paid · clear this statement</button>`, a.tint); }
  if (sh.type === 'setbal') { const a = acc(sh.id), b = balances(a.id), c0 = a.type === 'fx' ? a.cur : 'TRY', cr = a.type === 'credit', bv = b[c0] || 0; return sGeneric('Set balance', `${cr ? `<div class="seg"><button class="${sh.over ? '' : 'on'}" data-a="balMode" data-v="0">I owe</button><button class="${sh.over ? 'on' : ''}" data-a="balMode" data-v="1">Overpaid</button></div>` : ''}<div class="muted">${cr ? (sh.over ? 'Enter only the extra amount you paid, not the available limit.' : 'Enter the current debt on this card (used amount) from your bank app.') : 'Enter the balance your bank shows right now.'} The app adds a small correction so it matches.</div><div class="muted">Now in the app: <b>${fmt(cr ? Math.abs(bv) : bv, c0, { exact: true })}${cr ? (bv > 0 ? ' overpaid' : ' debt') : ''}</b></div><label class="field">${cr ? (sh.over ? 'Overpaid amount' : 'Current debt') : 'Current balance'} (${c0})<input inputmode="decimal" id="bal_v"></label><button class="btn" data-a="doSetBal" data-id="${a.id}">Save</button>`, a.tint); }
  if (sh.type === 'balances') return sGeneric('Check balances', `<div class="muted">Your Spendee history is imported and both credit cards already match your bank. Enter today's balance for the others, so the app starts exactly right. Leave a field empty to keep the app's number.</div>${activeAccs().filter(a => a.type !== 'credit').map(a => { const b = balances(a.id), c0 = a.type === 'fx' ? a.cur : 'TRY'; return `<label class="field">${esc(a.name)} (${c0}) · app: ${fmt(b[c0] || 0, c0)}<input inputmode="decimal" id="cb_${a.id}" placeholder="${fmt(b[c0] || 0, c0)}"></label>`; }).join('')}<button class="btn" data-a="saveBalances">Save balances</button><button class="btn ghost" data-a="skipBalances">Later</button>`);
  if (sh.type === 'rates') { const r = S.settings.rates; return sGeneric('Exchange rates', `<div class="muted">Used only to estimate “Available” on your cards when you have USD/EUR debt. Your expenses always stay in their own currency, never converted.</div><button class="btn ghost" data-a="fetchRates">${ico('coin', 18)} Get today's rates (internet)</button><div class="grid2"><label class="field">1 USD in ₺<input inputmode="decimal" id="r_usd" value="${r.USD || ''}"></label><label class="field">1 EUR in ₺<input inputmode="decimal" id="r_eur" value="${r.EUR || ''}"></label></div><div class="muted">${r.at ? 'Last updated ' + dShort(new Date(r.at)) + (r.manual ? ' (by hand)' : ' (online)') : 'Not set yet'}</div><button class="btn" data-a="saveRates">Save rates</button>`); }
  if (sh.type === 'faceid') return sGeneric('Face ID lock', `<div class="muted">When on, the app asks for Face ID when you open it, and again after 1 minute in the background. Works when the app is opened from your home screen.</div>${S.settings.lockId ? '<button class="btn danger" data-a="disableLock">Turn off</button>' : '<button class="btn" data-a="enableLock">Turn on Face ID lock</button>'}`);
  if (sh.type === 'notif') {
    const n = NS(), dayOpts = [7, 3, 1, 0];
    const daysHtml = `<span class="lbl">Remind me</span><div style="display:flex;gap:8px;flex-wrap:wrap">${dayOpts.map(d => `<button class="chip ${n.days.includes(d) ? 'on' : ''}" data-a="notifDay" data-v="${d}">${d === 0 ? 'On the day' : d + ' day' + (d > 1 ? 's' : '') + ' before'}</button>`).join('')}</div>
      <label class="field">Time<select data-a-change="notifHour" id="n_hour">${Array.from({ length: 15 }, (_, i) => i + 7).map(h => `<option value="${h}" ${n.hour === h ? 'selected' : ''}>${pad(h)}:00</option>`).join('')}</select></label>`;
    if (!n.on) return sGeneric('Notifications', `<div class="muted">Budgie sends you a notification before card statements and scheduled payments are due, even when the app is closed. Only due dates, names and amounts go to your own free Cloudflare sender. Your spending history stays on this phone.</div>
      <label class="field">Your sender address<input id="n_url" value="${esc(n.url || '')}" placeholder="https://budgie-push.….workers.dev" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      ${daysHtml}
      <button class="btn" data-a="notifOn">${ico('bell', 18)} Turn on notifications</button>
      ${n.err ? `<div class="insight" style="background:#FFE3E3;color:#8A1C1C">${esc(n.err)}</div>` : ''}
      <div class="muted" style="font-size:12px">Works only when Budgie is opened from the home screen icon (iOS 16.4 or newer).</div>`);
    return sGeneric('Notifications', `<div class="insight" style="background:#DDF2E2;color:#1E6B30">${ico('check', 18)} On · ${n.count != null ? n.count + ' reminders scheduled' : 'connected'}${n.lastSync ? ' · updated ' + new Date(n.lastSync).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : ''}</div>
      ${daysHtml}
      <button class="btn" data-a="notifTest">Send a test notification</button>
      <button class="btn ghost" data-a="notifSync">Update reminders now</button>
      ${n.err ? `<div class="insight" style="background:#FFE3E3;color:#8A1C1C">${esc(n.err)}</div>` : ''}
      <span class="lbl">Next reminders</span><div class="list">${buildReminders().sort((x, y) => x.at.localeCompare(y.at)).slice(0, 6).map(r => `<div class="li"><div class="main"><div class="t">${esc(r.title)}</div><div class="s">${new Date(r.at).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · ${esc(r.body)}</div></div></div>`).join('') || '<div class="empty">Nothing due in the next 2 months</div>'}</div>
      <button class="btn danger" data-a="notifOff">Turn off</button>`);
  }
  if (sh.type === 'fund') return sGeneric('Baby fund', `<div class="muted">Now: <b>${[fmt(+S.baby.fund || 0)].concat(['EUR', 'USD'].filter(c => S.baby.fundFx && S.baby.fundFx[c]).map(c => fmt(S.baby.fundFx[c], c))).join(' + ')}</b>. Just a number you keep; the money stays in your accounts.</div><div style="display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:10px"><label class="field">Amount<input inputmode="decimal" id="fund_v"></label><label class="field">Currency<select id="fund_cur"><option value="TRY">₺ TRY</option><option value="EUR">€ EUR</option><option value="USD">$ USD</option></select></label></div><div class="grid2"><button class="btn" data-a="saveFund" data-mode="add">Add to fund</button><button class="btn ghost" data-a="saveFund" data-mode="set">Set total</button></div><label class="field">Due month<input type="month" id="due_v" value="${S.baby.due}"></label><button class="btn ghost" data-a="setDue">Save due month</button>`, '#F7EEF3');
  if (sh.type === 'baby') {
    const it = sh.id ? S.baby.items.find(x => x.id === sh.id) : { id: '', name: '', area: 'room', price: '', by: '', state: 'todo' };
    const linked = it.txId ? S.tx.find(t => t.id === it.txId) : null;
    return sGeneric(sh.id ? 'Baby item' : 'New baby item', `
    <label class="field">Item<input id="bi_name" value="${esc(it.name)}" placeholder="Type a brand or product, e.g. Baby Brezza" autocomplete="off"></label><div id="bi_sugg" class="list" style="display:none;margin-top:-6px"></div>
    <div style="display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:10px"><label class="field">Price<input inputmode="decimal" id="bi_price" value="${it.price ? String(it.price).replace('.', ',') : ''}" placeholder="0"></label><label class="field">Currency<select id="bi_cur">${[['TRY', '₺ TL'], ['EUR', '€ EUR'], ['USD', '$ USD']].map(([c, l]) => `<option value="${c}" ${(it.cur || 'TRY') === c ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <label class="field">Buy by<input type="month" id="bi_by" value="${it.by || ''}" style="min-width:0;max-width:100%"></label>
    <label class="field">Area<select id="bi_area">${BABY_AREAS.map(([id, n]) => `<option value="${id}" ${it.area === id ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <button class="btn" data-a="saveBaby" data-id="${it.id}">Save item</button>
    ${sh.id ? `${linked ? `<div class="muted">Linked expense:</div><div class="list">${txRow(linked)}</div>` : ''}
      ${it.state === 'todo' ? `<span class="lbl">Mark as</span><button class="btn" style="background:#2F9E44" data-a="babyBought" data-id="${it.id}">${ico('check', 18)} Bought · add the expense</button><button class="btn ghost" data-a="babyLink" data-id="${it.id}">Bought · already in my expenses</button><button class="btn ghost" data-a="babyNoCost" data-id="${it.id}">Bought · don't track the cost</button><button class="btn" style="background:#D6336C" data-a="babyGift" data-id="${it.id}">${ico('gift', 18)} Gift (no cost)</button>` : `<button class="btn ghost" data-a="babyTodo" data-id="${it.id}">Back to “to buy”</button>`}
      <button class="btn danger" data-a="delBaby" data-id="${it.id}">Delete item</button>` : ''}`, '#F7EEF3');
  }
  if (sh.type === 'babylink') { const it = S.baby.items.find(x => x.id === sh.id); const cand = S.tx.filter(t => t.kind === 'expense').sort((a, b) => b.date.localeCompare(a.date)).filter(t => t.cat === 'baby' || t.cat === 'shopping').slice(0, 30); return sGeneric('Link an expense', `<div class="muted">Pick the expense for “${esc(it.name)}”. It won't be counted twice.</div><div class="list">${cand.map(t => `<button class="li" data-a="doLink" data-item="${it.id}" data-id="${t.id}">${badge(cat(t.cat).icon, cat(t.cat).color, 34)}<div class="main"><div class="t">${esc(t.note || cat(t.cat).name)}</div><div class="s">${dRel(t.date)} · ${esc(acc(t.acc).name)}</div></div><span class="amt">${fmt(t.amount, t.cur || 'TRY')}</span></button>`).join('') || '<div class="empty">No baby or shopping expenses yet</div>'}</div>`, '#F7EEF3'); }
  if (sh.type === 'after') { const x = S.baby.after.find(y => y.id === sh.id); const s = S.schedules.find(y => y.id === 'baby-' + x.id) || {}; return sGeneric(x.name, `<div class="muted">A monthly reminder in Upcoming, starting the month after the birth.</div><label class="field">Monthly amount (₺) — 0 turns it off<input inputmode="decimal" id="af_amt" value="${x.amount || ''}"></label><div class="grid2"><label class="field">Day of month<input inputmode="numeric" id="af_day" value="${s.day || 1}"></label><label class="field">Paid from<select id="af_acc">${activeAccs().map(a => `<option value="${a.id}" ${(s.acc || 'bonus') === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label></div><button class="btn" data-a="saveAfter" data-id="${x.id}">Save</button>`, '#F7EEF3'); }
  return '';
}

/* ---------------- render ---------------- */
function render() {
  applyTheme();
  if (U.welcome) { S = S || null; }
  if (!S && !U.welcome) return;
  if (U.welcome) { app.innerHTML = `<div class="lock" style="background:var(--bg);color:var(--ink);padding:30px;text-align:center"><img src="assets/icons/bird-192.png" alt="" style="width:84px;height:84px;border-radius:20px"><div style="font-size:26px;font-weight:800">Welcome to Budgie</div><div class="muted" style="max-width:320px">Load your start file once: your cards, scheduled payments, baby list and Spendee history. It stays only on this phone.</div><label class="btn" style="max-width:320px;position:relative;overflow:hidden;cursor:pointer">Load my start file<input type="file" id="startFile" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer"></label><button class="btn ghost" style="max-width:320px" data-a="startEmpty">Start empty</button></div>`; return; }
  if (U.locked) { app.innerHTML = `<button class="lock" data-a="unlock"><div class="lockglow"></div><img src="assets/icons/bird-512.png" alt="" class="lockicon"><div class="lockname">Budgie</div><div class="lockhint">${ico('lock', 15)} Tap to unlock</div></button>`; return; }
  if (U.wantBackup) { U.wantBackup = false; U.sheet = { type: 'backupNow' }; }
  let main;
  document.body.style.cssText = '';
  document.body.dataset.v = U.view ? 'sub' : 'main';
  if (U.view) {
    const v = U.view.name;
    main = v === 'report' ? vReport(U.view.m) : v === 'account' ? vAccount(U.view.id) : v === 'tx' ? vTxList() : v === 'scheds' ? vScheds() : v === 'cats' ? vCats() : v === 'trips' ? vTrips() : '';
  } else main = U.tab === 'home' ? vHome() : U.tab === 'month' ? vMonth() : U.tab === 'baby' ? vBaby() : vMore();
  const sheet = U.sheet === 'add' ? sAdd() : (U.sheet ? sOther() : '');
  const ae = document.activeElement; const focusK = ae && ae.dataset && ae.dataset.k; const selS = ae && ae.selectionStart;
  app.innerHTML = main + navBar() + sheet + (U.toast ? `<div class="toast">${esc(U.toast)}</div>` : '');
  if (focusK) { const el = app.querySelector(`[data-k="${focusK}"]`); if (el && el.type !== 'file' && el.type !== 'date') { el.focus(); try { el.setSelectionRange(selS, selS); } catch (_) {} } }
  if (U.sheet === 'add') document.body.style.cssText = '';
}

/* events */
app.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]'); if (!el || !app.contains(el)) return;
  const fn = A[el.dataset.a]; if (!fn) return;
  if (el.dataset.a === 'closeBg') { if (ev.target === el) A.close(); return; }
  if (el.tagName === 'A') ev.preventDefault();
  fn(el, ev);
});
app.addEventListener('change', ev => {
  if (ev.target.id === 'n_hour') { NS().hour = +ev.target.value; notifSig = ''; save(); render(); return; }
  if (ev.target.id === 'startFile') readJsonFile(ev.target.files[0], d => { S = d; U.welcome = false; migrate(); save(); toast('Your data is loaded ✓'); });
});
app.addEventListener('input', ev => {
  const el = ev.target, k = el.dataset && el.dataset.k;
  if (el.id === 'bi_name') { showBabySugg(el.value); return; }
  if (!k) return;
  if (k === 'q') { U.q = el.value; const pos = el.selectionStart; render(); const n = app.querySelector('[data-k=q]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } return; }
  if (!U.draft) return;
  if (k === 'note') { U.draft.note = el.value; const sg = document.getElementById('sugg'); if (sg) sg.innerHTML = suggHtml(el.value); return; }
  if (k === 'amount' || k === 'amountTo') { U.draft[k] = el.value; if (el.id === 'amt') fitAmt(el); return; }
});
app.addEventListener('change', ev => {
  const el = ev.target, k = el.dataset && el.dataset.k; if (!k) return;
  if (k === 'accImg') { readImg(el.files[0]); return; }
  if (!U.draft) return;
  if (k === 'dateOnly') { if (el.value) U.draft.date = el.value + 'T' + U.draft.date.slice(11); render(); return; }
  if (k === 'inst' || k === 'trip' || k === 'curTo') { U.draft[k] = el.value; render(); return; }
});
function readImg(f) {
  if (!f) return; const r = new FileReader();
  r.onload = () => { const im = new Image(); im.onload = () => { const W = 640, H = Math.round(640 / 1.586); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const sc = Math.max(W / im.width, H / im.height); const w = im.width * sc, h = im.height * sc; x.drawImage(im, (W - w) / 2, 0, w, h); U.pendingImg = c.toDataURL('image/jpeg', 0.85); const prev = document.querySelector('.sheet .ccard'); if (prev) prev.style.backgroundImage = `url('${U.pendingImg}')`; toast('Image ready: tap Save account'); }; im.src = r.result; };
  r.readAsDataURL(f);
}

/* lock */
let hiddenAt = 0;
async function unlock() {
  try {
    const id = Uint8Array.from(atob(S.settings.lockId), c => c.charCodeAt(0));
    await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id, transports: ['internal'] }], userVerification: 'required', timeout: 60000 } });
    U.locked = false; render();
  } catch (e) { toast('Not unlocked, try again'); }
}
document.addEventListener('visibilitychange', () => {
  if (!S || !S.settings.lockId) return;
  if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 60000) { U.locked = true; if (U.sheet && U.sheet.type === 'backupNow') U.wantBackup = true; U.sheet = null; render(); }
});

function migrate() {
  if (!S || !S.settings) return;
  if (!S.settings.billsAdded) {
    const start = ym(new Date());
    const bills = [['bill-elec', 'Electricity', 9, 17], ['bill-gas', 'Natural gas', 4, 14], ['bill-water', 'Water', 10, 15], ['bill-net', 'Internet', 10, 15]];
    for (const [id, name, inv, due] of bills) if (!S.schedules.find(x => x.id === id)) S.schedules.push({ id, name, cat: 'home', acc: 'bonus', amount: 0, variable: true, invDay: inv, day: due, start });
    S.settings.billsAdded = true; save();
  }
}
/* start */
if (/[?&]backup=1/.test(location.search)) { U.wantBackup = true; history.replaceState(null, '', location.pathname); }
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', ev => { if (ev.data && ev.data.do === 'backup') { U.wantBackup = true; if (S && !U.welcome) render(); } });
(async function start() {
  S = await load();
  if (!S || !S.v) { U.welcome = true; render(); }
  if (U.welcome) return;
  migrate();
  if (S.settings.lockId) { U.locked = true; render(); }
  if (location.hash === '#add') { U.draft = newDraft(); U.sheet = 'add'; history.replaceState(null, '', location.pathname); }
  const r = S.settings.rates; if (!r.manual && (!r.at || Date.now() - r.at > 12 * 3600e3)) A.fetchRates(null, null, true).catch(() => {});
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (_) {}
  render();
  queueNotifSync();
})();
window.__badge = badge;
window.__money = { get S() { return S; }, U, render, buildReminders, reportText, checkLimits, statement, balAt, balances, cardInfo, upcoming, monthStats };
})();

function fitAmt(el){ if(!el) return; const c=fitAmt.c||(fitAmt.c=document.createElement('canvas').getContext('2d')); const cs=getComputedStyle(el); c.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily; const w=c.measureText(el.value||el.placeholder||'0').width; const ls=parseFloat(cs.letterSpacing)||0; el.style.width=Math.ceil(w+ls*(el.value||'0').length+4)+'px'; }
new MutationObserver(()=>{ const a=document.getElementById('amt'); if(a&&!a.dataset.fit){a.dataset.fit=1;fitAmt(a);} }).observe(document.body,{childList:true,subtree:true});
