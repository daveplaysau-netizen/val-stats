import { isDemo } from '../data/provider.js';

export async function render() {
  return {
    title: '',
    html: `
<section class="hero">
  <p class="eyebrow">Personal stats for VALORANT</p>
  <h1>Your matches, your stats, only when you say so.</h1>
  <p class="lead">Agent Ledger turns your own match history into a clear picture of how you play:
    win rate, K/D, headshot %, combat score, and how your rank has changed. It's broken down by agent and map.</p>
  <a class="btn btn--riot" href="#/sign-in">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a5 5 0 0 1 5 5v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v3h6V7a3 3 0 0 0-3-3z"/></svg>
    Sign in with Riot
  </a>
  ${isDemo ? `<p class="demo-note"><strong>Prototype:</strong> sign-in is simulated and every number shown is sample data.
    No real accounts or Riot API calls are used.</p>` : ''}
</section>

<section class="card optin" aria-labelledby="optin-h">
  <h2 id="optin-h">Opt-in only</h2>
  <p>No stats are shown until you sign in with your Riot account and choose to share your match history.
    You can sign out or revoke access at any time.</p>
  <ul class="checklist">
    <li>Only <strong>your own</strong> matches and stats are shown, to you.</li>
    <li>No other players' names, stats or hidden information are shown.</li>
    <li>No live match data. Only completed matches are shown.</li>
    <li>Nothing runs in, reads from, or changes the game client.</li>
    <li>Your data is never sold or shared.</li>
  </ul>
</section>

<section class="features" aria-label="Features">
  <div class="card feature"><h3>Dashboard</h3><p>Rank, win rate, K/D, headshot % and ACS at a glance.</p></div>
  <div class="card feature"><h3>Match history</h3><p>Every recent match, with round-by-round detail for your own play.</p></div>
  <div class="card feature"><h3>Agents and maps</h3><p>See which agents and maps you win most with.</p></div>
  <div class="card feature"><h3>Rank over time</h3><p>Your competitive tier across recent matches.</p></div>
</section>

<p class="muted center small">By signing in you agree to the <a href="#/terms">Terms of Service</a> and
  <a href="#/privacy">Privacy Policy</a>.</p>`,
  };
}
