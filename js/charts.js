// Rank-tier step chart, drawn as SVG. One series (competitive tier per match),
// so it has no legend; the y-axis is labelled with tier names.
import { tierName, tierShort } from './data/tiers.js';
import { esc, fmtDate } from './util.js';

const NS = 'http://www.w3.org/2000/svg';

/**
 * @param {HTMLElement} el   container (gets position: relative)
 * @param {Array<{start:number, tier:number, won:boolean, detail?:string}>} points  oldest first
 * @param {{compact?: boolean}} opts
 */
export function mountRankChart(el, points, opts = {}) {
  if (!points.length) {
    el.innerHTML = '<p class="muted">No competitive matches yet.</p>';
    return;
  }
  const compact = Boolean(opts.compact);
  el.classList.add('chart');
  let selected = null;

  function draw() {
    const W = Math.max(260, el.clientWidth);
    const narrow = W < 520;
    const H = compact ? 72 : narrow ? 230 : 290;
    const m = compact
      ? { t: 8, r: 8, b: 8, l: 8 }
      : { t: 14, r: 14, b: 30, l: narrow ? 58 : 82 };
    const pw = W - m.l - m.r;
    const ph = H - m.t - m.b;

    const tiers = points.map((p) => p.tier);
    const lo = Math.max(0, Math.min(...tiers) - 1);
    const hi = Math.min(27, Math.max(...tiers) + 1);
    const n = points.length;
    const x = (i) => m.l + (n === 1 ? pw / 2 : (i * pw) / (n - 1));
    const y = (t) => m.t + ((hi - t) / (hi - lo || 1)) * ph;

    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('role', 'img');
    const first = points[0], last = points[n - 1];
    svg.setAttribute('aria-label',
      `Rank tier across ${n} matches, from ${tierName(first.tier)} to ${tierName(last.tier)}.`);

    let html = '';
    if (!compact) {
      // Recessive grid + tier labels (every tier; ranges are small).
      const step = hi - lo > 9 ? 3 : 1;
      for (let t = lo; t <= hi; t += step) {
        html += `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/>`;
        html += `<text class="axis" x="${m.l - 8}" y="${y(t)}" text-anchor="end" dominant-baseline="middle">${esc(narrow ? tierShort(t) : tierName(t))}</text>`;
      }
      // A few date ticks along the bottom.
      const ticks = Math.min(n, narrow ? 3 : 5);
      for (let k = 0; k < ticks; k++) {
        const i = ticks === 1 ? 0 : Math.round((k * (n - 1)) / (ticks - 1));
        const anchor = k === 0 ? 'start' : k === ticks - 1 ? 'end' : 'middle';
        html += `<text class="axis" x="${x(i)}" y="${H - 8}" text-anchor="${anchor}">${esc(fmtDate(points[i].start))}</text>`;
      }
    }

    // Step line: tier holds until the match where it changed.
    let d = `M${x(0)},${y(points[0].tier)}`;
    for (let i = 1; i < n; i++) d += `H${x(i)}V${y(points[i].tier)}`;
    html += `<path class="line" d="${d}"/>`;

    // Markers only where the tier changed, plus the latest match.
    points.forEach((p, i) => {
      const changed = i > 0 && p.tier !== points[i - 1].tier;
      if (changed || i === n - 1) {
        html += `<circle class="marker" cx="${x(i)}" cy="${y(p.tier)}" r="${compact ? 3.5 : 4.5}"/>`;
      }
    });

    if (!compact) {
      html += `<line class="crosshair" y1="${m.t}" y2="${H - m.b}" visibility="hidden"/>`;
      html += `<circle class="focus-dot" r="6" visibility="hidden"/>`;
      html += `<rect class="hit" x="${m.l - 10}" y="0" width="${pw + 20}" height="${H}" fill="transparent"/>`;
    }
    svg.innerHTML = html;

    el.replaceChildren(svg);
    if (compact) return;

    const tip = document.createElement('div');
    tip.className = 'chart-tip';
    tip.hidden = true;
    el.append(tip);

    const cross = svg.querySelector('.crosshair');
    const dot = svg.querySelector('.focus-dot');

    function show(i) {
      selected = i;
      const p = points[i];
      cross.setAttribute('x1', x(i));
      cross.setAttribute('x2', x(i));
      cross.setAttribute('visibility', 'visible');
      dot.setAttribute('cx', x(i));
      dot.setAttribute('cy', y(p.tier));
      dot.setAttribute('visibility', 'visible');
      tip.innerHTML = `<strong>${esc(tierName(p.tier))}</strong>
        <span>Match ${i + 1} of ${n} · ${esc(fmtDate(p.start))}</span>
        <span>${p.won ? 'Win' : 'Loss'}${p.detail ? ` · ${esc(p.detail)}` : ''}</span>`;
      tip.hidden = false;
      const tw = tip.offsetWidth;
      const left = Math.min(Math.max(x(i) - tw / 2, 0), W - tw);
      tip.style.left = `${left}px`;
      tip.style.top = `${Math.max(0, y(p.tier) - tip.offsetHeight - 14)}px`;
    }
    function hide() {
      selected = null;
      cross.setAttribute('visibility', 'hidden');
      dot.setAttribute('visibility', 'hidden');
      tip.hidden = true;
    }
    function nearest(evt) {
      const rect = svg.getBoundingClientRect();
      const px = ((evt.clientX - rect.left) / rect.width) * W;
      return Math.round(Math.min(Math.max((px - m.l) / (pw / Math.max(1, n - 1)), 0), n - 1));
    }

    const hit = svg.querySelector('.hit');
    hit.addEventListener('pointermove', (e) => show(nearest(e)));
    hit.addEventListener('pointerdown', (e) => show(nearest(e)));
    hit.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hide(); });

    // Keyboard: focus the chart, then use the arrow keys.
    svg.setAttribute('tabindex', '0');
    svg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const cur = selected ?? (e.key === 'ArrowRight' ? -1 : n);
        show(Math.min(n - 1, Math.max(0, cur + (e.key === 'ArrowRight' ? 1 : -1))));
      } else if (e.key === 'Escape') hide();
    });
    svg.addEventListener('blur', hide);
    if (selected != null) show(selected);
  }

  draw();
  let frame = 0;
  let lastWidth = el.clientWidth;
  const ro = new ResizeObserver(() => {
    if (!el.isConnected) return ro.disconnect();
    if (el.clientWidth === lastWidth) return;
    lastWidth = el.clientWidth;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  });
  ro.observe(el);
}
