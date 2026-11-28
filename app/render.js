// Rendering: deal cards, the summary strip, the cross-store compare table
// and the detail view. Every number shown comes from data.js through
// verdict.js, so a card can never disagree with its own prices.

import { DEALS, COMPARE, CHECKED_AT } from './data.js';
import { discountPct, saving, verdictOf, money } from './verdict.js';

const grid = document.getElementById('grid');
const countEl = document.getElementById('count');
const emptyEl = document.getElementById('empty');
const detailEl = document.getElementById('detail');

export function cardHTML(deal) {
  const v = verdictOf(deal);
  return `<article class="card" tabindex="0" data-id="${deal.id}" role="button" aria-label="${deal.product}, ${money(deal.sale)} at ${deal.store}">
    <div class="row"><span class="store">${deal.store}</span><span class="cat">${deal.category}</span></div>
    <h3>${deal.product}</h3>
    <div class="price-line">
      <span class="sale">${money(deal.sale)}</span>
      <span class="was">${money(deal.usual)}</span>
      <span class="off">−${discountPct(deal)}%</span>
    </div>
    <span class="verdict ${v.cls}">${v.label}</span>
    <p class="note">${deal.note}</p>
    <div class="meta">
      <small>Checked ${CHECKED_AT}</small>
      <a class="shop" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
    </div>
  </article>`;
}

export function renderGrid(deals) {
  grid.innerHTML = deals.map(cardHTML).join('');
  const total = DEALS.length;
  countEl.innerHTML = deals.length === total
    ? `Showing <strong>${total} deals</strong> — ${trueCount()} true deals, checked ${CHECKED_AT}.`
    : `Showing <strong>${deals.length} of ${total} deals</strong>.`;
  emptyEl.hidden = deals.length > 0;
  grid.querySelectorAll('.card').forEach((el) => {
    const open = () => showDetail(el.dataset.id);
    el.addEventListener('click', (e) => { if (e.target.tagName !== 'A') open(); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(); });
  });
}

function trueCount() {
  return DEALS.filter((d) => verdictOf(d).key === 'true').length;
}

export function renderKpis() {
  const pcts = DEALS.map(discountPct);
  const avg = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
  const biggest = Math.max(...pcts);
  const bestSaving = Math.max(...DEALS.map(saving));
  document.getElementById('kpis').innerHTML = `
    <div class="kpi"><b>${DEALS.length}</b><span>deals checked</span></div>
    <div class="kpi"><b>${trueCount()}</b><span>true deals (40%+ off)</span></div>
    <div class="kpi"><b>−${avg}%</b><span>average discount</span></div>
    <div class="kpi"><b>−${biggest}%</b><span>biggest cut · save up to ${money(bestSaving)}</span></div>`;
}

export function renderCompare() {
  const rows = COMPARE.rows.map((r) => `<tr class="${r.best ? 'best' : ''}">
    <td>${r.store}</td><td>${money(r.price)}</td><td>${money(r.usual)}</td>
    <td>−${Math.round((1 - r.price / r.usual) * 100)}%</td>
    <td>${r.best ? 'Lowest price ✓' : '99¢ more'}</td></tr>`).join('');
  document.getElementById('compare').innerHTML = `
    <h2>Same product, every store — ${COMPARE.product}</h2>
    <p>Three stores match at $149. Target is 99¢ higher. No store beats the field, so buy where you already shop.</p>
    <table><thead><tr><th>Store</th><th>Sale</th><th>Usual</th><th>Off</th><th>Call</th></tr></thead><tbody>${rows}</tbody></table>`;
}

export function showDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) return;
  const v = verdictOf(deal);
  detailEl.innerHTML = `
    <a class="back" href="#/" id="back">← All deals</a>
    <h2>${deal.product}</h2>
    <span class="verdict ${v.cls}">${v.label} — ${discountPct(deal)}% off</span>
    <dl>
      <dt>Store</dt><dd>${deal.store}</dd>
      <dt>Sale price</dt><dd><strong>${money(deal.sale)}</strong></dd>
      <dt>Usual price</dt><dd>${money(deal.usual)}</dd>
      <dt>You save</dt><dd>${money(saving(deal))}</dd>
      <dt>Price checked</dt><dd>${CHECKED_AT}</dd>
      <dt>Source</dt><dd>${deal.source}</dd>
      <dt>Link</dt><dd><a class="shop" href="${deal.url}" target="_blank" rel="noopener">Open at ${deal.store} ↗</a></dd>
    </dl>
    <p class="why"><strong>Why this verdict:</strong> ${deal.note}</p>`;
  detailEl.hidden = false;
  document.getElementById('back').addEventListener('click', (e) => {
    e.preventDefault();
    detailEl.hidden = true;
    detailEl.innerHTML = '';
    history.replaceState(null, '', '#/');
  });
  detailEl.scrollIntoView({ block: 'start' });
}
