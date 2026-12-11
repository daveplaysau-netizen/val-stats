import { loadPlayer } from './load.js';
import { tierName } from '../data/tiers.js';
import { mountRankChart } from '../charts.js';
import { esc, fmtDate } from '../util.js';
import { pageHeader, rankBadge, tierLabel } from './components.js';

export async function render() {
  const { content, sums } = await loadPlayer();
  const ranked = sums.filter((s) => s.tier >= 3).reverse(); // oldest first
  if (!ranked.length) {
    return { title: 'Rank over time', html: `${pageHeader('Rank over time')}<p class="muted">No ranked matches yet.</p>` };
  }

  const first = ranked[0];
  const latest = ranked.at(-1);
  const peak = Math.max(...ranked.map((s) => s.tier));
  const changes = ranked.filter((s, i) => i > 0 && s.tier !== ranked[i - 1].tier).length;
  const diff = latest.tier - first.tier;
  const points = ranked.map((s) => ({
    start: s.start,
    tier: s.tier,
    won: s.won,
    detail: `${content.mapName(s.mapId)} · ${content.agentName(s.characterId)}`,
  }));

  const card = (label, tier, note) => `<div class="tile">
    <h2 class="label">${label}</h2>
    <p class="tile-rank">${rankBadge(tier, 'sm')} ${esc(tierName(tier))}</p>
    <p class="muted small">${note}</p></div>`;

  return {
    title: 'Rank over time',
    html: `
${pageHeader('Rank over time', `Your competitive tier in each of your last ${ranked.length} ranked matches.`)}

<section class="tiles" aria-label="Rank summary">
  ${card('Latest', latest.tier, `as of ${esc(fmtDate(latest.start))}`)}
  ${card('Peak', peak, 'highest in these matches')}
  ${card('Starting', first.tier, esc(fmtDate(first.start)))}
  <div class="tile"><h2 class="label">Change</h2>
    <p class="value">${diff > 0 ? '+' : ''}${diff} <span class="unit">tier${Math.abs(diff) === 1 ? '' : 's'}</span></p>
    <p class="muted small">${changes} rank change${changes === 1 ? '' : 's'}</p></div>
</section>

<section class="card" aria-labelledby="chart-h">
  <div class="card-head"><h2 id="chart-h">Tier by match</h2><span class="muted small">Hover or tap to inspect</span></div>
  <div id="rank-chart"></div>
  <details class="table-toggle">
    <summary>Show as table</summary>
    <div class="table-scroll">
      <table class="data-table">
        <thead><tr><th scope="col">Date</th><th scope="col">Rank</th><th scope="col">Result</th><th scope="col">Map</th></tr></thead>
        <tbody>${ranked.slice().reverse().map((s) => `<tr>
          <td><a href="#/matches/${encodeURIComponent(s.matchId)}">${esc(fmtDate(s.start))}</a></td>
          <td>${tierLabel(s.tier)}</td>
          <td>${s.won ? 'Win' : 'Loss'}</td>
          <td>${esc(content.mapName(s.mapId))}</td></tr>`).join('')}</tbody>
      </table>
    </div>
  </details>
</section>

<p class="muted small">Riot's match data records your rank tier for each match, so the line steps up or down on the
  match where your tier changed. Rank rating (RR) isn't provided by Riot's API, so it isn't shown.</p>`,
    mount(el) {
      mountRankChart(el.querySelector('#rank-chart'), points);
    },
  };
}
