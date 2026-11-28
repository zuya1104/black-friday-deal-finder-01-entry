// Wiring: search, category chips, store / discount / verdict filters and
// sorting. All filtering runs on the deals already in data.js — no network.

import { DEALS, CHECKED_AT } from './data.js';
import { discountPct, saving, verdictOf } from './verdict.js';
import { renderGrid, renderKpis, renderCompare, showDetail } from './render.js';

const CATEGORIES = ['All', 'TV', 'Laptop', 'Audio', 'Wearable', 'Gaming', 'Smart Home', 'Kitchen', 'Home', 'Phone', 'Streaming'];

const state = { q: '', category: 'All', store: '', minDiscount: 0, verdict: '', sort: 'discount' };

function buildChips() {
  const box = document.getElementById('categories');
  box.innerHTML = CATEGORIES.map((c) =>
    `<button class="chip" type="button" data-cat="${c}" aria-pressed="${c === state.category}">${c}</button>`).join('');
  box.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => {
    state.category = b.dataset.cat;
    box.querySelectorAll('.chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    apply();
  }));
}

function buildStores() {
  const sel = document.getElementById('store');
  [...new Set(DEALS.map((d) => d.store))].sort().forEach((s) => {
    const o = document.createElement('option');
    o.value = s;
    o.textContent = s;
    sel.appendChild(o);
  });
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store && d.store !== state.store) return false;
    if (discountPct(d) < state.minDiscount) return false;
    if (state.verdict && verdictOf(d).key !== state.verdict) return false;
    if (q && !(d.product + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a),
    saving: (a, b) => saving(b) - saving(a),
    price: (a, b) => a.sale - b.sale,
    name: (a, b) => a.product.localeCompare(b.product),
  };
  return list.sort(by[state.sort]);
}

function apply() {
  const detail = document.getElementById('detail');
  detail.hidden = true;
  detail.innerHTML = '';
  renderGrid(filtered());
}

// A filtered view is shareable: ?q=airpods&cat=Audio&store=Amazon&min=40&
// verdict=true&sort=saving restores the same filters on load.
function readParams() {
  const p = new URLSearchParams(location.search);
  const q = p.get('q');
  if (q) { state.q = q; document.getElementById('search').value = q; }
  const cat = p.get('cat');
  if (cat && CATEGORIES.includes(cat)) state.category = cat;
  const store = p.get('store');
  if (store) { state.store = store; document.getElementById('store').value = store; }
  const min = Number(p.get('min'));
  if (min > 0) { state.minDiscount = min; document.getElementById('discount').value = String(min); }
  const verdict = p.get('verdict');
  if (verdict) { state.verdict = verdict; document.getElementById('verdict').value = verdict; }
  const sort = p.get('sort');
  if (sort) { state.sort = sort; document.getElementById('sort').value = sort; }
  document.querySelectorAll('.chip').forEach((x) =>
    x.setAttribute('aria-pressed', String(x.dataset.cat === state.category)));
}

function route() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) showDetail(m[1]);
}

document.getElementById('search').addEventListener('input', (e) => { state.q = e.target.value; apply(); });
document.getElementById('store').addEventListener('change', (e) => { state.store = e.target.value; apply(); });
document.getElementById('discount').addEventListener('change', (e) => { state.minDiscount = Number(e.target.value); apply(); });
document.getElementById('verdict').addEventListener('change', (e) => { state.verdict = e.target.value; apply(); });
document.getElementById('sort').addEventListener('change', (e) => { state.sort = e.target.value; apply(); });
window.addEventListener('hashchange', route);

buildChips();
buildStores();
readParams();
renderKpis();
renderCompare();
apply();
route();
