import { loadPlayer } from './load.js';
import { matchRow, pageHeader } from './components.js';

const FILTERS = [['all', 'All'], ['win', 'Wins'], ['loss', 'Losses']];

export async function render() {
  const { content, sums } = await loadPlayer();

  const dayKey = (ms) => new Date(ms).toDateString();
  const dayLabel = (ms) => {
    const d = new Date(ms);
    const today = new Date();
    const yesterday = new Date(Date.now() - 864e5);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
  };

  function listHtml(filter) {
    const shown = sums.filter((s) => filter === 'all' || (filter === 'win') === s.won);
    if (!shown.length) return '<p class="muted">No matches.</p>';
    const groups = [];
    for (const s of shown) {
      const key = dayKey(s.start);
      if (groups.at(-1)?.key !== key) groups.push({ key, label: dayLabel(s.start), items: [] });
      groups.at(-1).items.push(s);
    }
    return groups.map((g) => `<section class="day-group">
      <h2 class="day-label">${g.label}</h2>
      <ul class="match-list">${g.items.map((s) => matchRow(s, content)).join('')}</ul>
    </section>`).join('');
  }

  return {
    title: 'Match history',
    html: `
${pageHeader('Match history', `Your last ${sums.length} matches. Tap a match to see details.`)}
<div class="chips" role="group" aria-label="Filter matches">
  ${FILTERS.map(([v, l], i) => `<button class="chip" data-filter="${v}" aria-pressed="${i === 0}">${l}</button>`).join('')}
</div>
<div id="match-groups">${listHtml('all')}</div>`,
    mount(el) {
      el.querySelectorAll('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
        el.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        el.querySelector('#match-groups').innerHTML = listHtml(btn.dataset.filter);
      }));
    },
  };
}
