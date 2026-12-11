// Shared sortable table for the Agents and Maps pages.
import { loadPlayer } from './load.js';
import { groupStats } from '../stats.js';
import { esc, pct, fixed } from '../util.js';
import { pageHeader } from './components.js';

const COLUMNS = [
  { key: 'games', label: 'Games', fmt: (g) => g.games },
  { key: 'winRate', label: 'Win %', fmt: (g) => `<span class="bar-cell"><span>${pct(g.winRate)}</span><span class="bar" aria-hidden="true"><span style="width:${g.winRate * 100}%"></span></span></span>` },
  { key: 'kd', label: 'K/D', fmt: (g) => fixed(g.kd, 2) },
  { key: 'acs', label: 'ACS', fmt: (g) => fixed(g.acs) },
  { key: 'hsPct', label: 'HS %', fmt: (g) => pct(g.hsPct) },
];

export function breakdownPage({ title, sub, field, nameOf, nameLabel }) {
  return async function render() {
    const { content, sums } = await loadPlayer();
    const rows = groupStats(sums, field).map((g) => ({ ...g, name: nameOf(content, g.id) }));
    let sortKey = 'games';
    let desc = true;

    function tableHtml() {
      const sorted = rows.slice().sort((a, b) => {
        const v = sortKey === 'name' ? a.name.localeCompare(b.name) : a[sortKey] - b[sortKey];
        return desc ? -v : v;
      });
      const th = (key, label) => {
        const active = key === sortKey;
        const aria = active ? `aria-sort="${desc ? 'descending' : 'ascending'}"` : '';
        return `<th scope="col" ${aria}><button data-sort="${key}">${label}${active ? (desc ? ' ↓' : ' ↑') : ''}</button></th>`;
      };
      return `<table class="data-table">
        <thead><tr>${th('name', nameLabel)}${COLUMNS.map((c) => th(c.key, c.label)).join('')}</tr></thead>
        <tbody>${sorted.map((g) => `<tr><th scope="row">${esc(g.name)}</th>${COLUMNS.map((c) => `<td>${c.fmt(g)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>`;
    }

    return {
      title,
      html: `${pageHeader(title, sub(sums.length))}
        <div class="card table-card"><div class="table-scroll" id="table">${tableHtml()}</div></div>
        <p class="muted small">Tap a column heading to sort. Results from only a few games may not be representative.</p>`,
      mount(el) {
        const wrap = el.querySelector('#table');
        wrap.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-sort]');
          if (!btn) return;
          const key = btn.dataset.sort;
          desc = key === sortKey ? !desc : key !== 'name';
          sortKey = key;
          wrap.innerHTML = tableHtml();
          wrap.querySelector(`[data-sort="${key}"]`).focus();
        });
      },
    };
  };
}
