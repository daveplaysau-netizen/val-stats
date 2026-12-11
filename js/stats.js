// Pure stat calculations over raw val-match-v1 match JSON.
// Nothing here knows whether the data is mock or live.

export function playerIn(match, puuid) {
  return match.players.find((p) => p.puuid === puuid);
}

// One match boiled down to the signed-in player's own numbers.
export function summarize(match, puuid) {
  const me = playerIn(match, puuid);
  const myTeam = match.teams.find((t) => t.teamId === me.teamId);
  const otherTeam = match.teams.find((t) => t.teamId !== me.teamId);

  let damage = 0, headshots = 0, bodyshots = 0, legshots = 0;
  for (const round of match.roundResults ?? []) {
    const mine = round.playerStats.find((p) => p.puuid === puuid);
    for (const d of mine?.damage ?? []) {
      damage += d.damage;
      headshots += d.headshots;
      bodyshots += d.bodyshots;
      legshots += d.legshots;
    }
  }

  const { kills, deaths, assists, score, roundsPlayed } = me.stats;
  return {
    matchId: match.matchInfo.matchId,
    start: match.matchInfo.gameStartMillis,
    lengthMs: match.matchInfo.gameLengthMillis,
    mapId: match.matchInfo.mapId,
    queueId: match.matchInfo.queueId,
    characterId: me.characterId,
    tier: me.competitiveTier,
    won: Boolean(myTeam?.won),
    roundsWon: myTeam?.roundsWon ?? 0,
    roundsLost: otherTeam?.roundsWon ?? 0,
    kills, deaths, assists, score, roundsPlayed,
    damage, headshots, bodyshots, legshots,
    acs: roundsPlayed ? score / roundsPlayed : 0,
    adr: roundsPlayed ? damage / roundsPlayed : 0,
    kd: deaths ? kills / deaths : kills,
    hsPct: ratio(headshots, headshots + bodyshots + legshots),
  };
}

function ratio(a, b) {
  return b ? a / b : 0;
}

// Totals across many match summaries. Averages are weighted by rounds played.
export function aggregate(sums) {
  const t = sums.reduce((acc, s) => {
    acc.games++;
    acc.wins += s.won ? 1 : 0;
    for (const k of ['kills', 'deaths', 'assists', 'score', 'roundsPlayed', 'damage', 'headshots', 'bodyshots', 'legshots']) {
      acc[k] += s[k];
    }
    return acc;
  }, { games: 0, wins: 0, kills: 0, deaths: 0, assists: 0, score: 0, roundsPlayed: 0, damage: 0, headshots: 0, bodyshots: 0, legshots: 0 });

  return {
    ...t,
    losses: t.games - t.wins,
    winRate: ratio(t.wins, t.games),
    kd: t.deaths ? t.kills / t.deaths : t.kills,
    acs: ratio(t.score, t.roundsPlayed),
    adr: ratio(t.damage, t.roundsPlayed),
    hsPct: ratio(t.headshots, t.headshots + t.bodyshots + t.legshots),
    avgKills: ratio(t.kills, t.games),
    avgDeaths: ratio(t.deaths, t.games),
    avgAssists: ratio(t.assists, t.games),
  };
}

// Group summaries by a field (e.g. 'characterId' or 'mapId') and aggregate each group.
export function groupStats(sums, key) {
  const groups = new Map();
  for (const s of sums) {
    if (!groups.has(s[key])) groups.set(s[key], []);
    groups.get(s[key]).push(s);
  }
  return [...groups].map(([id, list]) => ({ id, ...aggregate(list) }));
}

// Round-by-round view for one match, from the player's perspective.
export function roundTimeline(match, puuid) {
  const me = playerIn(match, puuid);
  return (match.roundResults ?? []).map((round) => {
    const mine = round.playerStats.find((p) => p.puuid === puuid);
    return {
      roundNum: round.roundNum,
      won: round.winningTeam === me.teamId,
      result: round.roundResult,
      kills: mine?.kills.length ?? 0,
      damage: (mine?.damage ?? []).reduce((s, d) => s + d.damage, 0),
      died: round.playerStats.some((p) => p.kills.some((k) => k.victim === puuid)),
    };
  });
}
