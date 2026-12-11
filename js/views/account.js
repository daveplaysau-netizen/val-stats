import { getAccount, isDemo } from '../data/provider.js';
import { getSession, signOut, revokeAccess } from '../auth.js';
import { esc, fmtDateTime } from '../util.js';
import { pageHeader } from './components.js';

export async function render() {
  const account = await getAccount();
  const session = getSession();

  return {
    title: 'Account',
    html: `
${pageHeader('Account')}
<section class="card">
  <dl class="facts">
    <div><dt>Riot ID</dt><dd>${esc(account.gameName)}#${esc(account.tagLine)}</dd></div>
    <div><dt>Connected</dt><dd>${session ? esc(fmtDateTime(session.consentedAt)) : '–'}</dd></div>
    <div><dt>Data shared</dt><dd>Riot ID and your VALORANT match history</dd></div>
    ${isDemo ? '<div><dt>Data source</dt><dd>Sample data (prototype)</dd></div>' : ''}
  </dl>
</section>

<section class="card">
  <h2>Sign out</h2>
  <p class="muted">Ends this session. Your account stays connected for next time.</p>
  <button class="btn btn--ghost" id="sign-out">Sign out</button>
</section>

<section class="card danger">
  <h2>Revoke access and delete data</h2>
  <p class="muted">Disconnects your Riot account from Agent Ledger and deletes everything we hold about you.
    You can connect again later if you change your mind.</p>
  <button class="btn btn--danger" id="revoke">Revoke access</button>
</section>

<p class="muted small">Questions or data requests: <a href="mailto:agentledger.app@gmail.com">agentledger.app@gmail.com</a>.
  See the <a href="#/privacy">Privacy Policy</a>.</p>`,
    mount(el) {
      el.querySelector('#sign-out').addEventListener('click', () => {
        signOut();
        location.hash = '#/';
      });
      el.querySelector('#revoke').addEventListener('click', () => {
        if (!confirm('Revoke access and delete your Agent Ledger data?')) return;
        revokeAccess();
        location.hash = '#/';
      });
    },
  };
}
