const KEY = 'bashi-data-v2';
const OLD_KEY = 'bashi-medicines-v1'; // single-list version; migrated into Dental
const SECTIONS = [
  { id: 'dental', name: 'Dental', icon: '🦷' },
  { id: 'cosmetics', name: 'Cosmetics', icon: '💄' },
  { id: 'hair', name: 'Hair', icon: '💇' }
];
const $ = s => document.querySelector(s);
let data = load(), query = '', filter = 'all', editId = null;
save();

function load() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (!d || typeof d !== 'object') {
    d = {};
    try { const old = JSON.parse(localStorage.getItem(OLD_KEY)); if (Array.isArray(old)) d.dental = old; } catch {}
  }
  for (const s of SECTIONS) if (!Array.isArray(d[s.id])) d[s.id] = [];
  return d;
}
function save() { localStorage.setItem(KEY, JSON.stringify(data)); }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const current = () => SECTIONS.find(s => s.id === location.hash.slice(1));
const L = () => data[current().id];

function daysLeft(exp) {
  if (!exp) return null;
  const [y, m, d] = exp.split('-').map(Number);
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((new Date(y, m - 1, d) - t) / 864e5);
}
const isLow = m => m.stock <= m.low;
const isExpiring = m => { const d = daysLeft(m.expiry); return d !== null && d <= 30; };
const fmtDate = exp => { const [y, m, d] = exp.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') el.className = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el[k] = v;
  }
  kids.flat().forEach(c => el.append(c));
  return el;
}

function render() {
  const sec = current();
  $('#back').hidden = !sec;
  $('#tools').hidden = !sec;
  $('#addBtn').hidden = !sec;
  $('#footer').hidden = !!sec;
  $('#title').textContent = sec ? `${sec.icon} ${sec.name}` : 'Bashi Dental Clinic';
  $('#sub').textContent = sec ? 'Bashi Dental Clinic' : 'Medicine Stock';
  sec ? renderSection() : renderHome();
}

function renderHome() {
  $('#empty').hidden = true;
  $('#list').replaceChildren(...SECTIONS.map(s => {
    const items = data[s.id], low = items.filter(isLow).length, exp = items.filter(isExpiring).length;
    return h('a', { class: 'sec', href: '#' + s.id },
      h('span', { class: 'ico', textContent: s.icon }),
      h('div', {},
        h('div', { class: 'nm', textContent: s.name }),
        h('div', { class: 'sm' },
          h('span', { textContent: `${items.length} item${items.length === 1 ? '' : 's'}` }),
          low ? h('span', { class: 'badge red', textContent: `${low} low` }) : '',
          exp ? h('span', { class: 'badge amber', textContent: `${exp} expiring` }) : '')),
      h('span', { class: 'go', textContent: '›' }));
  }));
}

function renderSection() {
  const items = L();
  const lowN = items.filter(isLow).length, expN = items.filter(isExpiring).length;
  const chips = [['all', `All (${items.length})`], ['low', `Low stock (${lowN})`], ['exp', `Expiring (${expN})`]];
  $('#chips').replaceChildren(...chips.map(([k, label]) =>
    h('button', { class: 'chip' + (filter === k ? ' on' : ''), textContent: label, onclick: () => { filter = k; render(); } })));
  const q = query.trim().toLowerCase();
  const shown = items
    .filter(m => m.name.toLowerCase().includes(q))
    .filter(m => filter === 'all' || (filter === 'low' ? isLow(m) : isExpiring(m)))
    .sort((a, b) => a.name.localeCompare(b.name));
  $('#list').replaceChildren(...shown.map(card));
  $('#empty').hidden = shown.length > 0;
  $('#empty').textContent = items.length ? 'No items match.' : 'No items yet. Tap + to add one.';
}

function card(m) {
  const d = daysLeft(m.expiry);
  let exp = h('span', { textContent: 'No expiry date' });
  if (d !== null) {
    const badge = d < 0 ? h('span', { class: 'badge red', textContent: `Expired ${-d} day${d === -1 ? '' : 's'} ago` })
      : d <= 30 ? h('span', { class: 'badge amber', textContent: d === 0 ? 'Expires today' : `Expires in ${d} day${d === 1 ? '' : 's'}` }) : null;
    exp = h('span', {}, 'Exp ' + fmtDate(m.expiry) + ' ', badge || '');
  }
  return h('div', { class: 'card' },
    h('div', { class: 'top' },
      h('div', { class: 'name', textContent: m.name }),
      h('button', { class: 'step minus', textContent: '−', disabled: m.stock <= 0, onclick: () => adjust(m.id, -1), ariaLabel: 'Decrease' }),
      h('div', { class: 'qty' + (isLow(m) ? ' low' : ''), textContent: m.stock }),
      h('button', { class: 'step', textContent: '+', onclick: () => adjust(m.id, 1), ariaLabel: 'Increase' })),
    h('div', { class: 'meta' }, exp,
      h('span', { class: 'acts' },
        h('button', { textContent: 'Edit', onclick: () => openDialog(m) }),
        h('button', { class: 'del', textContent: 'Delete', onclick: () => remove(m) }))));
}

function adjust(id, delta) {
  const m = L().find(x => x.id === id);
  if (!m) return;
  m.stock = Math.max(0, m.stock + delta);
  save(); render();
}
function remove(m) {
  if (confirm(`Delete "${m.name}"?`)) { data[current().id] = L().filter(x => x.id !== m.id); save(); render(); }
}

function openDialog(m) {
  editId = m ? m.id : null;
  $('#dlgTitle').textContent = m ? 'Edit item' : 'Add item';
  $('#fName').value = m ? m.name : '';
  $('#fStock').value = m ? m.stock : 0;
  $('#fLow').value = m ? m.low : 5;
  $('#fExp').value = m ? m.expiry : '';
  $('#dlg').showModal();
}
$('#form').addEventListener('submit', () => {
  const v = {
    name: $('#fName').value.trim(),
    stock: Math.max(0, parseInt($('#fStock').value) || 0),
    low: Math.max(0, parseInt($('#fLow').value) || 0),
    expiry: $('#fExp').value || ''
  };
  if (!v.name) return;
  if (editId) Object.assign(L().find(x => x.id === editId), v);
  else L().push({ id: uid(), ...v });
  save(); render();
});
$('#cancel').onclick = () => $('#dlg').close();
$('#addBtn').onclick = () => openDialog(null);
$('#search').oninput = e => { query = e.target.value; render(); };
$('#back').onclick = () => { location.hash = ''; };
window.addEventListener('hashchange', () => { query = ''; filter = 'all'; $('#search').value = ''; window.scrollTo(0, 0); render(); });

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 3000);
}

// ---- Backup: export (share to WhatsApp or download) and import ----
$('#exportBtn').onclick = async () => {
  if (SECTIONS.every(s => !data[s.id].length)) return toast('Nothing to back up yet');
  const json = JSON.stringify({ app: 'bashi-dental-clinic', version: 2, exported: new Date().toISOString(), sections: data }, null, 2);
  const name = `bashi-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([json], name, { type: 'text/plain' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Bashi Dental Clinic backup' }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  h('a', { href: URL.createObjectURL(file), download: name }).click();
  toast('Backup downloaded');
};
const clean = list => (Array.isArray(list) ? list : []).filter(x => x && typeof x.name === 'string' && x.name.trim()).map(x => ({
  id: uid(), name: x.name.trim(),
  stock: Math.max(0, parseInt(x.stock) || 0),
  low: Math.max(0, Number.isFinite(parseInt(x.low)) ? parseInt(x.low) : 5),
  expiry: /^\d{4}-\d{2}-\d{2}$/.test(x.expiry || '') ? x.expiry : ''
}));
$('#importBtn').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    const parsed = JSON.parse(await f.text());
    if (parsed && parsed.sections && typeof parsed.sections === 'object') {
      const next = {};
      for (const s of SECTIONS) next[s.id] = clean(parsed.sections[s.id]);
      const counts = SECTIONS.map(s => `${s.name} ${next[s.id].length}`).join(', ');
      if (!confirm(`Replace ALL your lists with this backup (${counts})?`)) return;
      data = next;
    } else {
      const list = Array.isArray(parsed) ? parsed : parsed.medicines; // old single-list backup
      if (!Array.isArray(list)) throw 0;
      const items = clean(list);
      if (!confirm(`This is an old single-list backup. Replace your Dental list (${data.dental.length}) with ${items.length} items? Cosmetics and Hair stay unchanged.`)) return;
      data.dental = items;
    }
    save(); render(); toast('Backup restored');
  } catch { toast('That file is not a valid backup'); }
};

render();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
