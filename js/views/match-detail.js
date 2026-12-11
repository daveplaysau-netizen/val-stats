import { getAccount, getContent, getMatch } from '../data/provider.js';
import { summarize, roundTimeline } from '../stats.js';
import { esc, pct, fixed, fmtDateTime, fmtDuration } from '../util.js';
import { resultPill, tierLabel } from './components.js';

export async function render(matchId) {
  const [account, content] = await Promise.all([getAccount(), getContent()]);
  let match;
  try {
    match = await getMatch(matchId);
  } catch (err) {
    if (err.status !== 404) throw err;
  }
  if (!match) {
    return {
      title: 'Match not found',
      html: `<section class="empty card"><h1>Match not found</h1>
        <p>It may be older than your recent history.</p><p><a class="btn" href="#/matches">Back to matches</a></p></section>`,
    };
  }

  const s = summarize(match, account.puuid);
  const rounds = roundTimeline(match, account.puuid);
  const map = content.mapName(s.mapId);
  const agent = content.agentName(s.characterId);
  const shots = s.headshots + s.bodyshots + s.legshots;
  const share = (n) => (shots ? n / shots : 0);

  const halves = [
    ['First half', rounds.slice(0, 12)],
    ['Second half', rounds.slice(12, 24)],
    ['Overtime', rounds.slice(24)],
  ].filter(([, r]) => r.length);

  const hitParts = [
    ['Head', s.headshots, 'hit-head'],
    ['Body', s.bodyshots, 'hit-body'],
    ['Legs', s.legshots, 'hit-legs'],
  ];

  return {
    title: `${map} · ${s.won ? 'Victory' : 'Defeat'}`,
    html: `
<a class="back" href="#/matches">← Matches</a>
<header class="match-hero card ${s.won ? 'is-win' : 'is-loss'}">
  <div>
    ${resultPill(s.won)}
    <h1>${esc(map)} <span class="score-big">${s.roundsWon}–${s.roundsLost}</span></h1>
    <p class="muted">${esc(agent)} · ${esc(fmtDateTime(s.start))} · ${esc(fmtDuration(s.lengthMs))} · Competitive</p>
  </div>
  <div class="hero-tier"><span class="label">Rank this match</span>${tierLabel(s.tier)}</div>
</header>

<section class="tiles tiles--6" aria-label="Your stats this match">
  <div class="tile"><h2 class="label">K / D / A</h2><p class="value value--sm">${s.kills} / ${s.deaths} / ${s.assists}</p></div>
  <div class="tile"><h2 class="label">K/D</h2><p class="value value--sm">${fixed(s.kd, 2)}</p></div>
  <div class="tile"><h2 class="label">ACS</h2><p class="value value--sm">${fixed(s.acs)}</p></div>
  <div class="tile"><h2 class="label">Damage / round</h2><p class="value value--sm">${fixed(s.adr)}</p></div>
  <div class="tile"><h2 class="label">Headshot %</h2><p class="value value--sm">${pct(s.hsPct)}</p></div>
  <div class="tile"><h2 class="label">Damage</h2><p class="value value--sm">${s.damage.toLocaleString()}</p></div>
</section>

<section class="card" aria-labelledby="rounds-h">
  <div class="card-head"><h2 id="rounds-h">Rounds</h2>
    <span class="legend small"><span class="sw sw--win"></span>Won <span class="sw sw--loss"></span>Lost</span></div>
  ${halves.map(([label, list]) => `
    <h3 class="half-label">${label}</h3>
    <ol class="rounds">
      ${list.map((r) => `<li class="round ${r.won ? 'won' : 'lost'}"
          title="Round ${r.roundNum + 1}: ${r.won ? 'won' : 'lost'} · ${r.kills} kill${r.kills === 1 ? '' : 's'}${r.died ? ' · you died' : ''} · ${r.damage} damage">
        <span class="rn">${r.roundNum + 1}</span>
        <span class="rk">${r.kills ? `${r.kills}K` : '–'}</span>
        <span class="sr-only">${r.won ? 'won' : 'lost'}, ${r.kills} kills${r.died ? ', died' : ''}</span>
      </li>`).join('')}
    </ol>`).join('')}
  <p class="muted small">Number = round, K = your kills that round.</p>
</section>

<section class="card" aria-labelledby="hits-h">
  <div class="card-head"><h2 id="hits-h">Where your shots landed</h2><span class="muted small">${shots} hits</span></div>
  <div class="hitbar" role="img" aria-label="${hitParts.map(([l, n]) => `${l} ${pct(share(n))}`).join(', ')}">
    ${hitParts.filter(([, n]) => n).map(([l, n, cls]) => `<span class="${cls}" style="flex:${n}"></span>`).join('')}
  </div>
  <ul class="hit-legend">
    ${hitParts.map(([l, n, cls]) => `<li><span class="sw ${cls}"></span>${l} <strong>${pct(share(n))}</strong> <span class="muted">(${n})</span></li>`).join('')}
  </ul>
</section>

<p class="muted small privacy-note">Only your own performance is shown. Other players' details aren't displayed.</p>`,
  };
}
