# Agent Ledger

A personal, opt-in stats site for VALORANT players. After signing in with Riot, a player sees **only their own** match stats:
- dashboard (rank, win rate, K/D, headshot %, ACS)
- match history with per-match detail
- stats by agent and by map
- rank tier over time

**Status: prototype.** Sign-in is simulated and all data is seeded sample data that matches the Riot API's response shapes. No Riot API calls are made.

Live: https://daveplaysau-netizen.github.io/val-stats/

## What it deliberately doesn't do
- Show other players' names, stats or hidden information. Match detail shows only the signed-in player.
- Use live or in-progress match data.
- Interact with or read from the game client.
- Show anything the official API can't provide. For example, rank is shown as the **tier per match** (`players[].competitiveTier`), not RR.
- Use Riot artwork. Agents and maps appear as text, and rank badges are plain coloured shapes.

## Structure
```
index.html              app shell, header/nav, footer with Riot legal notice
css/styles.css          dark, mobile-first styles
js/app.js               hash router + opt-in gate (signed-out users can only see landing/legal pages)
js/auth.js              sign-in state (mock), with notes on the real RSO flow
js/data/provider.js     the only data module pages use; caching; picks mock or live source
js/data/mock.js         seeded fake data in Riot API shapes
js/data/riot.js         live source stub: calls your backend, which proxies the Riot API
js/data/tiers.js        competitiveTier number → name
js/stats.js             pure stat calculations over raw val-match-v1 JSON
js/charts.js            SVG rank-tier step chart (hover/tap/keyboard tooltip)
js/views/*.js           one file per page
```

## Data sources used (all available to a production key with RSO)
| Function | Riot endpoint |
|---|---|
| `getAccount()` | account-v1 `/riot/account/v1/accounts/me` (RSO access token) |
| `getContent()` | val-content-v1 `/val/content/v1/contents` |
| `getMatchlist(puuid)` | val-match-v1 `/val/match/v1/matchlists/by-puuid/{puuid}` |
| `getMatch(id)` | val-match-v1 `/val/match/v1/matches/{matchId}` |

Stats are computed from these responses: ACS = `stats.score / roundsPlayed`, headshot % = headshots ÷ all hits from `roundResults[].playerStats[].damage[]`, deaths per round = kills where `victim` is the player.

## Switching to real data
1. Build a small backend (for example, a serverless function). It handles the RSO OAuth code exchange, keeps the API key and tokens server-side, and proxies the four routes listed in `js/data/riot.js`. It must only serve the signed-in player's own data.
2. Set `API_BASE` in `js/data/riot.js`.
3. In `js/data/provider.js`, change `import * as source from './mock.js'` to `'./riot.js'`.
4. Replace `completeSignIn()` in `js/auth.js` with the RSO redirect. Its comment describes the flow.
5. The "Demo data" badge and prototype notes hide automatically once the source isn't the mock.

## Run locally
Any static server works, for example `npx serve .`. Then open the printed URL. No build step.

## Legal
Agent Ledger isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.

Contact: agentledger.app@gmail.com
