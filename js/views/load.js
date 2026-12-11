// Loads everything the signed-in pages need, as the player's own match summaries.
import { getAccount, getContent, getMatches } from '../data/provider.js';
import { summarize } from '../stats.js';

export async function loadPlayer() {
  const [account, content, matches] = await Promise.all([getAccount(), getContent(), getMatches()]);
  const sums = matches.map((m) => summarize(m, account.puuid)); // newest first
  return { account, content, matches, sums };
}
