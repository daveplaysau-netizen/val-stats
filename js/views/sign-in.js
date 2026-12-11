// Simulated Riot Sign On consent step. In the live site this is replaced by a
// redirect to Riot's own sign-in page (see js/auth.js); Agent Ledger never asks
// for or handles a Riot password.
import { completeSignIn } from '../auth.js';

export async function render() {
  return {
    title: 'Sign in',
    html: `
<section class="consent card">
  <p class="eyebrow">Simulated sign-in · prototype</p>
  <h1>Connect your Riot account</h1>
  <p class="muted">On the live site, this button takes you to Riot's own sign-in page.
    Agent Ledger never sees your password.</p>

  <h2>Agent Ledger will be able to read</h2>
  <ul class="checklist">
    <li>Your Riot ID (name and tagline)</li>
    <li>Your VALORANT match history and the stats from those matches</li>
  </ul>
  <h2>Agent Ledger will not</h2>
  <ul class="crosslist">
    <li>See your password or payment details</li>
    <li>Show your data to anyone else, or sell it</li>
    <li>Show other players' information or live matches</li>
    <li>Interact with the game client</li>
  </ul>

  <form id="consent-form">
    <label class="check">
      <input type="checkbox" id="consent" required>
      <span>I agree to the <a href="#/terms">Terms of Service</a> and <a href="#/privacy">Privacy Policy</a>,
        and I choose to let Agent Ledger read my own match history to show me my stats.</span>
    </label>
    <div class="actions">
      <a class="btn btn--ghost" href="#/">Cancel</a>
      <button class="btn btn--riot" type="submit" id="authorize" disabled>Allow and continue</button>
    </div>
  </form>
</section>`,
    mount(el) {
      const box = el.querySelector('#consent');
      const btn = el.querySelector('#authorize');
      box.addEventListener('change', () => { btn.disabled = !box.checked; });
      el.querySelector('#consent-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!box.checked) return;
        completeSignIn();
        location.hash = '#/dashboard';
      });
    },
  };
}
