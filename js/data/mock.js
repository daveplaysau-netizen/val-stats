// Mock data source.
//
// Every function here returns JSON in the SAME SHAPE as the Riot API endpoint it
// stands in for, so js/data/riot.js can replace this file without changing any
// page or stat calculation:
//
//   getAccount()          account-v1      GET /riot/account/v1/accounts/me   (RSO token)
//   getContent()          val-content-v1  GET /val/content/v1/contents
//   getMatchlist(puuid)   val-match-v1    GET /val/match/v1/matchlists/by-puuid/{puuid}
//   getMatch(matchId)     val-match-v1    GET /val/match/v1/matches/{matchId}
//
// Only fields the real API provides are generated. The data is seeded, so the
// same demo player appears on every load.

export const NAME = 'mock';

// ---------- seeded random helpers ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(0x5eed1e);
const ri = (min, max) => min + Math.floor(rand() * (max - min + 1));
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
function weighted(pairs) {
  const total = pairs.reduce((s, [, w]) => s + w, 0);
  let r = rand() * total;
  for (const [v, w] of pairs) { if ((r -= w) <= 0) return v; }
  return pairs[pairs.length - 1][0];
}
function uuid() {
  const h = () => Math.floor(rand() * 16).toString(16);
  const s = (n) => Array.from({ length: n }, h).join('');
  return `${s(8)}-${s(4)}-4${s(3)}-${pick(['8', '9', 'a', 'b'])}${s(3)}-${s(12)}`;
}
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---------- content (val-content-v1 shape) ----------
const AGENT_NAMES = ['Jett', 'Omen', 'Sova', 'Killjoy', 'Reyna', 'Skye', 'Sage', 'Phoenix',
  'Brimstone', 'Cypher', 'Raze', 'Viper', 'Breach', 'Fade', 'Gekko', 'Clove'];
const MAP_DEFS = [
  ['Ascent', '/Game/Maps/Ascent/Ascent'],
  ['Bind', '/Game/Maps/Duality/Duality'],
  ['Haven', '/Game/Maps/Triad/Triad'],
  ['Split', '/Game/Maps/Bonsai/Bonsai'],
  ['Icebox', '/Game/Maps/Port/Port'],
  ['Lotus', '/Game/Maps/Jam/Jam'],
  ['Sunset', '/Game/Maps/Juliett/Juliett'],
];

const CONTENT = {
  version: 'demo-1.0',
  characters: AGENT_NAMES.map((name) => ({ id: uuid(), name, assetName: `${name}_PrimaryAsset` })),
  maps: MAP_DEFS.map(([name, assetPath]) => ({ id: uuid(), name, assetName: assetPath.split('/').pop(), assetPath })),
  acts: [{ id: uuid(), name: 'ACT II', parentId: null, type: 'act', isActive: true }],
};
const SEASON_ID = CONTENT.acts[0].id;
const agent = (name) => CONTENT.characters.find((c) => c.name === name);
const map = (name) => CONTENT.maps.find((m) => m.name === name);

// ---------- the demo player ----------
const ME = { puuid: uuid(), gameName: 'DemoPlayer', tagLine: 'DEMO' };

// How this demo player tends to perform (only used to make the fake data varied).
const AGENT_POOL = [
  // [agent, how often picked, win-rate shift, headshot rate]
  ['Jett', 9, 0.06, 0.27],
  ['Omen', 7, 0.02, 0.22],
  ['Sova', 5, -0.04, 0.2],
  ['Killjoy', 4, 0.05, 0.21],
  ['Reyna', 3, -0.08, 0.26],
  ['Skye', 2, 0.0, 0.19],
];
const MAP_POOL = [
  // [map, how often played, win-rate shift]
  ['Ascent', 7, 0.12], ['Bind', 6, -0.14], ['Haven', 6, 0.04], ['Split', 5, -0.05],
  ['Icebox', 4, 0.0], ['Lotus', 5, 0.06], ['Sunset', 5, -0.02],
];

// ---------- match generation (val-match-v1 shape) ----------
const KILL_SCORE = [110, 100, 90, 80, 70];

function makeHits(damage, hsRate) {
  const hits = Math.max(1, Math.round(damage / ri(30, 45)));
  let headshots = 0;
  for (let i = 0; i < hits; i++) if (rand() < hsRate) headshots++;
  const rest = hits - headshots;
  const legshots = Math.round(rest * (0.04 + rand() * 0.16));
  return { headshots, bodyshots: rest - legshots, legshots };
}

function genRound(roundNum, iWon, myTeam, enemyTeam, enemies, hsRate) {
  const kills = iWon
    ? weighted([[0, 35], [1, 38], [2, 19], [3, 6], [4, 1.5], [5, 0.5]])
    : weighted([[0, 58], [1, 30], [2, 9], [3, 3]]);
  const died = rand() < (iWon ? 0.45 : 0.88);
  const roundTime = ri(45, 95) * 1000;

  const victims = shuffle([...enemies]).slice(0, kills);
  const damage = victims.map((receiver) => {
    const d = ri(90, 150);
    return { receiver, damage: d, ...makeHits(d, hsRate) };
  });
  if (rand() < 0.45) {
    const receiver = pick(enemies);
    const d = ri(15, 90);
    const existing = damage.find((x) => x.receiver === receiver);
    const hits = makeHits(d, hsRate);
    if (existing) {
      existing.damage += d;
      existing.headshots += hits.headshots;
      existing.bodyshots += hits.bodyshots;
      existing.legshots += hits.legshots;
    } else {
      damage.push({ receiver, damage: d, ...hits });
    }
  }

  const killTimes = victims.map(() => ri(5, Math.floor(roundTime / 1000))).sort((a, b) => a - b);
  const myKills = victims.map((victim, i) => ({
    timeSinceRoundStartMillis: killTimes[i] * 1000,
    killer: ME.puuid,
    victim,
    assistants: [],
    finishingDamage: { damageType: 'Weapon', damageItem: '', isSecondaryFireMode: false },
  }));

  const totalDamage = damage.reduce((s, d) => s + d.damage, 0);
  const score = totalDamage
    + victims.reduce((s, _, i) => s + KILL_SCORE[i], 0)
    + (kills > 1 ? (kills - 1) * 50 : 0)
    + ri(0, 30);

  const playerStats = [{ puuid: ME.puuid, kills: myKills, damage, score }];
  if (died) {
    // Deaths appear in the killer's kill list, exactly like the real API.
    playerStats.push({
      puuid: pick(enemies),
      kills: [{
        timeSinceRoundStartMillis: ri(5, Math.floor(roundTime / 1000)) * 1000,
        killer: '', victim: ME.puuid, assistants: [],
        finishingDamage: { damageType: 'Weapon', damageItem: '', isSecondaryFireMode: false },
      }],
      damage: [],
      score: 0,
    });
    playerStats[1].kills[0].killer = playerStats[1].puuid;
  }

  const winningTeam = iWon ? myTeam : enemyTeam;
  return {
    roundNum,
    roundResult: pick(['Eliminated', 'Eliminated', 'Bomb detonated', 'Bomb defused', 'Round timer expired']),
    winningTeam,
    playerStats,
  };
}

function otherPlayer(teamId, tier, usedAgents) {
  const free = CONTENT.characters.filter((c) => !usedAgents.has(c.id));
  const c = pick(free);
  usedAgents.add(c.id);
  return {
    puuid: uuid(),
    teamId,
    characterId: c.id,
    competitiveTier: Math.min(27, Math.max(3, tier + ri(-2, 2))),
    stats: { score: 0, roundsPlayed: 0, kills: ri(6, 25), deaths: ri(8, 22), assists: ri(1, 12) },
  };
}

function buildMatches() {
  const N = 40;
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const times = [];
  let t = now.getTime() - 3 * 3600e3;
  for (let i = 0; i < N; i++) {
    times.push(t);
    t -= ri(1, 30) * 3600e3;
  }
  times.reverse(); // oldest first

  let tier = 10; // Silver 2
  let momentum = 0;
  const matches = [];

  for (let i = 0; i < N; i++) {
    const [agentName, , agentShift, hsRate] = weighted(AGENT_POOL.map((a) => [a, a[1]]));
    const [mapName, , mapShift] = weighted(MAP_POOL.map((m) => [m, m[1]]));
    const won = rand() < Math.min(0.8, Math.max(0.2, 0.47 + i * 0.006 + agentShift + mapShift));

    const overtime = rand() < 0.1;
    const k = ri(0, 1);
    const winRounds = overtime ? 14 + k : 13;
    const loseRounds = overtime ? 12 + k : ri(3, 11);
    const myRounds = won ? winRounds : loseRounds;
    const total = winRounds + loseRounds;

    const seq = shuffle([
      ...Array(winRounds - 1).fill(won),
      ...Array(loseRounds).fill(!won),
    ]);
    seq.push(won); // the winning team takes the final round

    const myTeam = rand() < 0.5 ? 'Red' : 'Blue';
    const enemyTeam = myTeam === 'Red' ? 'Blue' : 'Red';

    const used = new Set([agent(agentName).id]);
    const allies = Array.from({ length: 4 }, () => otherPlayer(myTeam, tier, used));
    const enemyPlayers = Array.from({ length: 5 }, () => otherPlayer(enemyTeam, tier, used));
    const enemies = enemyPlayers.map((p) => p.puuid);

    const roundResults = seq.map((iWon, r) => genRound(r, iWon, myTeam, enemyTeam, enemies, hsRate));

    let kills = 0, deaths = 0, score = 0;
    for (const rr of roundResults) {
      const mine = rr.playerStats.find((p) => p.puuid === ME.puuid);
      kills += mine.kills.length;
      score += mine.score;
      deaths += rr.playerStats.some((p) => p.kills.some((k2) => k2.victim === ME.puuid)) ? 1 : 0;
    }
    const assists = Math.round(total * (0.15 + rand() * 0.2));

    for (const p of [...allies, ...enemyPlayers]) {
      p.stats.roundsPlayed = total;
      p.stats.score = total * ri(130, 280);
    }

    const start = times[i];
    const lengthMs = total * ri(95, 115) * 1000;
    matches.push({
      matchInfo: {
        matchId: uuid(),
        mapId: map(mapName).assetPath,
        gameLengthMillis: lengthMs,
        gameStartMillis: start,
        provisioningFlowId: 'Matchmaking',
        isCompleted: true,
        queueId: 'competitive',
        isRanked: true,
        seasonId: SEASON_ID,
      },
      players: [
        {
          puuid: ME.puuid,
          gameName: ME.gameName,
          tagLine: ME.tagLine,
          teamId: myTeam,
          characterId: agent(agentName).id,
          competitiveTier: tier,
          stats: { score, roundsPlayed: total, kills, deaths, assists, playtimeMillis: lengthMs },
        },
        ...allies,
        ...enemyPlayers,
      ],
      teams: [
        { teamId: myTeam, won, roundsPlayed: total, roundsWon: myRounds, numPoints: myRounds },
        { teamId: enemyTeam, won: !won, roundsPlayed: total, roundsWon: total - myRounds, numPoints: total - myRounds },
      ],
      roundResults,
    });

    // Rank tier moves after a run of results (the demo has no hidden rating).
    momentum += won ? 1 : -1;
    if (momentum >= 3 && tier < 27) { tier++; momentum = 0; }
    if (momentum <= -3 && tier > 3) { tier--; momentum = 0; }
  }
  return matches;
}

const MATCHES = buildMatches();

// ---------- public API (same signatures as riot.js) ----------
const respond = (value) => new Promise((resolve) =>
  setTimeout(() => resolve(structuredClone(value)), 30));

export function getAccount() {
  return respond(ME);
}

export function getContent() {
  return respond(CONTENT);
}

export function getMatchlist(puuid) {
  const history = MATCHES
    .map((m) => ({ matchId: m.matchInfo.matchId, gameStartTimeMillis: m.matchInfo.gameStartMillis, queueId: m.matchInfo.queueId }))
    .reverse();
  return respond({ puuid, history: puuid === ME.puuid ? history : [] });
}

export function getMatch(matchId) {
  const m = MATCHES.find((x) => x.matchInfo.matchId === matchId);
  if (!m) return Promise.reject(Object.assign(new Error('Match not found'), { status: 404 }));
  return respond(m);
}
