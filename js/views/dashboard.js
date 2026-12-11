import { loadPlayer } from './load.js';
import { aggregate, groupStats } from '../stats.js';
import { tierName } from '../data/tiers.js';
import { mountRankChart } from '../charts.js';
import { esc, pct, fixed, fmtDate } from '../util.js';
import { rankBadge, formStrip, matchRow } from './components.js';

export async function render() {
  const { account, content, sums } = await loadPlayer();
  if (!sums.length) {
    return { title: 'Dashboard', html: '<section class="empty card"><h1>No matches yet</h1><p>Play a match and check back.</p></section>' };
  }
  const all = aggregate(sums);
  const latest = sums[0];
  const peak = Math.max(...sums.map((s) => s.tier));
  const topAgents = groupStats(sums, 'characterId').sort((a, b) => b.games - a.games).slice(0, 3);
  const mapStats = groupStats(sums, 'mapId').filter((g) => g.games >= 3).sort((a, b) => b.winRate - a.winRate);
  const chrono = sums.slice().reverse();

  return {
    title: 'Dashboard',
    html: `
<header class="page-header">
  <p class="eyebrow">Welcome back</p>
  <h1>${esc(account.gameName)}<span class="muted">#${esc(account.tagLine)}</span></h1>
  <p class="muted">Your last ${all.games} matches</p>
</header>

<section class="card rank-hero" aria-labelledby="rank-h">
  ${rankBadge(latest.tier, 'lg')}
  <div>
    <h2 id="rank-h" class="label">Rank</h2>
    <p class="rank-name">${esc(tierName(latest.tier))}</p>
    <p class="muted small">As of your last match, ${esc(fmtDate(latest.start))} · Peak ${esc(tierName(peak))}</p>
  </div>
</section>

<section class="tiles" aria-label="Key stats">
  <div class="tile"><h2 class="label">Win rate</h2><p class="value">${pct(all.winRate)}</p>
    <p class="muted small">${all.wins}W – ${all.losses}L</p></div>
  <div class="tile"><h2 class="label">K/D</h2><p class="value">${fixed(all.kd, 2)}</p>
    <p class="muted small">${fixed(all.avgKills, 1)} / ${fixed(all.avgDeaths, 1)} / ${fixed(all.avgAssists, 1)} avg</p></div>
  <div class="tile"><h2 class="label">Headshot %</h2><p class="value">${pct(all.hsPct)}</p>
    <p class="muted small">of shots that hit</p></div>
  <div class="tile"><h2 class="label">ACS</h2><p class="value">${fixed(all.acs)}</p>
    <p class="muted small">${fixed(all.adr)} damage / round</p></div>
</section>

<div class="two-col">
  <section class="card" aria-labelledby="form-h">
    <div class="card-head"><h2 id="form-h">Recent form</h2><span class="muted small">Newest first</span></div>
    ${formStrip(sums.slice(0, 10))}
  </section>

  <a class="card card--link" href="#/rank" aria-labelledby="trend-h">
    <div class="card-head"><h2 id="trend-h">Rank over time</h2><span class="link-text">Details →</span></div>
    <div id="spark"></div>
  </a>
</div>

<section class="card" aria-labelledby="recent-h">
  <div class="card-head"><h2 id="recent-h">Recent matches</h2><a href="#/matches">All matches →</a></div>
  <ul class="match-list">${sums.slice(0, 5).map((s) => matchRow(s, content)).join('')}</ul>
</section>

<div class="two-col">
  <section class="card" aria-labelledby="agents-h">
    <div class="card-head"><h2 id="agents-h">Most played agents</h2><a href="#/agents">All →</a></div>
    <ul class="mini-list">
      ${topAgents.map((g) => `<li><span>${esc(content.agentName(g.id))}</span>
        <span class="muted">${g.games} games · ${pct(g.winRate)} win</span></li>`).join('')}
    </ul>
  </section>
  <section class="card" aria-labelledby="maps-h">
    <div class="card-head"><h2 id="maps-h">Maps</h2><a href="#/maps">All →</a></div>
    ${mapStats.length ? `<ul class="mini-list">
      <li><span>Best: ${esc(content.mapName(mapStats[0].id))}</span><span class="muted">${pct(mapStats[0].winRate)} win · ${mapStats[0].games} games</span></li>
      <li><span>Toughest: ${esc(content.mapName(mapStats.at(-1).id))}</span><span class="muted">${pct(mapStats.at(-1).winRate)} win · ${mapStats.at(-1).games} games</span></li>
    </ul>` : '<p class="muted">Play 3+ games on a map to see it here.</p>'}
  </section>
</div>`,
    mount(el) {
      mountRankChart(el.querySelector('#spark'), chrono.map((s) => ({ start: s.start, tier: s.tier, won: s.won })), { compact: true });
    },
  };
}
