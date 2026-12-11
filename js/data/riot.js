// Live data source: NOT USED YET.
//
// To switch the site to real data, change the import in js/data/provider.js
// from './mock.js' to './riot.js' and set API_BASE below.
//
// A Riot API key must never be sent to the browser, so this file does not call
// Riot directly. It calls your own small backend (for example a serverless
// function), which:
//   1. Handles the Riot Sign On (RSO) OAuth code exchange and keeps tokens server-side.
//   2. Calls the Riot API with the production key, for the signed-in player only.
//   3. Returns Riot's JSON unchanged, in the same shapes js/data/mock.js produces.
//
// Backend route              Riot endpoint it proxies
// GET /account/me            account-v1      /riot/account/v1/accounts/me  (with the player's RSO access token)
// GET /content               val-content-v1  /val/content/v1/contents
// GET /matchlist/{puuid}     val-match-v1    /val/match/v1/matchlists/by-puuid/{puuid}
// GET /match/{matchId}       val-match-v1    /val/match/v1/matches/{matchId}
//
// The backend should refuse to serve a puuid other than the signed-in player's.

export const NAME = 'riot';

const API_BASE = 'https://YOUR-BACKEND.example.com/api';

async function get(path) {
  const res = await fetch(API_BASE + path, { credentials: 'include' });
  if (!res.ok) throw Object.assign(new Error(`Request failed (${res.status})`), { status: res.status });
  return res.json();
}

export const getAccount = () => get('/account/me');
export const getContent = () => get('/content');
export const getMatchlist = (puuid) => get(`/matchlist/${encodeURIComponent(puuid)}`);
export const getMatch = (matchId) => get(`/match/${encodeURIComponent(matchId)}`);
