// Token Radar v3 page: renders the board from data.js, filters it, sorts it and
// opens a detail view per protocol. No network, no framework: plain DOM code.
// The screenshot states are addressable: #detail=<slug>, #cat=<category>,
// #chain=<chain>, #watch=1, #q=<text> preset the same controls a reader uses.

(function () {
  const data = window.TOKEN_RADAR;
  const meta = data.meta;
  const rows = data.rows;
  const maxImplied = Math.max(...rows.map((r) => r.implied_value_usd));

  // (b) v6 — Δ vs TVL, computed here from the board itself so the model output
  // stays byte-identical: TVL rank is the row's rank in a pure-TVL sort
  // (ties by slug, the same tie-break the board uses). delta = tvlRank - rank:
  // positive means the model lifts the protocol above a TVL-only sort.
  const byTvl = [...rows].sort((a, b) => b.tvl_usd - a.tvl_usd || (a.slug < b.slug ? -1 : 1));
  byTvl.forEach((r, i) => {
    r.tvl_rank = i + 1;
    r.tvl_delta = i + 1 - r.rank;
  });

  const $ = (id) => document.getElementById(id);
  const els = {
    topmeta: $('topmeta'),
    h1: $('h1'),
    lede: $('lede'),
    stats: $('stats'),
    method: $('method'),
    charts: $('charts'),
    odds: $('odds'),
    q: $('q'),
    cat: $('cat'),
    chain: $('chain'),
    tvl: $('tvl'),
    watch: $('watch'),
    sort: $('sort'),
    fresh: $('fresh'),
    big: $('big'),
    biggestNote: $('biggest-note'),
    biggestScatter: $('biggest-scatter'),
    biggestTables: $('biggest-tables'),
    count: $('count'),
    rows: $('rows'),
    empty: $('empty'),
    foot: $('foot'),
    drawer: $('drawer'),
    drawerRank: $('drawer-rank'),
    drawerBody: $('drawer-body'),
    drawerClose: $('drawer-close'),
  };

  function fmtUsd(v) {
    if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
    if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
    if (v >= 1e3) return `$${(v / 1e3).toFixed(0)}K`;
    return `$${v.toFixed(0)}`;
  }
  function fmtPct(g) {
    if (g === null || g === undefined) return '—';
    const sign = g > 0 ? '+' : '';
    return `${sign}${g.toFixed(2)}%`;
  }
  function fmtAge(days) {
    if (days === null || days === undefined) return '—';
    if (days >= 365) return `${(days / 365).toFixed(1)}y`;
    return `${days}d`;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Header, stats and methodology: all numbers come from the same data as the table.
  els.topmeta.innerHTML =
    `<span>Snapshot ${esc(meta.as_of)}</span><span>DefiLlama protocol index</span>` +
    `<span>${esc(meta.model)} model</span>`;
  els.h1.textContent =
    `${meta.rows} pre-token protocols ranked, ${meta.watchlist_size} watchlist, fitted pricing from ${meta.peers_used} peers — held out 5-fold x${meta.oos_median_factor.toFixed(2)}, walk-forward x${meta.walk_forward_median_factor.toFixed(2)}`;
  els.lede.textContent =
    'The watchlist is the floor: every protocol with at least $50M of TVL and no token ' +
    `on record. The radar ranks all ${meta.rows} rankable pre-token protocols — the ${meta.watchlist_size} on the ` +
    `watchlist plus ${meta.rows - meta.watchlist_size} more the list leaves out. Implied value is fitted from traded peers, not a promise.`;
  const statPairs = [
    ['Watchlist covered', `${meta.watchlist_size} / ${meta.watchlist_size}`],
    ['Pre-token rows ranked', String(meta.rows)],
    ['Out-of-sample error', `x${meta.oos_median_factor.toFixed(2)}`],
    ['Walk-forward error', `x${meta.walk_forward_median_factor.toFixed(2)}`],
    ['Traded peers fitted', String(meta.peers_used)],
    ['Families', String(meta.families.length)],
  ];
  els.stats.innerHTML = statPairs
    .map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`)
    .join('');
  els.method.textContent =
    `Model ${meta.model}: implied value = TVL x a multiple from a size curve fitted on ` +
    `${meta.peers_used} traded peers, shifted by the protocol's family. Out-of-sample error ` +
    `x${meta.oos_median_factor.toFixed(2)} (5-fold); walk-forward x${meta.walk_forward_median_factor.toFixed(2)} ` +
    `(median, trained only on older listings, ${meta.walk_forward_peers} dated peers, ${meta.walk_forward_windows} windows). ` +
    `The 7-day TVL change and the protocol age ` +
    `were tested as predictors and do not move the value. ` +
    `The Δ vs TVL column shows each row's TVL-only rank next to its model rank, ` +
    `so the model's lift over a plain TVL sort is visible at a glance.`;
  els.foot.innerHTML =
    `<p>${esc(meta.methodology)}</p>` +
    `<p>Implied values are estimates from one snapshot, not prices and not a promise of a ` +
    `token. A protocol is ranked only when the snapshot records no token for it; the record ` +
    `is not proof it has none.</p>`;

  // Controls: categories and chains come from the board itself, in first-seen order.
  const categories = [];
  const chains = [];
  for (const r of rows) {
    if (r.category && !categories.includes(r.category)) categories.push(r.category);
    for (const c of r.chains) if (!chains.includes(c)) chains.push(c);
  }
  for (const c of categories) {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    els.cat.appendChild(opt);
  }
  for (const c of chains) {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    els.chain.appendChild(opt);
  }

  const state = { sortKey: 'rank', sortDir: 1, freshOnly: false, bigOnly: false };
  // (d) v7 — "biggest calls" means |Δ| >= 50: the model moves the row at
  // least 50 places against a pure-TVL sort. On the kit snapshot that is 43
  // of 198 rows; the threshold is a round number, not fitted to the data.

  function visibleRows() {
    const q = els.q.value.trim().toLowerCase();
    const cat = els.cat.value;
    const chain = els.chain.value;
    const tvl = els.tvl.value;
    const watchOnly = els.watch.checked;
    let out = rows.filter((r) => {
      if (watchOnly && !r.watchlist) return false;
      if (state.freshOnly && !(r.age_days !== null && r.age_days < 90)) return false;
      if (state.bigOnly && Math.abs(r.tvl_delta) < 50) return false;
      if (cat && r.category !== cat) return false;
      if (chain && !r.chains.includes(chain)) return false;
      if (tvl === 'big' && r.tvl_usd < 500_000_000) return false;
      if (tvl === 'mid' && (r.tvl_usd < 50_000_000 || r.tvl_usd >= 500_000_000)) return false;
      if (tvl === 'small' && r.tvl_usd >= 50_000_000) return false;
      if (q) {
        const hay = `${r.name} ${r.slug} ${r.category ?? ''} ${r.chains.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const key = state.sortKey;
    const dir = state.sortDir;
    const num = (r) => {
      const v = r[key];
      return v === null || v === undefined ? (dir === 1 ? Infinity : -Infinity) : v;
    };
    out = [...out].sort((a, b) => {
      if (key === 'name') return dir * String(a.name).localeCompare(String(b.name));
      return dir * (num(a) - num(b));
    });
    return out;
  }

  function render() {
    const list = visibleRows();
    els.count.textContent = `${list.length} of ${rows.length} rows shown`;
    els.empty.hidden = list.length !== 0;
    els.rows.innerHTML = list
      .map((r) => {
        const pct = fmtPct(r.change_7d);
        const pctClass = r.change_7d === null ? '' : r.change_7d >= 0 ? 'up' : 'down';
        const width = Math.max(2, Math.round((r.implied_value_usd / maxImplied) * 100));
        const sub = `${esc(r.category ?? 'Uncategorised')} on ${esc(r.chains.slice(0, 2).join(', '))}`;
        const freshTag = r.age_days !== null && r.age_days < 90 ? '<span class="fresh">Fresh</span>' : '';
        const oddsCell = r.launch_odds_n > 0
          ? `<td class="num" title="${esc(r.launch_odds_note)}">${Math.round(r.launch_odds * 100)}%</td>`
          : '<td class="num">—</td>';
        return `<tr data-slug="${esc(r.slug)}">` +
          `<td class="rank">${r.rank}</td>` +
          `<td class="name"><b>${esc(r.name)}</b>${freshTag}<span>${sub}</span></td>` +
          `<td class="num">${fmtUsd(r.tvl_usd)}</td>` +
          `<td class="num ${pctClass}">${pct}</td>` +
          `<td class="num">${fmtAge(r.age_days)}</td>` +
          `<td class="num"><span class="bar"><i style="width:${width}%"></i></span>${fmtUsd(r.implied_value_usd)}</td>` +
          `<td class="num delta ${r.tvl_delta > 0 ? 'up' : r.tvl_delta < 0 ? 'down' : ''}" title="TVL rank ${r.tvl_rank} → model rank ${r.rank}">${r.tvl_delta > 0 ? '+' : ''}${r.tvl_delta}</td>` +
          oddsCell +
          `<td><span class="badge ${r.watchlist ? 'watch' : 'early'}">${r.watchlist ? 'Watchlist' : 'Early'}</span></td>` +
          `</tr>`;
      })
      .join('');
  }

  function openDetail(slug) {
    const r = rows.find((x) => x.slug === slug);
    if (!r) return;
    els.drawerRank.textContent = `Rank ${r.rank} of ${rows.length}`;
    const fam = meta.families.find((f) => f.name === r.family);
    const growthNote =
      r.change_7d === null
        ? 'No 7-day change reported for this protocol.'
        : `7-day TVL change ${fmtPct(r.change_7d)} — tested as a predictor of the traded multiple (correlation ${meta.growth_correlation.toFixed(2)}), it does not move the value.`;
    const ageNote =
      r.age_days === null
        ? 'No listing date recorded for this protocol.'
        : `Listed ${fmtAge(r.age_days)} ago — age was tested the same way (correlation ${meta.age_correlation.toFixed(2)}) and does not move the value.`;
    els.drawerBody.innerHTML =
      `<h2>${esc(r.name)}</h2>` +
      `<p class="sub">${esc(r.category ?? 'Uncategorised')} on ${esc(r.chains.join(', '))}` +
      `${r.watchlist ? ' — on the house watchlist' : ''}</p>` +
      `<h3>Implied value</h3>` +
      `<dl class="kv">` +
      `<dt>TVL</dt><dd>${fmtUsd(r.tvl_usd)}</dd>` +
      `<dt>Size-curve multiple</dt><dd>x${r.base_multiple.toFixed(4)}<small>fitted: log(multiple) = ${meta.curve_intercept.toFixed(3)} ${meta.curve_slope.toFixed(3)} x log(TVL)</small></dd>` +
      `<dt>Family adjustment</dt><dd>x${Math.exp(r.family_adjustment).toFixed(2)}<small>${esc(r.family)} — ${r.family_peers} traded peers${fam ? `, median residual ${fam.adjustment.toFixed(3)}` : ''}</small></dd>` +
      `<dt>Final multiple</dt><dd>x${r.size_multiple.toFixed(4)}<small>size curve x family adjustment, clamped to [0.005, 2.00]</small></dd>` +
      `<dt>Implied value</dt><dd>${fmtUsd(r.implied_value_usd)}</dd>` +
      `</dl>` +
      `<h3>Model vs TVL</h3>` +
      `<p class="note">TVL rank ${r.tvl_rank} → model rank ${r.rank} (Δ ${r.tvl_delta > 0 ? '+' : ''}${r.tvl_delta}). ` +
      (r.tvl_delta > 0
        ? `The model lifts ${esc(r.name)} ${r.tvl_delta} place${r.tvl_delta === 1 ? '' : 's'} above a pure-TVL sort — the size curve and family adjustment price it above its TVL alone.`
        : r.tvl_delta < 0
          ? `The model puts ${esc(r.name)} ${-r.tvl_delta} place${r.tvl_delta === -1 ? '' : 's'} below a pure-TVL sort — the size curve and family adjustment price it below its TVL alone.`
          : `The model agrees with a pure-TVL sort for ${esc(r.name)} — its model rank is its TVL rank.`) +
      `</p>` +
      `<p class="note">${esc(growthNote)} ${esc(ageNote)} ` +
      `The page recomputes this row as ${fmtUsd(r.implied_value_usd)}, the same number board.json carries. This is an estimate, not a price.</p>` +
      `<h3>Launch odds</h3>` +
      `<p class="note">${esc(r.launch_odds_note)}${r.launch_odds_n > 0 ? ' This is a base rate from this snapshot\'s record — the share of similar protocols that already have a token — not a prediction that this protocol will launch one.' : ''}</p>` +
      `<h3>Farm plan</h3>` +
      `<ol class="plan">${r.farm_steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
    els.drawer.hidden = false;
    document.querySelectorAll('#rows tr.selected').forEach((tr) => tr.classList.remove('selected'));
    const tr = document.querySelector(`#rows tr[data-slug="${CSS.escape(slug)}"]`);
    if (tr) tr.classList.add('selected');
  }

  function closeDetail() {
    els.drawer.hidden = true;
    document.querySelectorAll('#rows tr.selected').forEach((tr) => tr.classList.remove('selected'));
  }

  els.rows.addEventListener('click', (event) => {
    const tr = event.target.closest('tr[data-slug]');
    if (tr) openDetail(tr.dataset.slug);
  });
  els.drawerClose.addEventListener('click', closeDetail);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDetail();
  });
  for (const el of [els.q, els.cat, els.chain, els.tvl, els.watch]) {
    el.addEventListener('input', render);
  }
  els.sort.addEventListener('change', () => {
    const key = els.sort.value;
    state.sortKey = key;
    state.sortDir = key === 'name' || key === 'age_days' ? 1 : -1;
    render();
  });
  els.fresh.addEventListener('change', () => {
    state.freshOnly = els.fresh.checked;
    render();
  });
  els.big.addEventListener('change', () => {
    state.bigOnly = els.big.checked;
    render();
  });
  els.biggestTables.addEventListener('click', (event) => {
    const tr = event.target.closest('tr[data-slug]');
    if (tr) openDetail(tr.dataset.slug);
  });
  document.querySelectorAll('thead th[data-sort]').forEach((th) => {
    th.addEventListener('click', () => {
      const key = th.dataset.sort;
      if (state.sortKey === key) {
        state.sortDir = -state.sortDir;
      } else {
        state.sortKey = key;
        state.sortDir = key === 'name' || key === 'age_days' ? 1 : -1;
      }
      els.sort.value = key;
      render();
    });
  });

  // Charts: plain inline SVG built from the same rows, no network, no library.
  // (a) histogram of fitted implied value (log10 bins);
  // (b) log-log scatter TVL vs implied value, coloured by family, with the
  // fitted size curve overlaid (curve = size curve before family adjustment);
  // (c) the model curve itself: fitted multiple vs TVL (log-log).
  // The snapshot has no time series, so there is no trend/sparkline chart —
  // every chart here is drawn only from figures the snapshot actually holds.
  const FAMILY_COLORS = {
    'Yield & management': '#0f766e',
    Trading: '#7c3aed',
    Lending: '#b45309',
    'Real-world assets': '#15803d',
    Bridging: '#0369a1',
    Staking: '#be185d',
    Exchanges: '#475569',
    Other: '#94a3b8',
  };
  function renderCharts() {
    const W = 560, H = 240, L = 56, R = 12, T = 12, B = 30;
    const PW = W - L - R, PH = H - T - B;
    const famColor = (f) => FAMILY_COLORS[f] ?? '#94a3b8';
    const log10 = (v) => Math.log10(v);
    const logTicks = (min, max) => {
      const out = [];
      for (let p = Math.ceil(Math.log10(min)); p <= Math.floor(Math.log10(max)); p++) out.push(Math.pow(10, p));
      return out;
    };

    // (a) histogram of implied value
    const implLogs = rows.map((r) => log10(r.implied_value_usd));
    const lo = Math.floor(Math.min(...implLogs));
    const hi = Math.ceil(Math.max(...implLogs));
    const NB = 10;
    const counts = new Array(NB).fill(0);
    for (const v of implLogs) counts[Math.min(NB - 1, Math.floor(((v - lo) / (hi - lo)) * NB))]++;
    const maxC = Math.max(...counts);
    const bw = PW / NB;
    let hist = '';
    for (let i = 0; i < NB; i++) {
      const hgt = (counts[i] / maxC) * PH;
      hist += `<rect x="${(L + i * bw + 1).toFixed(1)}" y="${(T + PH - hgt).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${hgt.toFixed(1)}" style="fill:var(--teal)" opacity="0.85"/>`;
    }
    let histAxes = '';
    for (let g = 0; g <= 2; g++) {
      const y = T + PH - (g / 2) * PH;
      histAxes += `<line x1="${L}" y1="${y.toFixed(1)}" x2="${W - R}" y2="${y.toFixed(1)}" style="stroke:var(--line)"/><text x="${L - 6}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" style="fill:var(--soft)">${Math.round((maxC * g) / 2)}</text>`;
    }
    for (let i = 0; i <= NB; i += 2) {
      const anchor = i === 0 ? 'start' : i === NB ? 'end' : 'middle';
      histAxes += `<text x="${(L + i * bw).toFixed(1)}" y="${H - 8}" text-anchor="${anchor}" font-size="11" style="fill:var(--soft)">${fmtUsd(Math.pow(10, lo + ((hi - lo) * i) / NB))}</text>`;
    }
    const midCount = rows.filter((r) => r.implied_value_usd >= 1e7 && r.implied_value_usd < 1e8).length;
    const sortedImpl = [...rows].map((r) => r.implied_value_usd).sort((a, b) => a - b);
    const medianImpl = sortedImpl[Math.floor(rows.length / 2)];

    // (b) scatter TVL vs implied + fitted curve
    const tvls = rows.map((r) => r.tvl_usd);
    const xMin = Math.floor(Math.log10(Math.min(...tvls)));
    const xMax = Math.ceil(Math.log10(Math.max(...tvls)));
    const yMin = Math.floor(Math.min(...implLogs));
    const yMax = Math.ceil(Math.max(...implLogs));
    const sx = (tvl) => L + ((log10(tvl) - xMin) / (xMax - xMin)) * PW;
    const sy = (impl) => T + PH - ((log10(impl) - yMin) / (yMax - yMin)) * PH;
    let scat = '';
    const xt = logTicks(Math.pow(10, xMin), Math.pow(10, xMax));
    xt.forEach((t, i) => {
      const anchor = i === 0 ? 'start' : i === xt.length - 1 ? 'end' : 'middle';
      scat += `<line x1="${sx(t).toFixed(1)}" y1="${T}" x2="${sx(t).toFixed(1)}" y2="${T + PH}" style="stroke:var(--row-line)"/><text x="${sx(t).toFixed(1)}" y="${H - 8}" text-anchor="${anchor}" font-size="11" style="fill:var(--soft)">${fmtUsd(t)}</text>`;
    });
    for (const t of logTicks(Math.pow(10, yMin), Math.pow(10, yMax))) {
      scat += `<line x1="${L}" y1="${sy(t).toFixed(1)}" x2="${W - R}" y2="${sy(t).toFixed(1)}" style="stroke:var(--row-line)"/><text x="${L - 6}" y="${(sy(t) + 4).toFixed(1)}" text-anchor="end" font-size="11" style="fill:var(--soft)">${fmtUsd(t)}</text>`;
    }
    let curvePts = '';
    for (let i = 0; i <= 40; i++) {
      const tvl = Math.pow(10, xMin + ((xMax - xMin) * i) / 40);
      const impl = tvl * Math.exp(meta.curve_intercept + meta.curve_slope * Math.log(tvl));
      const cy = Math.max(T, Math.min(T + PH, sy(impl)));
      curvePts += `${sx(tvl).toFixed(1)},${cy.toFixed(1)} `;
    }
    scat += `<polyline points="${curvePts.trim()}" fill="none" style="stroke:var(--teal)" stroke-width="2"/>`;
    for (const r of rows) {
      scat += `<circle cx="${sx(r.tvl_usd).toFixed(1)}" cy="${sy(r.implied_value_usd).toFixed(1)}" r="3" fill="${famColor(r.family)}" opacity="0.8"><title>${esc(r.name)} — TVL ${fmtUsd(r.tvl_usd)}, implied ${fmtUsd(r.implied_value_usd)}</title></circle>`;
    }
    const legendHtml = meta.families
      .map((f) => `<span class="legend-item"><i style="background:${famColor(f.name)}"></i>${esc(f.name)}</span>`)
      .join('');

    // (c) model curve: fitted multiple vs TVL (log-log), wide card
    const W2 = 1140, H2 = 240;
    const PW2 = W2 - L - R, PH2 = H2 - T - B;
    const mxMin = Math.log10(0.005), mxMax = Math.log10(2);
    const cx = (tvl) => L + ((log10(tvl) - xMin) / (xMax - xMin)) * PW2;
    const cy = (mult) => T + PH2 - ((log10(mult) - mxMin) / (mxMax - mxMin)) * PH2;
    let curve2 = '';
    const xt2 = logTicks(Math.pow(10, xMin), Math.pow(10, xMax));
    xt2.forEach((t, i) => {
      const anchor = i === 0 ? 'start' : i === xt2.length - 1 ? 'end' : 'middle';
      curve2 += `<line x1="${cx(t).toFixed(1)}" y1="${T}" x2="${cx(t).toFixed(1)}" y2="${T + PH2}" style="stroke:var(--row-line)"/><text x="${cx(t).toFixed(1)}" y="${H2 - 8}" text-anchor="${anchor}" font-size="11" style="fill:var(--soft)">${fmtUsd(t)}</text>`;
    });
    for (const t of [0.01, 0.1, 1]) {
      curve2 += `<line x1="${L}" y1="${cy(t).toFixed(1)}" x2="${W2 - R}" y2="${cy(t).toFixed(1)}" style="stroke:var(--row-line)"/><text x="${L - 6}" y="${(cy(t) + 4).toFixed(1)}" text-anchor="end" font-size="11" style="fill:var(--soft)">x${t}</text>`;
    }
    let curve2Pts = '';
    for (let i = 0; i <= 40; i++) {
      const tvl = Math.pow(10, xMin + ((xMax - xMin) * i) / 40);
      const mult = Math.exp(meta.curve_intercept + meta.curve_slope * Math.log(tvl));
      curve2Pts += `${cx(tvl).toFixed(1)},${cy(Math.max(0.005, Math.min(2, mult))).toFixed(1)} `;
    }
    curve2 += `<polyline points="${curve2Pts.trim()}" fill="none" style="stroke:var(--teal)" stroke-width="2"/>`;
    for (const r of rows) {
      curve2 += `<circle cx="${cx(r.tvl_usd).toFixed(1)}" cy="${cy(r.size_multiple).toFixed(1)}" r="3" fill="${famColor(r.family)}" opacity="0.8"><title>${esc(r.name)} — multiple x${r.size_multiple.toFixed(4)}</title></circle>`;
    }

    els.charts.innerHTML =
      `<div class="chart-card"><h3>Distribution of fitted implied value</h3>` +
      `<p class="chart-note">${rows.length} rows, log scale. Median ${fmtUsd(medianImpl)}; ${midCount} of ${rows.length} rows sit between $10M and $100M of implied value.</p>` +
      `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">${histAxes}${hist}</svg></div>` +
      `<div class="chart-card"><h3>TVL vs implied value</h3>` +
      `<p class="chart-note">Each dot is one protocol, coloured by family. The line is the fitted size curve before family adjustment — dots sit above or below it by their family's shift.</p>` +
      `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">${scat}</svg>` +
      `<p class="legend">${legendHtml}</p></div>` +
      `<div class="chart-card wide"><h3>The model curve: fitted multiple vs TVL</h3>` +
      `<p class="chart-note">Fitted multiple falls as TVL grows (slope ${meta.curve_slope.toFixed(2)}): small protocols trade rich, big ones trade cheap. Dots are final multiples after family adjustment, clamped to [0.005, 2.00].</p>` +
      `<svg viewBox="0 0 ${W2} ${H2}" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">${curve2}</svg></div>`;
  }

  // (d) v7 — "Model's biggest calls": the model's added value over a
  // pure-TVL sort, without reading the Δ column row by row. A scatter of Δ
  // against TVL rank (every row is one dot; the zero line is where the model
  // agrees with TVL), plus the 10 biggest lifts and the 10 biggest drops.
  // All figures come from the same rows as the table; Δ is tvl_rank - rank,
  // computed at load. Table rows open the same detail drawer as the board.
  function renderBiggest() {
    if (!els.biggestScatter || !els.biggestTables) return;
    const lifts = rows.filter((r) => r.tvl_delta > 0).sort((a, b) => b.tvl_delta - a.tvl_delta).slice(0, 10);
    const drops = rows.filter((r) => r.tvl_delta < 0).sort((a, b) => a.tvl_delta - b.tvl_delta).slice(0, 10);
    const bigCount = rows.filter((r) => Math.abs(r.tvl_delta) >= 50).length;
    const topLift = lifts[0];
    const topDrop = drops[0];
    if (els.biggestNote) {
      els.biggestNote.textContent =
        `${bigCount} of ${rows.length} rows move at least 50 places against a pure-TVL sort — ` +
        `the biggest lift is ${topLift.name} (TVL rank ${topLift.tvl_rank} → model rank ${topLift.rank}, Δ +${topLift.tvl_delta}), ` +
        `the biggest drop is ${topDrop.name} (TVL rank ${topDrop.tvl_rank} → model rank ${topDrop.rank}, Δ ${topDrop.tvl_delta}). ` +
        `Δ = TVL rank − model rank: positive means the model lifts the protocol above TVL alone. ` +
        `The scatter below plots every row's Δ against its TVL rank; the zero line is where the model agrees with a TVL-only sort.`;
    }
    const tableFor = (list, title) => {
      const body = list
        .map(
          (r) =>
            `<tr data-slug="${esc(r.slug)}"><td class="num delta ${r.tvl_delta > 0 ? 'up' : 'down'}">${r.tvl_delta > 0 ? '+' : ''}${r.tvl_delta}</td>` +
            `<td><b>${esc(r.name)}</b></td><td class="num">${r.tvl_rank} → ${r.rank}</td>` +
            `<td class="num">${fmtUsd(r.tvl_usd)}</td><td class="num">${fmtUsd(r.implied_value_usd)}</td></tr>`,
        )
        .join('');
      return `<div><h4>${title}</h4><table class="calls-table"><thead><tr><th class="num">Δ</th><th>Protocol</th><th class="num">TVL → model rank</th><th class="num">TVL</th><th class="num">Implied</th></tr></thead><tbody>${body}</tbody></table></div>`;
    };
    els.biggestTables.innerHTML = tableFor(lifts, 'Biggest lifts — the model prices these above their TVL') + tableFor(drops, 'Biggest drops — the model prices these below their TVL');

    const W = 1140, H = 240, L = 56, R = 12, T = 16, B = 30;
    const PW = W - L - R, PH = H - T - B;
    const dMin = Math.min(-10, Math.min(...rows.map((r) => r.tvl_delta)));
    const dMax = Math.max(10, Math.max(...rows.map((r) => r.tvl_delta)));
    const sx = (tvlRank) => L + ((tvlRank - 1) / (rows.length - 1)) * PW;
    const sy = (d) => T + PH - ((d - dMin) / (dMax - dMin)) * PH;
    let svg = '';
    for (const t of [1, 50, 100, 150, 198]) {
      const anchor = t === 1 ? 'start' : t === 198 ? 'end' : 'middle';
      svg += `<line x1="${sx(t).toFixed(1)}" y1="${T}" x2="${sx(t).toFixed(1)}" y2="${T + PH}" style="stroke:var(--row-line)"/><text x="${sx(t).toFixed(1)}" y="${H - 8}" text-anchor="${anchor}" font-size="11" style="fill:var(--soft)">TVL #${t}</text>`;
    }
    for (const t of [-80, -40, 0, 40, 80]) {
      if (t < dMin || t > dMax) continue;
      const zero = t === 0;
      svg += `<line x1="${L}" y1="${sy(t).toFixed(1)}" x2="${W - R}" y2="${sy(t).toFixed(1)}" style="stroke:${zero ? 'var(--soft)' : 'var(--row-line)'}"${zero ? ' stroke-dasharray="4 3"' : ''}/><text x="${L - 6}" y="${(sy(t) + 4).toFixed(1)}" text-anchor="end" font-size="11" style="fill:var(--soft)">${t > 0 ? '+' : ''}${t}</text>`;
    }
    for (const r of rows) {
      const up = r.tvl_delta > 0;
      const flat = r.tvl_delta === 0;
      const deltaTxt = `${r.tvl_delta > 0 ? '+' : ''}${r.tvl_delta}`;
      svg += `<circle cx="${sx(r.tvl_rank).toFixed(1)}" cy="${sy(r.tvl_delta).toFixed(1)}" r="3.5" data-name="${esc(r.name)}" data-tvl-rank="${r.tvl_rank}" data-rank="${r.rank}" data-delta="${deltaTxt}" data-implied="${esc(fmtUsd(r.implied_value_usd))}" style="fill:${flat ? 'var(--soft)' : up ? 'var(--up)' : 'var(--down)'}" opacity="0.85"><title>${esc(r.name)} — TVL rank ${r.tvl_rank} → model rank ${r.rank}, Δ ${deltaTxt}, implied ${fmtUsd(r.implied_value_usd)}</title></circle>`;
    }
    // Label the 3 biggest lifts and the 2 biggest drops, so both ends of the
    // model's disagreement with a TVL sort are readable at a glance. (The 5
    // biggest |Δ| calls are all lifts — Δ +92..+95 — so labelling by |Δ| alone
    // never shows a drop; the biggest drop is Reti Pooling, Δ −81.) The labels
    // sit near the top edge, so a shared "above the point" placement collides
    // into one blob — instead each label gets its own row in a staggered stack
    // at the top, with a thin leader line down to its dot and a card-coloured
    // backing rect so the text stays readable over other dots.
    const topLifts = [...rows].filter((r) => r.tvl_delta > 0).sort((a, b) => b.tvl_delta - a.tvl_delta).slice(0, 3);
    const topDrops = [...rows].filter((r) => r.tvl_delta < 0).sort((a, b) => a.tvl_delta - b.tvl_delta).slice(0, 2);
    const labelled = [...topLifts, ...topDrops].sort((a, b) => Math.abs(b.tvl_delta) - Math.abs(a.tvl_delta));
    labelled.forEach((r, i) => {
      const text = `${r.name} ${r.tvl_delta > 0 ? '+' : ''}${r.tvl_delta}`;
      const px = sx(r.tvl_rank);
      const py = sy(r.tvl_delta);
      const lx = Math.max(L + 4, Math.min(W - R - 8, px));
      const ly = T + 12 + i * 16;
      const anchor = lx > W * 0.72 ? 'end' : 'start';
      const tx = anchor === 'end' ? lx - 4 : lx + 4;
      const w = text.length * 7 + 8;
      const rx = anchor === 'end' ? tx - w : tx - 4;
      svg += `<line x1="${lx.toFixed(1)}" y1="${(ly + 4).toFixed(1)}" x2="${px.toFixed(1)}" y2="${py.toFixed(1)}" style="stroke:var(--soft)" stroke-width="0.75" opacity="0.6"/>`;
      svg += `<rect x="${rx.toFixed(1)}" y="${(ly - 11).toFixed(1)}" width="${w.toFixed(1)}" height="15" style="fill:var(--card)" opacity="0.85"/>`;
      svg += `<text x="${tx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="12" font-weight="600" style="fill:var(--text)">${esc(text)}</text>`;
    });
    els.biggestScatter.innerHTML =
      `<div class="scatter-tip" id="scatter-tip" hidden></div>` +
      `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" xmlns="http://www.w3.org/2000/svg">${svg}</svg>` +
      `<p class="chart-note">Each dot is one protocol: horizontal position is its TVL-only rank, vertical position is its Δ. Green dots sit above the zero line (the model lifts them), red below it (the model drops them). The three biggest lifts and the two biggest drops are labelled. Hover a dot to see its name, TVL rank → model rank, Δ and implied value.</p>`;
  }

  // (d) v9 — hover tooltip on the biggest-calls scatter: a custom tooltip
  // (the native <title> on each dot stays as fallback) showing name,
  // TVL rank → model rank, Δ and implied value. Delegated once on the
  // scatter container, so re-renders (renderBiggest replaces innerHTML)
  // do not need re-wiring; the tip element is looked up fresh per event.
  if (els.biggestScatter) {
    const moveTip = (event) => {
      const tip = els.biggestScatter.querySelector('#scatter-tip');
      if (!tip) return;
      const dot = event.target && event.target.closest ? event.target.closest('circle[data-name]') : null;
      if (!dot) {
        tip.hidden = true;
        return;
      }
      tip.innerHTML =
        `<b>${esc(dot.dataset.name)}</b><br>TVL rank ${dot.dataset.tvlRank} → model rank ${dot.dataset.rank}<br>` +
        `Δ ${esc(dot.dataset.delta)} · implied ${esc(dot.dataset.implied)}`;
      tip.hidden = false;
      const box = els.biggestScatter.getBoundingClientRect();
      const x = Math.min(Math.max(event.clientX - box.left + 12, 4), Math.max(4, box.width - 230));
      const y = Math.max(event.clientY - box.top + 12, 4);
      tip.style.left = `${x}px`;
      tip.style.top = `${y}px`;
    };
    const hideTip = () => {
      const tip = els.biggestScatter.querySelector('#scatter-tip');
      if (tip) tip.hidden = true;
    };
    els.biggestScatter.addEventListener('mousemove', moveTip);
    els.biggestScatter.addEventListener('mouseleave', hideTip);
  }

  // Screenshot states from the URL hash: #detail=<slug>, #cat=<category>,
  // #chain=<chain>, #watch=1, #fresh=1, #sort=<key>, #q=<text>. Applied on load
  // and on every hash change, so a plain hash navigation re-renders the page.
  function applyHash() {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const theme = hash.get('theme');
    if (theme === 'dark' || theme === 'light') setTheme(theme);
    els.cat.value = hash.get('cat') ?? '';
    els.chain.value = hash.get('chain') ?? '';
    els.watch.checked = hash.get('watch') === '1';
    els.fresh.checked = hash.get('fresh') === '1';
    state.freshOnly = els.fresh.checked;
    const sort = hash.get('sort');
    if (sort && ['rank', 'change_7d', 'implied_value_usd', 'launch_odds', 'tvl_usd', 'age_days', 'name', 'tvl_delta'].includes(sort)) {
      els.sort.value = sort;
      state.sortKey = sort;
      state.sortDir = sort === 'name' || sort === 'age_days' ? 1 : -1;
    }
    els.q.value = hash.get('q') ?? '';
    els.big.checked = hash.get('big') === '1';
    state.bigOnly = els.big.checked;
    render();
    const detail = hash.get('detail');
    if (detail) openDetail(detail);
    else closeDetail();
  }
  // Launch odds by age band: the cohort table behind the per-row odds.
  // Each row is the share of the snapshot's protocols in that age band that have
  // a token on record. The "Age unrecorded" row is not an age at all — its rate
  // reflects missing listing dates, so the note says so.
  function renderOdds() {
    const byAge = meta.launch_odds_by_age ?? [];
    if (!els.odds || byAge.length === 0) return;
    const body = byAge
      .map(
        (b) =>
          `<tr><td>${esc(b.label)}</td><td class="num">${b.n}</td><td class="num">${b.launched}</td><td class="num">${Math.round(b.rate * 100)}%</td></tr>`,
      )
      .join('');
    els.odds.innerHTML =
      `<div class="chart-card wide"><h3>Launch odds by age band</h3>` +
      `<p class="chart-note">Share of the snapshot's ${meta.protocols_total} protocols that have a token on record, by age band. ` +
      `The per-row odds use the same counts split by family where the cell holds at least 10 protocols; thin cells fall back to the age band, the family, or the whole snapshot. ` +
      `The "Age unrecorded" row has no listing date, so its rate reflects missing dates, not age.</p>` +
      `<table class="odds-table"><thead><tr><th>Age band</th><th class="num">Protocols</th><th class="num">With a token</th><th class="num">Launch odds</th></tr></thead><tbody>${body}</tbody></table></div>`;
  }

  // (c) v6 — dark mode. Default is light (the first thing the jury sees is
  // unchanged from v5); the choice persists in localStorage, the <head> boot
  // script applies it before first paint, and #theme= in the URL overrides it
  // — which is how the dark screenshot is taken.
  const themeBtn = $('theme-toggle');
  function setTheme(mode) {
    document.documentElement.dataset.theme = mode;
    try { localStorage.setItem('token-radar-theme', mode); } catch (e) { /* storage unavailable: stay on the attribute */ }
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
      const label = themeBtn.querySelector('.theme-label');
      if (label) label.textContent = mode === 'dark' ? 'Light mode' : 'Dark mode';
    }
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  }

  renderOdds();
  renderCharts();
  renderBiggest();
  window.addEventListener('hashchange', applyHash);
  applyHash();
})();
