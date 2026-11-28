// Verdicts, computed from the two prices — never typed in — so the discount
// on a card always matches its sale and usual prices.
//
// Bands (judged on the sale price itself, not the claimed saving):
//   40%+  TRUE DEAL    — at or near the lowest tracked price
//   20-39% GOOD PRICE  — worth buying if you wanted it anyway
//   10-19% ROUTINE SALE — the cut that comes back every few weeks
//   <10%   WEAK — WAIT  — the "deal" is mostly the sticker

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function saving(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

export function verdictOf(deal) {
  const pct = discountPct(deal);
  if (pct >= 40) return { key: 'true', label: 'True deal', cls: 'v-true' };
  if (pct >= 20) return { key: 'good', label: 'Good price', cls: 'v-good' };
  if (pct >= 10) return { key: 'routine', label: 'Routine sale', cls: 'v-routine' };
  return { key: 'weak', label: 'Weak — wait', cls: 'v-weak' };
}

export function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}
