import { isSignedIn } from './auth.js';
import { isDemo, getAccount } from './data/provider.js';
import { esc } from './util.js';
import * as landing from './views/landing.js';
import * as signIn from './views/sign-in.js';
import * as dashboard from './views/dashboard.js';
import * as matches from './views/matches.js';
import * as matchDetail from './views/match-detail.js';
import * as agents from './views/agents.js';
import * as maps from './views/maps.js';
import * as rank from './views/rank.js';
import * as account from './views/account.js';
import * as legal from './views/legal.js';

// access: 'guest' = signed-out only, 'public' = anyone, default = signed-in only.
const ROUTES = [
  ['/', landing, 'guest'],
  ['/sign-in', signIn, 'guest'],
  ['/terms', legal.terms, 'public'],
  ['/privacy', legal.privacy, 'public'],
  ['/dashboard', dashboard],
  ['/matches', matches],
  ['/matches/:id', matchDetail],
  ['/agents', agents],
  ['/maps', maps],
  ['/rank', rank],
  ['/account', account],
].map(([pattern, view, access]) => ({
  view,
  access,
  regex: new RegExp(`^${pattern.replace(/:(\w+)/g, '([^/]+)')}$`),
}));

const app = document.getElementById('app');
let renderCount = 0;

async function render() {
  const thisRender = ++renderCount;
  const path = location.hash.replace(/^#/, '').split('?')[0] || '/';
  const route = ROUTES.find((r) => r.regex.test(path));
  const signedIn = isSignedIn();

  // Opt-in gate: no stats are fetched or shown until the player signs in.
  if (!route) return location.replace(signedIn ? '#/dashboard' : '#/');
  if (!route.access && !signedIn) return location.replace('#/');
  if (route.access === 'guest' && signedIn) return location.replace('#/dashboard');

  updateChrome(path, signedIn);
  const params = path.match(route.regex).slice(1).map(decodeURIComponent);

  app.setAttribute('aria-busy', 'true');
  app.innerHTML = '<div class="loading" role="status"><span class="spinner"></span>Loading…</div>';
  let page;
  try {
    page = await route.view.render(...params);
  } catch (err) {
    console.error(err);
    page = {
      title: 'Something went wrong',
      html: `<section class="empty"><h1>Something went wrong</h1><p>${esc(err.message)}</p>
             <p><a class="btn" href="#/dashboard">Back to dashboard</a></p></section>`,
    };
  }
  if (thisRender !== renderCount) return; // the player navigated away meanwhile

  app.innerHTML = page.html;
  app.removeAttribute('aria-busy');
  document.title = page.title ? `${page.title} · Agent Ledger` : 'Agent Ledger';
  page.mount?.(app);
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

function updateChrome(path, signedIn) {
  document.body.classList.toggle('signed-in', signedIn);
  for (const a of document.querySelectorAll('[data-nav]')) {
    const active = path === a.dataset.nav || path.startsWith(`${a.dataset.nav}/`);
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (signedIn) {
    getAccount().then((acc) => {
      document.getElementById('account-name').textContent = `${acc.gameName}#${acc.tagLine}`;
    }).catch(() => {});
  }
}

document.getElementById('demo-badge').hidden = !isDemo;
window.addEventListener('hashchange', render);
render();
