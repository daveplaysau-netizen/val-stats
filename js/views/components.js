// Small HTML building blocks shared by several pages.
import { esc, fixed, fmtDate, timeAgo } from '../util.js';
import { tierName, tierColor, tierGroup } from '../data/tiers.js';

export function rankBadge(tier, size = 'md') {
  const division = tierGroup(tier) === 'Radiant' || !tier || tier < 3 ? '' : ((tier - 3) % 3) + 1;
  return `<span class="rank-badge rank-badge--${size}" style="--rank:${tierColor(tier)}" aria-hidden="true">
    <span>${division}</span></span>`;
}

export function resultPill(won) {
  return `<span class="pill ${won ? 'pill--win' : 'pill--loss'}">${won ? 'Victory' : 'Defeat'}</span>`;
}

export function formStrip(sums) {
  return `<ol class="form-strip" aria-label="Results, newest first">
    ${sums.map((s) => `<li class="${s.won ? 'w' : 'l'}" title="${s.won ? 'Win' : 'Loss'} · ${fmtDate(s.start)}">${s.won ? 'W' : 'L'}</li>`).join('')}
  </ol>`;
}

export function matchRow(s, content) {
  const agent = content.agentName(s.characterId);
  const map = content.mapName(s.mapId);
  return `<li>
    <a class="match-row ${s.won ? 'is-win' : 'is-loss'}" href="#/matches/${encodeURIComponent(s.matchId)}">
      <span class="match-main">
        <span class="match-title">${esc(map)} <span class="muted">· ${esc(agent)}</span></span>
        <span class="match-sub">${resultPill(s.won)} <span class="score">${s.roundsWon}–${s.roundsLost}</span>
          <span class="muted">${timeAgo(s.start)}</span></span>
      </span>
      <span class="match-stats">
        <span class="kda">${s.kills} / ${s.deaths} / ${s.assists}</span>
        <span class="muted">${fixed(s.acs)} ACS</span>
      </span>
      <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
    </a>
  </li>`;
}

export function tierLabel(tier) {
  return `<span class="tier-label">${rankBadge(tier, 'sm')} ${esc(tierName(tier))}</span>`;
}

export function pageHeader(title, sub = '') {
  return `<header class="page-header"><h1>${esc(title)}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</header>`;
}
