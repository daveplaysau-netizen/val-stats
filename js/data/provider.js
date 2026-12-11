// The only data module the pages use.
// Swap the import below for './riot.js' to switch from demo data to live data.
import * as source from './mock.js';

export const isDemo = source.NAME === 'mock';

const MATCH_LIMIT = 40;
let cache = {};

export function clearCache() {
  cache = {};
}

// Cache a promise, but forget it if it fails so the next call retries.
function cached(key, load) {
  if (!cache[key]) {
    cache[key] = load().catch((err) => { delete cache[key]; throw err; });
  }
  return cache[key];
}

export function getAccount() {
  return cached('account', () => source.getAccount());
}

export function getContent() {
  return cached('content', async () => {
    const raw = await source.getContent();
    const agents = new Map(raw.characters.map((c) => [c.id.toLowerCase(), c.name]));
    const maps = new Map(raw.maps.map((m) => [m.assetPath, m.name]));
    return {
      agentName: (id) => agents.get(String(id).toLowerCase()) ?? 'Unknown agent',
      mapName: (path) => maps.get(path) ?? 'Unknown map',
    };
  });
}

// The signed-in player's recent matches, newest first, as raw val-match-v1 JSON.
export function getMatches() {
  return cached('matches', async () => {
    const account = await getAccount();
    const list = await source.getMatchlist(account.puuid);
    const ids = list.history
      .slice()
      .sort((a, b) => b.gameStartTimeMillis - a.gameStartTimeMillis)
      .slice(0, MATCH_LIMIT)
      .map((h) => h.matchId);

    // Fetch a few at a time to stay friendly to rate limits.
    const out = [];
    for (let i = 0; i < ids.length; i += 5) {
      out.push(...await Promise.all(ids.slice(i, i + 5).map((id) => source.getMatch(id))));
    }
    return out.sort((a, b) => b.matchInfo.gameStartMillis - a.matchInfo.gameStartMillis);
  });
}

export async function getMatch(matchId) {
  const all = await getMatches();
  return all.find((m) => m.matchInfo.matchId === matchId) ?? source.getMatch(matchId);
}
