const CONTACT = 'agentledger.app@gmail.com';
const UPDATED = '12 December 2026';
const mail = `<a href="mailto:${CONTACT}">${CONTACT}</a>`;

export const terms = {
  async render() {
    return {
      title: 'Terms of Service',
      html: `
<article class="prose card">
  <h1>Terms of Service</h1>
  <p class="muted">Last updated ${UPDATED}</p>

  <h2>1. About Agent Ledger</h2>
  <p>Agent Ledger is a free website that shows VALORANT players statistics about their own matches.
    It is an independent fan project. It isn't endorsed by Riot Games and doesn't reflect the views or
    opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties.</p>

  <h2>2. Opting in</h2>
  <p>Using Agent Ledger is entirely optional. Your stats are only retrieved and shown after you sign in with
    your Riot account through Riot Sign On and agree to share your match history. You can withdraw that
    consent at any time by revoking access on your Account page or by contacting us.</p>

  <h2>3. Your own data only</h2>
  <p>Agent Ledger only shows you your own matches and statistics. It does not show other players' personal
    information, hidden profile data or live match information. It does not interact with, read from, or modify
    the VALORANT game client, and it does not give any in-game advantage.</p>

  <h2>4. Acceptable use</h2>
  <p>You agree not to:</p>
  <ul>
    <li>attempt to access another player's data or account;</li>
    <li>scrape, overload, or interfere with the website or its connection to Riot's services;</li>
    <li>use the website in a way that breaks Riot Games' Terms of Service or any applicable law.</li>
  </ul>

  <h2>5. Accuracy and availability</h2>
  <p>Statistics are calculated from data provided by Riot Games and are offered "as is". We do our best to keep
    them accurate and the site available, but we can't guarantee either. Agent Ledger may change or stop at
    any time, including if access to Riot's API changes.</p>

  <h2>6. Prototype notice</h2>
  <p>The current version is a prototype. Sign-in is simulated and every statistic shown is sample data. No real
    Riot accounts are connected.</p>

  <h2>7. Liability</h2>
  <p>To the extent permitted by law, Agent Ledger is not liable for any loss arising from your use of the
    website. Nothing in these terms limits rights you have under consumer law that cannot be excluded.</p>

  <h2>8. Changes</h2>
  <p>We may update these terms. If the changes are significant, we'll show a notice on the site.
    Continuing to use the site after an update means you accept the new terms.</p>

  <h2>9. Trademarks</h2>
  <p>Riot Games, VALORANT, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</p>

  <h2>10. Contact</h2>
  <p>Questions about these terms: ${mail}</p>
</article>`,
    };
  },
};

export const privacy = {
  async render() {
    return {
      title: 'Privacy Policy',
      html: `
<article class="prose card">
  <h1>Privacy Policy</h1>
  <p class="muted">Last updated ${UPDATED}</p>

  <p class="callout"><strong>In short:</strong> we only read your data after you opt in, we only show it to you,
    and we never sell or share it.</p>

  <h2>What we collect</h2>
  <p>Nothing, until you sign in with Riot and agree to share your data. After that, we receive from Riot Games:</p>
  <ul>
    <li>your Riot ID (game name and tagline) and an account identifier (PUUID);</li>
    <li>your VALORANT match history and the statistics from those matches.</li>
  </ul>
  <p>We never receive your Riot password or payment details. Sign-in happens on Riot's own pages.</p>

  <h2>How we use it</h2>
  <p>Only to calculate and display your personal statistics to you. We don't use your data for advertising
    or profiling, and we don't show it to anyone else.</p>

  <h2>Other players</h2>
  <p>Riot's match data includes the other players in each match. Agent Ledger doesn't display their names, stats,
    or any of their hidden information. Only your own performance is shown.</p>

  <h2>Selling and sharing</h2>
  <p>We do not sell, rent, or share your data with anyone. The only service that receives requests about your
    account is Riot Games, in order to fetch the data you agreed to share.</p>

  <h2>Storage and retention</h2>
  <p>We keep only what is needed to show your stats, for as long as your account is connected. When you revoke
    access, or ask us to delete your data, we delete it. In this prototype, nothing is stored on a server. A sign-in
    flag is kept in your browser's session storage and is cleared when you close the tab or sign out.</p>

  <h2>Cookies and tracking</h2>
  <p>We don't use advertising or analytics trackers. The live site will use a single session cookie to keep you signed in.</p>

  <h2>Your choices</h2>
  <ul>
    <li><strong>Sign out</strong> at any time from the Account page.</li>
    <li><strong>Revoke access</strong> from the Account page to disconnect your Riot account and delete your data.</li>
    <li><strong>Ask us</strong> to access, correct, or delete your data by emailing ${mail}.</li>
  </ul>

  <h2>Changes</h2>
  <p>If we change this policy, we'll update the date above and show a notice on the site for significant changes.</p>

  <h2>Contact</h2>
  <p>${mail}</p>
</article>`,
    };
  },
};
