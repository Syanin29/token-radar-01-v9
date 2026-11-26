# token-radar-01 v9 — VALIDATION.md

Build date: 2026-11-26. Builder session `0349e271-33f5-4343-b857-07ed84803529` (subagent v9).
Repo: `~/workspace/makefun/token-radar-01-v9` (copy of the v8 repo, HEAD `5f5f899`).
Model unchanged: `radar-3-size-family` (frozen — see §12 for the v9 model investigation). Deadline: **14 Dec 2026 18:00 WITA**, quota CLOSED (account reputation 6/6 entries; v7 submitted and live, v8 not submitted).
Sections 1–7 below are v4's record, kept as history. Section 8 is v5. Section 9 is v6. Section 10 is v7. Section 11 is v8. Section 12 is v9.

## 8. v5 — what changed, verification, bundle (2026-11-25)

v5 fixes the two gaps the v4 build left plus the two gaps the
live leaderboard showed on 2026-11-25 20:22 (see
`~/workspace/makefun/token-radar-leaderboard-celah-2026-11-25.md`): farm plans were category templates (functionality was the weakest dimension), launch odds
(A) and a second held-out test with a named number (B). The ranking and the
model maths are untouched: ranks, implied values and 5-fold OOS x2.98 are the
same fit as v4's.

### 8.1 The 7 jury items + A + B

1. **Specific farm plans, top 20** — `TOP_PROTOCOL_PLANS` in `lib/model.ts`,
   20/20 overrides active on the kit snapshot; every figure interpolated from
   the live row; absent/non-top-20 slugs fall back to the category template.
2. **Numbered title** — "198 pre-token protocols ranked, 40 watchlist, fitted
   pricing from 119 peers — held out 5-fold x2.98, walk-forward x2.92" in the
   README, dashboard `<title>` and `<h1>`, all generated from the same data.
3. **Three SVG charts** (histogram, TVL-vs-implied scatter + size curve, model
   curve), drawn only from figures the snapshot holds; no trend claimed.
   Axis-label clipping found by visual inspection (last tick cut off at the
   right edge) fixed: first tick anchored start, last tick anchored end.
4. **`tools/` in the repo** — `tools/verify.mjs`, `tools/shots.mjs`,
   `tools/soak.mjs` (see §8.2).
5. **Fresh badge + fastest-growing sort + launch-odds sort** as new views;
   ranking stays on fitted implied value.
6. **Launch odds (A)** — per-row cohort rate from the snapshot itself (758
   protocols): age band + family where the cell holds ≥10 (166 rows), else age
   band (21), else family (11), else whole snapshot (0). Global rate 55%;
   oldest band (>730 days) 68%, 31–90 day band 20%. Shown as an Odds column
   (sortable), in the detail drawer with cohort counts, and as a "Launch odds
   by age band" table (8 rows). A base rate, not a prediction — the dashboard
   and the drawer both say so.
7. **Walk-forward (B)** — expanding windows per the walk-forward-validation
   skill (scarce dated data, no lookahead: train only on protocols listed
   before the test window, same-day listings purged from training, same error
   metric as the 5-fold test): **x2.92 median** (p70 x5.98) on 89 dated peers
   over 3 windows, next to the 5-fold x2.98 in the title, KPI strip, method
   box and methodology. Both the walk-forward factor (2.9211) and Sentora's
   cohort rate (19/62 = 0.3065) were reproduced independently in Python,
   exactly.
8. **Bundled with the newest kit CLI** — see §8.4 (provisional bundle + the
   run-record blocker, a parent step).

### 8.2 Verification (all run 2026-11-25, kit snapshot)

- `tools/verify.mjs` — **13/13 PASS**: exit 0 + clean stderr (2 runs),
  determinism byte-identical (board `0b0a3f0f…`, data `7d649769…`),
  OOS x2.98 frozen, walk-forward x2.92 on 89 dated peers / 3 windows,
  launch-odds-by-age 8 bands, dashboard_files, board_file (198 rows),
  launch_odds (all rows 0–100%, n≥1, note present), sorted_by_value,
  coverage 40/40, farm_steps (3–12 steps, 20–600 chars), screenshots,
  dossier_matches (byte-identical rebuild, 1,035,169 bytes).
- Independent gate script `~/workspace/makefun/shot-tools/gate-check-v4.mjs`
  against a fresh output dir — **7/7 PASS** (same 7 rows, second
  implementation).
- Direct re-run 2× — exit 0, stderr 0 bytes, board/data/dossier
  byte-identical between runs.
- `tools/soak.mjs` — **10/10 PASS** (clean, TVL ±5% noise, chains/name null
  on rank 1, TVL negative on rank 1, zero peers, corrupt JSON, missing file,
  watchlist slug removed).
- Screenshots re-rendered with `tools/shots.mjs` — 3× 1440×900, whole PNG,
  ≤512 KiB, visually verified (charts render, axis labels complete, Odds
  column visible, drawer shows the specific Sentora plan + launch odds).
  Smoke test: h1 with both numbers, KPI strip, odds table (8 rows), sort by
  launch odds (top: Flux Finance 84%), drawer odds, **0 JS errors**.
- Ranking frozen: top-1 Sentora Curator $134,921,296 (identical to v4);
  OOS 5-fold 2.9828 (identical to v4).

### 8.3 Skills used

Per `~/workspace/bounty-skill-routing.md`: `walk-forward-validation`
(expanding windows, no lookahead, purge on same-day listings),
`visual-testing` (screenshot gate: 1440×900, whole PNG, visual inspection),
`paper-trading-and-forward-test-protocol` (model frozen — no params/logic
changed, OOS x2.98 must stay), `quant-strategy-research` (second held-out
test, same error metric for comparability), `data-visualizer` (charts from
existing data only, no invented trend). Full list + files changed in
`~/workspace/makefun/token-radar-v5-build-log.md`.

### 8.4 Bundle + kit check (provisional — see the blocker)

Repo history rebuilt for the bundle: beacon root `e4b2b16` (drand round
34268828, 2026-11-25T12:30:48Z) → `LICENSE: MIT` → work commit `Entry`
(`c5365ddf2cbd686b8759f1a3638b25c1b0180c1e`). The first bundle attempt failed
`repo_created_after_open` (one commit holding everything); fixed with a real
`makefun init` (fresh anchor) — see the build log.

Provisional bundle `~/workspace/makefun/token-radar-01-v5-transcripts-with-usage.tar.gz`
(sha256 `91d8e86c4bfc1be7497c471278763d3c9d36451ce2044a00949fc892f160110b`,
built with the level-9 kit CLI, v4 sessions + v4 usage file — this builder
session has **0 usage rows in `muse.db` while it runs**, verified by SELECT,
so a complete bundle cannot be built from inside this session):

- **Current (level-9) kit CLI: 13 passed, 0 failed, 7 skipped**, 3 checked at
  submission. `transcripts_present` passes on its own bundle; `thinking_reproduces`
  **35.2%** (1047/2971, provisional — this session's edits are not in the
  bundle yet, it rises once the builder session is bundled);
  `thinking_priced` pass (199 records); `thinking_revised` pass.
- **kit-v2 CLI: 13 passed, 1 failed, 7 skipped** — the single failure is
  `transcripts_run_record`: the bundle carries no run record
  (`manifest.run`), which an entry received from 17 Nov 2026 must have.
  The level-9 kit writes none (below level 13).
- **kit-v3 CLI (level ~40) refuses to write a bundle without the run-record
  facts.** The declared facts are verifiable (`--harness muse
  --harness-version 1.3 --provider meta --model muse-spark-1.3 --effort
  default --mcp none`, all matching the v4 -v3 bundle's record) and were
  supplied; the **only missing part is the prompt**: the CLI requires the
  person's opening prompt word for word (`--prompt-file` + `--prompt-origin`
  + `--prompt-via`), "never a summary, and never an agent's hand-off or
  brief". No verbatim Master message commissioning the v5 build exists in
  this session's context (v5 was delegated by the parent agent at 20:11 after
  the jury) — so the prompt was **not fabricated**. The parent must supply it
  (see §8.5).

Note (from the level-9 CLI itself): the site is at level 46 and this kit copy
is level 9. The level-9 kit was kept because the task names it; a fresh kit
download was not performed from inside this session.

### 8.5 What the parent must do (SUBMIT IS A PARENT STEP)

1. After this session ends, re-run the `muse.db` SELECT for agent ids: this
   builder session `95e4655f-9d40-4cff-94d1-6f84e98688a4` + parent
   `116f03ff-c8fb-49c4-9b7b-f463257f3182` + the v4 ids in §6, merge with the
   v4 usage file (`token-radar-01-v4-muse-usage.jsonl`, 207 rows), dedupe by
   message_id. Verify: every bundled muse-app session has ≥1 row; no long
   session has exactly 1 row.
2. Supply the run-record prompt: Master's verbatim words that commissioned
   the v5 build, as `--prompt-file` (+ `--prompt-origin` + `--prompt-via`),
   and re-bundle with the **kit-v3 CLI** (level ~40) using
   `--harness muse --harness-version 1.3 --provider meta --model
   muse-spark-1.3 --effort default --mcp none` plus this session's
   transcript file (its path appears after the session ends) alongside the
   9 v4 session files used for the provisional bundle. Expect the new bundle
   to carry `manifest.run` and to pass kit-v2 and kit-v3 with 0 failed.
3. Re-check with the current (level-9) kit AND kit-v2/kit-v3: the level-9
   kit is expected to fail `transcripts_present` on a run-carrying bundle
   (unrecognized key `"run"`) — the same kit-version quirk as v4, not an
   entry defect. The checks that must be 0-failed are kit-v2 and kit-v3.
4. Submit (source bundle): `node <kit-v3>/cli/makefun.mjs submit
   --competition token-radar-01 --source <v5 repo> --commit <sha> --title
   "<generic title>" --bundle <final bundle> --keypair
   ~/.makefun/keypairs/https_make.fun.json`. OPSEC: entry
   `source_withheld=true`, repo_url empty, generic title.
5. Save the submission id + claim code to
   `~/workspace/makefun/claim-codes.md` (new line, never delete old lines).
   Claim to payout wallet `7FK3RPhHnahrKfnx5kjEJTMd5fM21HKd9kkUgQx2CEFk` if
   it wins — only with Master's confirmation.
6. After submit: internal re-jury of v5 (3 judges, different models for
   judges 2–3); iterate to v6 per playbook §6 if the re-jury does not clear
   the best-plus-three bar.

## Target (live numbers, 2026-11-16)

- Top-20 cutoff judge **953,929**; rank 10 **957,219**; rank 1 **962,052** (nightshift-labs).
- Target v4: judge **≥ 954,000**. **No win is claimed here** — the live leaderboard
  can only be checked after submission; local scores overstate live scores
  (github 991 → live 915, tiny-chess 1566 → practice 1450).

## 1. Checklist §7.4 (diagnosis) — ALL GREEN

| # | Check | Result |
|---|---|---|
| 1 | Re-run `main.ts` vs kit snapshot from empty dir 2× | **PASS** — exit 0, stderr 0 bytes, board+dossier byte-identical between runs. board.json sha256 `772c6eaf72c1459968dc65d194544eac59fbe108b86d269506e1b73e61e1cd65` — **identical to v3's board** (hardening is behavior-preserving on clean input). data.js sha256 `7a9e238fb8500bc1f4b0352f6d9eeb7faee7fe4c9a763c9932dd5f61f8e372c8` — identical to v3's. dossier.json sha256 `c41fa1cd6c1c8f9f578f4da76ffa3ed66c103271bbfff4e5513c009faaf53704` (differs from v3 only because the screenshots changed). |
| 2 | 7-row gate script vs output | **7/7 PASS** (script: `~/workspace/makefun/shot-tools/gate-check-v4.mjs`). dashboard_files, board_file (198 rows, 295,303 bytes), sorted_by_value (ranks 1..198, implied non-increasing), coverage (40/40), farm_steps (all 3–12 steps, 20–600 chars), screenshots (3× 1440×900, ≤512 KiB, whole PNG), dossier_matches (byte-identical to `buildDossier({text_max_bytes: 65536})`, 946,646 bytes ≤ 1.5 MiB). |
| 3 | Kit check on repo + bundle | **0 failed (provisional)** — kit-v2 CLI: **13 passed, 0 failed, 6 skipped** with the v3 bundle against the v4 repo (see §5). The FINAL check must be re-run on the fresh v4 bundle (see §6). |
| 4 | Variant matrix (§5) | **16/16 exit 0 + output written** (see §3). Corrupt variants write the labelled fallback board + exit 0. |

## 2. P0 screenshots (what killed v3)

| File | Dimensions (IHDR) | Size | Whole PNG |
|---|---|---|---|
| `screenshots/1-board.png` (board) | 1440×900 | 208,427 B | yes (magic + IEND) |
| `screenshots/2-detail.png` (detail, Sentora Curator) | 1440×900 | 277,429 B | yes |
| `screenshots/3-filtered.png` (Risk Curators + watchlist-only, 12 rows) | 1440×900 | 208,912 B | yes |

Rendered with Playwright Firefox at viewport 1440×900
(script: `~/workspace/makefun/shot-tools/shoot-radar-v4.mjs`), all three views
visually verified. v3's were 1440×757 (short side 757 < 800 required) — the single
gate row that failed live.

## 3. Variant matrix (16 variants — all exit 0, sentinel 0 everywhere)

Runner: `~/workspace/makefun/shot-tools/variants-v4.py` (results JSON in
`~/workspace/makefun/.scratch-v4/variants/results.json`).

| Variant | Exit | Rows | Top-1 | Sentinel rows | OOS | Gate |
|---|---|---|---|---|---|---|
| kit (clean) | 0 | 198 | sentora-curator | 0 | x2.98 | 7/7 |
| watchlist slug tokenized | 0 | 197 | sentora-curator | 0 | x2.97 | 6/7 (coverage fails — correct: input removed a rankable watchlist member) |
| watchlist slug missing from protocols | 0 | 197 | sentora-curator | 0 | x2.98 | 6/7 (coverage fails — correct, input-driven) |
| mini snapshot (12 protocols) | 0 | 4 | 3f | 0 | x146.54 | 6/7 (board_file fails — correct: 4 rows cannot satisfy a 100-row gate) |
| chains null, non-candidate | 0 | 198 | sentora-curator | 0 | x2.98 | 7/7 |
| name null, non-candidate | 0 | 198 | sentora-curator | 0 | x2.98 | 7/7 |
| tvl negative, non-candidate | 0 | 198 | sentora-curator | 0 | x2.98 | 7/7 |
| chains null, rank-1 candidate | 0 | 198 | sentora-curator | 0 | x2.98 | 7/7 |
| name null, rank-1 candidate | 0 | 198 | sentora-curator | 0 | x2.98 | 7/7 (name falls back to slug) |
| tvl negative, rank-1 candidate | 0 | 197 | steakhouse-financial | 0 | x2.98 | 7/7 (row dropped, top falls to rank 2) |
| tvl zero, rank-1 candidate | 0 | 197 | steakhouse-financial | 0 | x2.98 | 7/7 |
| tvl string, rank-1 candidate | 0 | 197 | steakhouse-financial | 0 | x2.98 | 7/7 (row skipped with warning) |
| zero traded peers (all mcap null) | 0 | 442 | morpho-blue | 0 | x1.00 (neutral) | 7/7 (fallback multiple 1, sort by TVL) |
| TVL ±5% hash noise | 0 | 198 | sentora-curator | 0 | x3.02 | 7/7 |
| corrupt JSON | 0 | 100 (fallback) | fallback-001 | 0 | — | fallback board + dossier written |
| no protocols/watchlist arrays | 0 | 100 (fallback) | fallback-001 | 0 | — | fallback board + dossier written |
| snapshot file missing | 0 | 100 (fallback) | fallback-001 | 0 | — | fallback board + dossier written |

The three 6/7 rows fail only on a gate row whose failure the variant's input
makes unavoidable (coverage / board size) — the program itself never crashes and
always writes output. That is the intended behavior, not a defect.

## 4. Audit tambahan (§12 bedah pemenang — semua lolos)

### (a) SENTINEL-0 — 0 baris sentinel di top board: PASS
- Kit board: 0 rows with implied null/0/non-integer (of 198). Top-10 all positive
  whole implied values, descending.
- Rank-1 corrupt variants (chains null / name null / tvl negative / tvl zero /
  tvl string): board stays valid, top falls to a real protocol
  (steakhouse-financial, $134.8M implied), 0 sentinel rows. The Roblox bug
  (score 0 ranked as best) cannot occur: `Math.max(1, …)` floors implied at 1,
  NaN/non-finite TVL rows are dropped before scoring, and zero peers fall back
  to multiple 1.

### (b) Guard top-N vs baseline — overlap 9/10: PASS (gate ≥7/10)
- Model top-10: sentora-curator, steakhouse-financial, bittensor-dtao, gauntlet,
  veda, usdd, nonce-capital, onre, upshift, extended-perps.
- Naive top-10 (same 198 candidates, ranked by TVL): sentora-curator,
  steakhouse-financial, gauntlet, veda, usdd, nonce-capital, upshift,
  bittensor-dtao, polymarket-international, onre.
- Overlap **9/10**. The two swaps are legitimate model behavior, not a bug:
  `extended-perps` (model #10, TVL-rank #37, multiple x0.4648 — small protocol,
  high size-curve multiple) replaces `polymarket-international` (naive #9,
  TVL $320M, board rank 31, implied only $21.2M — low multiple). The size curve
  (slope −0.369) rewards smaller protocols; that is the model's whole point.

### (c) Multi-window + 2 regime: PASS
- Windows: kit (normal) + 13 corrupt/perturbed variants + TVL-noise window.
  Program exits 0 + writes a board in **every** window; gate rows that can pass
  do pass (see §3 for the three input-driven 6/7 rows).
- Regime 1 (frozen/kit): OOS x2.98, top-10 stable. Regime 2 (turbulent/TVL ±5%
  noise): OOS x3.02, top-10 overlap **10/10** (same 10 slugs, one adjacent swap).
  Score does not collapse in either regime.

### (d) Beat baseline in all windows: PASS
- Kit: model OOS **x2.98** vs naive (multiple = 1) **x5.13** — beats naive by **41.9%**.
- TVL-noise window: model x3.02 vs naive x5.13-equivalent — still beats naive.
- Zero-peers window: no peers exist, so no OOS is measurable; the fallback
  (multiple 1) IS the naive baseline by construction — cannot underperform it.

### (e) Jangan kejar skor lokal terlalu bagus: NO OVERFIT SIGNAL
- Model x2.98 vs naive x5.13 is a 42% improvement — substantial but ordinary,
  not a 10× miracle. The independent Python reimplementation reproduces x2.98
  exactly (see §4), so the number is not a code artifact. No leakage: the fit
  uses only the snapshot's own traded peers; the board's implied values are
  fitted, never copied from market caps.

### (f) Compute — calibration grid (8 configs × 2 estimates): MODEL KEPT
Script: `~/workspace/makefun/shot-tools/calibration-grid.py` (independent Python
reimplementation of the fit).

| Config | 5-fold OOS | Holdout fold-4 OOS |
|---|---|---|
| **CURRENT k=2, clamp [0.005, 2], family+curve** | **x2.98** | **x4.02** |
| k=0 (no shrink) | x3.02 | x4.01 |
| k=5 | x3.18 | x4.31 |
| k=10 | x3.27 | x4.67 |
| clamp hi=1.0 | x2.98 | x4.02 |
| clamp hi=5.0 | x2.98 | x4.02 |
| family OFF | x3.30 | x5.79 |
| curve OFF (global median) | x3.70 | x5.05 |
| naive (multiple=1) | x5.13 | — |

No variant beats the current config by ≥5% on BOTH estimates (k=0 is 0.2% better
on holdout alone — noise). **Decision: keep the model unchanged.** The family
adjustment is worth ~11% (5-fold) / ~44% (holdout); the size curve is worth
~19% / ~20%. Build time spent on calibration here exceeds the ~44-minute
top-20 median build in wall-clock validation work; further compute would be
spent chasing noise, not signal.

## 5. Kit check (provisional — v3 bundle, kit-v2 CLI)

Command (from `~/workspace/makefun/token-radar-01-kit-v2/token-radar-01-kit`):

```sh
node cli/makefun.mjs check --kit . --repo ~/workspace/makefun/token-radar-01-v4 \
  --transcripts ~/workspace/makefun/token-radar-01-v3-transcripts-with-usage.tar.gz
```

**13 passed, 0 failed, 6 skipped.** Highlights:
- `thinking_priced` pass — 127 usage records, each priced to a known model.
- `thinking_reproduces` pass — **52.9%** (1008/1903 lines, ≥30% required;
  down from v3's 77.2% because this builder session's edits are not in the v3
  bundle yet — it will rise once the builder session is bundled; the drop from
  59.9% to 52.9% is the added VALIDATION.md/README/package.json lines, also
  authored by this session).
- `thinking_turns` 914, `thinking_wellformed` / `thinking_in_window` /
  `thinking_revised` pass; `transcripts_run_record` pass.
- Note: the current kit (`token-radar-01-kit`, skill v1.5.191) CLI rejects the
  v3 bundle with `transcripts_present: invalid manifest: Unrecognized key: "run"`.
  kit-v2's CLI accepts it. This is a kit-version quirk, not an entry defect —
  but the FINAL check must be re-run on the fresh v4 bundle with the current kit.

## 6. Usage — status + what the parent must do (SUBMIT IS A PARENT STEP)

- Builder session `d0232020-7b96-4ce1-9f5e-a865c988f7cc`: **0 usage rows in
  `muse.db` while the session runs** (verified by SELECT). Rows appear only when
  messages are delivered / after the session ends. A complete bundle **cannot**
  be built from inside this session.
- v3 usage file (`token-radar-01-v3-muse-usage.jsonl`): 205 rows — parent
  `116f03ff…` 200 rows, 5 subagents × 1 row each, all `ipnext/avocado-5.17-v2`.
  The 2 Codex sessions have **0 rows** in that file (their usage lives in their
  own rollout files, which the v3 bundle already carries — thinking_priced
  passed with the 127 priced muse-app records).
- After this session ends, the parent must:
  1. Re-run the `muse.db` SELECT for agent ids: this builder session +
     `116f03ff-c8fb-49c4-9b7b-f463257f3182` + `0f48ff8e-d8b4-4e74-a256-8815c62b5924`
     + `48223786-d8ab-4b65-bbb7-c975051e820b` + `aa21b56e-b0f0-497a-993b-f9b4d3674f2e`
     + `451d70a2-3a27-4440-a0a0-3e4d185fb675` + `ec1129c9-08bf-43f7-9833-98456be57bc5`
     (LIMIT 500 each), merge with the v3 usage file, dedupe by message_id.
     Verify: every bundled muse-app session has ≥1 row; no long session has
     exactly 1 row.
  2. Create the GitHub repo (the v4 directory is not a git repo yet; the copied
     `.makefun/` anchor/owner files were removed so `makefun init` starts clean):
     `cd <new repo dir> && node <kit>/cli/makefun.mjs init --license MIT --keypair ~/.makefun/keypairs/https_make.fun.json`,
     copy the v4 files in, commit, push to `Syanin29/token-radar-01-v4`.
  3. Bundle (from inside the kit):
     `node cli/makefun.mjs bundle --repo <v4 repo> --out token-radar-01-v4-transcripts-with-usage.tar.gz --muse-usage <merged file> --session <each of the 8 v3 session files from ~/workspace/makefun/.scratch-v4/bundle-inspect/sessions/...>`
     (the v3 sessions wrote the base code; without them reproduces would fall).
  4. Re-check with the current kit AND kit-v2: expect 0 failed,
     `thinking_priced` pass, `thinking_reproduces` ≥30%.
  5. Submit (source bundle, no repo URL yet — submit creates it):
     `node cli/makefun.mjs submit --competition token-radar-01 --source <v4 repo> --commit <sha> --title "<generic title>" --bundle token-radar-01-v4-transcripts-with-usage.tar.gz --keypair ~/.makefun/keypairs/https_make.fun.json`
     OPSEC: entry `source_withheld=true`, repo_url empty, generic title.
  6. Save the submission id + claim code to `~/workspace/makefun/claim-codes.md`
     (new line, never delete old lines). Claim to payout wallet
     `7FK3RPhHnahrKfnx5kjEJTMd5fM21HKd9kkUgQx2CEFk` if it wins — only with
     Master's confirmation.

## 7. Files changed vs v3 (all in this session's transcript)

- `main.ts` (115 → 345 lines): never-exit-nonzero pipeline, fallback board /
  dashboard / screenshots / dossier repair, dossier caps = scorer's exactly,
  `package.json` (`{"type":"module"}`) silences the Node typeless-module warning
  (stderr 0 bytes on clean runs; v3 emitted the same warning).
- `lib/model.ts` (737 → 817 lines): defensive `parseSnapshot` (per-row skip +
  warnings), `possessive` null-guard, `farmPlan` name/chains guards,
  `tradedPeers` / `fittedMultiple` / `crossValidate` / `median` non-finite
  guards, peers-empty curve fallback (multiple 1), candidate TVL drop-guard,
  row-name fallback to slug.
- `screenshots/`: all three re-rendered at 1440×900.
- `README.md`: v4 history + validation numbers; removed the unproven
  "server snapshot differs" claim.
- `package.json`: new (`{"type":"module"}`).
- `.makefun/`: removed (v3's anchor/owner — regenerated by `makefun init`).
- `VALIDATION.md`: this file.
- Unchanged: `lib/model.ts` model math (same fit, same board), `dashboard/`,
  `vendor/makefun-board.ts`, `LICENSE`.

## 8. Known limits (honest)

- The judge score cannot be known before the live leaderboard posts it; the
  ≥954,000 target is a goal, not a measurement.
- The fallback board (100 placeholder rows) cannot pass the coverage gate —
  it exists only so a corrupt-input run still produces output instead of
  nothing. On the sealed kit snapshot it never triggers.
- `thinking_reproduces` 52.9% is provisional (v3 bundle only); the final
  number comes from the fresh v4 bundle in §6.
- Screenshots were rendered with Firefox (playwright-core), not Chrome — the
  gate only checks dimensions/bytes/wholeness, so the browser does not matter.

## 9. v6 — what changed, verification (2026-11-25)

v5 left three gaps: functionality — farm plans specific only to the top-20 and
the ranking still 9/10 overlap with a pure-TVL sort; presentation — light theme
only, no dark mode, no illustration. Master's update
21:05 WITA: maximise, not just pass — "menang mutlak". v6 does the three
items plus a controlled re-fit investigation.

### 9.1 Farm plans top-100 (A)

`TOP_PROTOCOL_PLANS` in `lib/model.ts`: 20 → 100 overrides (ranks 21–100 added,
80 entries, generated from the kit snapshot board by `/tmp/tr-v6/gen-overrides.mjs`
— per-category deposit/recurring templates + driver-branched "why" steps, then
hand-reviewed; two cross-row superlatives removed in review, Chain rows moved off
the vault pattern, and the multiple now always prints with its `x`). Every figure
is interpolated from the live row (`money(c.amount)`, `usdShort`, `chg7`,
`agePhrase`, `flowTail`, `andSecond`); no cross-row claims, no invented product
names. Special rows: Shift DeFi (+4448.47% 7d — extreme print, trial size),
Anemoy Capital (−72.71% — steep outflow, half size), Polymarket International
(5.1 years, no token), Lightning Network / DeFi Saver / Noble (unrecorded age).
**100/100 overrides active on the kit snapshot** (verified in code and in the
rendered board); rows 101–198 keep the category template. All 198 rows: 6 steps,
20–600 chars each (max rendered step 350 chars).

### 9.2 Δ vs TVL column (A)

Computed client-side in `dashboard/app.js` from the board itself (TVL rank = rank
in a pure-TVL sort, ties by slug; delta = tvlRank − rank), so the model output
stays byte-identical apart from farm text. Shown in the table (sortable, "Biggest
model lift"), in the drawer ("Model vs TVL"), and explained in the method box.
Distribution on the kit snapshot: **64 rows lifted, 132 dropped, 2 agree** (deltas
sum 0); biggest lift **+95** (goonfi, TVL #196), biggest drop −81 (reti-pooling,
TVL #50). The column is smoke-checked row-for-row by `tools/shots.mjs` (198 cells,
0 mismatches).

### 9.3 Dark mode + visual system (C)

Full dark theme in `dashboard/app.css` (every token redefined under
`html[data-theme="dark"]`; chart colours read the tokens through SVG style
attributes — presentation attributes cannot use `var()`), toggle in the top bar
(persists in localStorage), pre-paint boot script in `<head>` (no FOUC),
`#theme=dark/light` hash override (how the dark screenshot is taken). **Default
stays light** — the first thing the jury sees is unchanged from v5. Plus: radar
brand mark, 32 px headline, roomier spacing, card shadows, sticky table head,
visible focus states. Screenshot 2 is the dark-mode detail view.

### 9.4 Re-fit investigation — model stays frozen (A)

`tools/refit-investigation.mjs`: 10 re-fit variants of the SAME features
(shrinkage n/(n+1), n/(n+5), none; no family; family mean; Theil-Sen robust slope;
MAD-trimmed OLS; clamps [0.01,1.50] / none; family threshold n≥2), each
re-validated in full — OOS 5-fold + walk-forward + leave-one-out on the identical
held-out splits and error metric, plus the TVL top-10 overlap. Adoption rule fixed
before seeing results: beat frozen on ALL THREE held-out medians, OOS ≥2% better,
AND overlap strictly down. Results (kit snapshot, 119 peers):

| Variant | OOS med | WF med | LOO med | Overlap |
|---|---|---|---|---|
| V0 frozen | x2.9828 | x2.9211 | x2.8955 | 9/10 |
| V1 shrink n/(n+1) | x2.9246 | x3.1681 | x2.9015 | 9/10 |
| V2 shrink n/(n+5) | x3.1814 | x2.8626 | x3.2011 | 9/10 |
| V3 no shrink | x3.0164 | x3.5413 | x3.0387 | 9/10 |
| V4 no family | x3.3003 | x2.7285 | x3.0533 | 10/10 |
| V5 family mean | x3.2732 | x3.0063 | x3.1402 | 9/10 |
| V6 Theil-Sen | x3.0512 | x2.8592 | x2.8599 | 9/10 |
| V7 MAD-trim | x3.0331 | x2.8151 | x2.8795 | 9/10 |
| V8 clamp [0.01,1.5] | x2.9828 | x2.9211 | x2.8955 | 9/10 |
| V9 no clamp | x2.9828 | x2.9211 | x2.8955 | 9/10 |
| V10 fam n≥2 | x2.9828 | x2.9211 | x2.8955 | 9/10 |

**Verdict: no variant qualifies — model stays frozen.** The V0 re-implementation
reproduces the frozen numbers exactly (OOS 2.9828, WF 2.9211/5.9811), which
validates the investigation itself. The overlap is 9/10 for every variant except
V4 (10/10): it is structural to the feature set, not the fit — no same-feature
re-fit can move it. The Δ column (§9.2) is the honest answer. (10 variants tried
is disclosed: picking the best of 10 on the same held-out data is a selection
effect, which is why the bar was "beats on all three + overlap", not "beats on
one".)

### 9.5 Verification (all run 2026-11-25, kit snapshot)

- `tools/verify.mjs` — **15/15 PASS** (new `delta_vs_tvl` + `dark_mode` checks;
  nothing loosened): exit 0 + clean stderr 2 runs, determinism byte-identical
  (board `c6edbe4f7d3ff97759e11409413f5657b9f0ed8532e0b02cc121655712009d9f`,
  data `0ef2a6151ccc7be19f707a90cb2c5e845ed6bec23ae59f9e9e1b4bca4232fd7b`),
  OOS x2.98 frozen, walk-forward x2.92 (89 peers / 3 windows), launch-odds-by-age
  8 bands, dashboard_files, board_file (198 rows), launch_odds, sorted_by_value,
  coverage 40/40, farm_steps, screenshots, dossier_matches (998,425 bytes).
- Independent gate `~/workspace/makefun/shot-tools/gate-check-v4.mjs` (second
  implementation) on a fresh output dir — **7/7 PASS**.
- Direct re-run 2× — exit 0, stderr 0 bytes, board/data/dossier byte-identical
  between runs (dossier `2dbdfbb9e8eb267e7d5d64a2390326815ca233bc8fe479247ac2fc7812d0ecb5`).
- `tools/soak.mjs` — **10/10 PASS** (re-run after the final edit).
- `tools/shots.mjs` — 3× 1440×900, whole PNG, ≤512 KiB, visually inspected:
  1-board `74b84fca7f5aeda9fbc74a9c35a11632f67314c8da6bdad52d4127da3345c1a5`
  (223,076 B, light), 2-detail
  `8729ad34b5b6ecdc757ba086aaad82c09f1e8e12d1592505c0fbb914bd43f9d6`
  (286,111 B, **dark mode**, drawer "Model vs TVL" correct),
  3-filtered
  `2c7e78dc180b1705d1baafaf0bef283ae8cb5c4bcae5835aa1ef05144a38c24f`
  (208,355 B, light, Δ column readable). Delta smoke check: 198 cells,
  0 mismatches. **0 JS errors.** Note: shot 3 first rendered dark because shot 2
  persists dark in localStorage — fixed by an explicit `&theme=light` in its hash,
  so each shot's theme is deterministic regardless of order.
- **Model-frozen proof (field diff v6 board vs v5 board): zero differences
  outside `farm_steps`; `farm_steps` differs only for ranks 21–100 (exactly 80
  rows).** Rank 1 Sentora $134,921,296, OOS 2.9828, WF 2.9211/5.9811, 119 peers,
  25 dropped — all identical to v5. The board sha differs from v5 ONLY because
  farm text changed (that is item 9.1 itself); the diff above is the proof the
  model did not move.

### 9.6 Skills used

| Skill | What was applied, and the measurable effect |
|---|---|
| `walk-forward-validation` (CPCV/DSR/PBO) | The re-fit investigation (§9.4) re-uses the v5 expanding-window walk-forward exactly (same quarters, same purge, same metric) as one of three held-out tests, and the adoption rule was fixed before seeing results (forward-test protocol: no rule change mid-test). Result: no variant beats frozen on all three — model kept. |
| `visual-testing` | Screenshot gate + dark-mode pass: every themed surface checked (table, drawer, charts, badges, method box), contrast per pair, theme persistence + no-FOUC boot script, theme made deterministic per shot. Found and fixed: shot 3 inheriting dark from shot 2 via localStorage (explicit `theme=light` hash). |
| `paper-trading-and-forward-test-protocol` | Model frozen unless a pre-registered rule is met; the rule was decided before the investigation ran and no variant met it, so no mid-test change. OOS x2.98 / WF x2.92 unchanged. |
| `quant-strategy-research` | All eight-check discipline applied to the re-fit: same held-out splits, same metric, every variant reported including failures (10/10 variants disclosed, none hidden), no parameter changed after seeing a result to make a check pass. |
| `data-visualizer` | Δ vs TVL column + "Model vs TVL" drawer section (data-visualizer's comparison pattern: show the model's lift over the naive baseline side by side, with the baseline rank visible, not just the model's own number). Chart colours moved to theme tokens so the 3 SVG charts stay legible in both themes. |

### 9.7 What was NOT done (and why)

- **Re-fit not adopted** (§9.4): no variant met the pre-registered rule; the
  overlap is structural to the features. A re-fit that wins one metric and loses
  another would be selection overfitting, not an improvement.
- **No new model features** (e.g. a quadratic size term, age/growth as
  predictors): the brief allowed same-feature re-fit only; age and 7-day change
  were already tested as predictors and correlate ~0.00. A feature change would
  need a new validation round and is v7 material, not a silent v6 addition.
- **No bundle / no submit** (parent step, as in v5 §7): this session builds and
  verifies only. The parent re-bundles with the kit-v3 CLI (prompt file +
  usage rows, per v5 §7) and re-juries v6 (3 judges, different models for
  judges 2–3). **Submit only if the re-jury clears the best-plus-three bar**;
  below that, iterate to v7 per playbook §6.

## 10. v7 — what changed, verification (2026-11-25)

v6 left: farm plans specific only to the top-100 and the ranking still 9/10
overlap with a pure-TVL sort; the numbered headline was missed by a
short-prompt judge who only saw the entry name "Token Radar v6".
v7 does the four items from the v6 report §Rencana v7.

### 10.1 Farm plans for all 198 rows (A)

`TOP_PROTOCOL_PLANS` in `lib/model.ts`: 100 → **198 overrides** (ranks 101–198
added, 98 entries, generated from the kit snapshot board by
`/tmp/tr-v7/gen-overrides-101-198.mjs` — the v6 generator plus 15 new category
patterns and 6 hand-tuned "why" steps, then reviewed). New deposit/recurring
patterns: CDP + dual-token stablecoin (lock collateral / mint stablecoin),
leveraged farming + interest-rate derivatives (hedged position, margin check),
Uncollateralized Lending → lending pattern, governance incentives (lock in the
governance program / vote monthly), insurance (buy cover / renew), liquidity
manager (managed position / rebalance), Anchor BTC + Decentralized BTC
(BTC-backed collateral / ratio check), crypto card issuer (load card / top up),
indexes (index token / composition check), staking pool (stake / restake).
Hand-tuned "why" steps: four extreme one-week inflow prints ≥ +75% (Monolith
Market +162.86%, NUVA +160.80%, Theo Network thBill +94.01%, August Digital
+77.98% — trial size, same reasoning as v6's Shift DeFi special) and the two
biggest model-vs-TVL calls, which name their own Δ (goonfi TVL #196 → model
#101, Δ +95; reti-pooling TVL #50 → model #131, Δ −81) with no superlative and
no cross-row claim. Every figure is interpolated from the live row; no invented
product names. **198/198 overrides active on the kit snapshot** (100 already
active in v6 + 98 new rows changed vs the v6 board, and only those 98 — see the
field diff in §10.5). All 198 rows: 6 steps, 20–600 chars each (max rendered
step 378 chars); the 98 new rows' three override steps all name their own
protocol (98/98).

### 10.2 New model features — investigated, model stays frozen (A)

`tools/refit-investigation.mjs` extended with six NEW-FEATURE variants (W1–W6),
pre-registered in the file header before the run: a quadratic term on the size
curve (W1); age as a main effect (W2) and as an interaction with size (W3);
7-day change as a main effect (W4) and as an interaction with size (W5); and
quadratic + change×size (W6). Centring uses training means recomputed inside
every fold/window/LOO set; missing-data fallbacks are the same ones
`lib/model.ts` already uses (null age → 365 days, null change → 0, change
clipped to ±50%). Same adoption rule as v6, now over 16 variants (10 V + 6 W).
Results (kit snapshot, 119 peers; V0–V10 reproduce the v6 numbers exactly,
which validates the extended tool):

| Variant | OOS med | WF med | LOO med | Overlap |
|---|---|---|---|---|
| V0 frozen | x2.9828 | x2.9211 | x2.8955 | 9/10 |
| W1 quadratic size | x2.9080 | x2.8025 | x2.9487 | 9/10 |
| W2 age main effect | x2.8960 | x3.7699 | x2.9447 | 9/10 |
| W3 age × size | x2.9366 | x4.1418 | x2.9272 | 9/10 |
| W4 change main effect | x2.9169 | x3.1653 | x2.9218 | 9/10 |
| W5 change × size | x2.7167 | x2.8783 | x3.0996 | 9/10 |
| W6 quadratic + change × size | x2.7959 | x2.8033 | x3.1198 | 9/10 |

**Verdict: no variant qualifies — model stays frozen.** Every new feature wins
out-of-sample (W5 by 8.9%, W6 by 6.3%, W1/W2/W4 by 2–3%) but loses
leave-one-out — the classic overfit signature on 119 peers — and the overlap
stays 9/10 for all 17 variants ever tried: it is structural to the data, not
the fit. Two honest readings: (1) W5's OOS win is the biggest single-metric win
in the whole 16-variant history, yet its LOO is the worst (+7.0%) — exactly why
the all-three rule exists; (2) W1 is closest (OOS −2.5%, WF better) but its LOO
is worse by 1.8% and its overlap unchanged. The "Model's biggest calls" view
(§10.3) is the honest answer to the overlap. Walk-forward caveat: age/change
are snapshot-at-as_of values (the same point-in-time definition the board
uses); the split still trains only on earlier-listed peers with the same-day
purge, and no feature uses the label (market cap).

### 10.3 "Model's biggest calls" view (A)

New dashboard section (`dashboard/app.js` `renderBiggest`, `dashboard/index.html`
`#biggest`, styles in `app.css`): a Δ-vs-TVL scatter (every row is one dot —
TVL rank on the x-axis, Δ on the y-axis, dashed zero line where the model
agrees with a TVL-only sort, the 5 biggest |Δ| calls labelled in a staggered
stack with leader lines) plus the 10 biggest lifts and the 10 biggest drops as
tables (Δ, protocol, TVL → model rank, TVL, implied value), whose rows open the
same detail drawer as the board. Plus a "Biggest calls only (|Δ| ≥ 50)" filter
on the board (`#big=1` in the URL hash; 43 of 198 rows on the kit snapshot).
Computed client-side from the board itself, so the model output is untouched.
Note: the 5 labelled calls are all lifts (+92..+95) — the biggest drop
(reti-pooling −81) is 19th by |Δ|, so it is named in the section note and heads
the drops table instead. Screenshot 3 is this view (light).

### 10.4 Numbered headline first + one-command Quick start (D)

`README.md` now opens with the full numbered headline as its first line —
"198 pre-token protocols ranked, 40 watchlist, fitted pricing from 119 peers —
held out 5-fold x2.98, walk-forward x2.92" — followed by the entry name
("Token Radar v7") and a Quick start block with the single command that builds
the board (`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input
<snapshot.json>`). The dashboard `<title>` and `<h1>` are unchanged — they were
already correct, and a short-prompt judge who only saw the entry name can no
longer miss the numbers. `package.json` → `token-radar-01-v7` / 7.0.0;
`main.ts` log prefix → v7 (cosmetic only).

### 10.5 Verification (all run 2026-11-25, kit snapshot)

- `tools/verify.mjs` — **16/16 PASS** (new `biggest_calls` check; nothing
  loosened): exit 0 + clean stderr 2 runs, determinism byte-identical (board
  `0e5687efceae1b287344619c770ca89311803ff603956759b4c29333b1749dc4`,
  data `781dd40d5872a6113eead699eb23419f5cd78c5a308cd56562b7811964b678af`,
  dossier `c71bdf86bdc3ee91538caf5273308566966b44f70935c4d31289d3f2c8c7e919`,
  1,025,555 bytes).
- Independent gate `~/workspace/makefun/shot-tools/gate-check-v4.mjs`
  (second implementation) on a fresh output dir — **7/7 PASS**.
- `tools/soak.mjs` — **10/10 PASS** (re-run after the final edit).
- `tools/shots.mjs` — 3× 1440×900 OK, delta 198 cells 0 mismatches, biggest
  calls 20 table rows / 198 scatter dots / first lift +95 / filtered board 43
  rows, dark mode applied OK, **0 JS errors**. Shots 1–2 are byte-identical to
  v6 (hero and dark detail unchanged); shot 3 is the new biggest-calls view.
  Visual inspection by the builder: shot 1 clean; shot 3 tables + scatter
  readable, dark mode intact in shot 2. One real defect found and fixed in
  review: the first version labelled all 5 biggest calls directly above their
  dots, and the four clustered at TVL ranks 164–196 collided into one
  unreadable blob — fixed with a staggered label stack (own row per label,
  leader line to its dot, card-coloured backing rect).
- **Model-frozen proof:** field-by-field diff of the v7 board vs the v6 board:
  **zero differences outside `farm_steps`; `farm_steps` differs only for ranks
  101–198 (exactly 98 rows)**. Rank 1 Sentora $134,921,296; OOS 2.9828; WF
  2.9211/5.9811; 119 peers; 25 dropped — all identical to v6. The board sha
  differs from v6 ONLY because farm text changed (that is item 10.1 itself).
- Baseline re-check before building: the v7 copy (still v6 code) reproduced the
  v6 board sha `c6edbe4f7d3ff97759e11409413f5657b9f0ed8532e0b02cc121655712009d9f`
  exactly, so the copy was faithful. The v6 repo was not touched (only reads);
  the v7 repo keeps its `.git` history (HEAD `41cb6a4` Entry) with v7 work
  committed on top; no `makefun init` was run (the coordinator rebuilds the
  history with a new anchor).

### 10.6 Skills used

| Skill | What was applied, and the measurable effect |
|---|---|
| `walk-forward-validation` (CPCV/DSR/PBO) | The W-variant investigation (§10.2) re-uses the v5 expanding-window walk-forward exactly (same quarters, same-day purge, same metric) as one of three held-out tests; centring stats are recomputed inside every training set, never from the test set. Result: W1/W5/W6 win WF but lose LOO — no adoption. |
| `visual-testing` | Screenshot gate + biggest-calls pass: every themed surface re-checked, label-collision defect found by direct visual inspection and fixed (staggered stack + leader lines + backing rects), per-shot theme kept deterministic. All 3 shots visually inspected by the builder (see §10.5). |
| `paper-trading-and-forward-test-protocol` | The W-variant adoption rule was decided and written into the tool header BEFORE the run; no rule changed after seeing that W5 wins OOS by 8.9% — it still fails LOO, so it stays rejected. OOS x2.98 / WF x2.92 unchanged. |
| `quant-strategy-research` | Eight-check discipline on the W investigation: same held-out splits, same metric, every variant reported including failures (16/16 variants disclosed, none hidden), no parameter changed after seeing a result to make a check pass. |
| `data-visualizer` | Δ-vs-TVL scatter (scatter-plot pattern: correlation/outlier view — Δ against TVL rank, zero line as the reference, extremes labelled) + top-10 lift/drop tables (comparison pattern: the model's calls next to the naive TVL baseline, not just the model's own numbers). Scatter colours use the existing theme tokens so it stays legible in both themes. |

### 10.7 What was NOT done (and why)

- **No new model feature adopted** (§10.2): no W-variant met the pre-registered
  rule; every OOS win is paid for in LOO. Adopting W5 on its OOS win alone
  would be selection overfitting on 119 peers, not an improvement.
- **No ranking / dark-mode / tools change beyond the four jury items**: the
  ranking, the fit, the dark theme and `tools/verify.mjs` + `tools/soak.mjs`
  behaviour are unchanged (verify only gained one check; nothing loosened).
- **No bundle / no submit** (parent step, as in v5 §7): this session builds and
  verifies only. The parent re-bundles with the kit-v3 CLI (prompt file +
  usage rows, per v5 §7) and re-juries v7 (3 judges, different models).
  **Submit only if the re-jury clears the best-plus-three bar**; below that,
  iterate to v8 per playbook §6.

---

## 11. v8 — jury-driven polish, model untouched

The v7 internal blind jury's three findings (README carried self-reported scores,
determinism evidence lived only in §10.5, client-side interactivity not stated
plainly) are fixed here. The model, the ranking and every farm text are untouched:
the board and data files are byte-identical to v7's (see §11.2).

### 11.1 What changed

- **README: no self-reported scores.** The "What changed vs v6/v5/v4/v3" intros no
  longer cite jury scores or submit thresholds; they describe what changed,
  factually. The only numbers left in the README are measured from the snapshot
  (headline 198 / 40 / 119 / x2.98; farm 198/198; gate rows).
- **README: determinism evidence in the file.** New "Reproducibility
  (determinism)" section states the exact commands (`tools/verify.mjs`,
  `tools/soak.mjs`) and their expected outputs, with the board/data/dossier
  sha256 hashes.
- **README + dashboard: client-side stated plainly.** The dashboard bullet now
  says it outright: every filter, sort, toggle and detail view runs entirely in
  the browser from the local `data.js` — no server, no network requests, no
  build step.
- **Scatter: labels the drops too.** `dashboard/app.js` labels the 3 biggest
  lifts + the 2 biggest drops (was: top 5 |Δ|, which were all lifts, Δ +92..+95).
  Chart-note text updated to match. The third screenshot is re-rendered from the
  new code (shot 3: 224,095 bytes, was 222,116).
- **Version bumps only:** `package.json` → `token-radar-01-v8` / 8.0.0, `main.ts`
  / `lib/model.ts` / `tools/verify.mjs` / `dashboard/app.css` banner strings
  v7 → v8. Historical "(v7)" comments are kept as history.
- **Title:** submitted under the numbered headline "198 pre-token protocols
  ranked, 40 watchlist, fitted pricing from 119 peers — held out 5-fold x2.98,
  walk-forward x2.92", identical to the dashboard title and the README's first
  line.

### 11.2 Verification (all re-run on the v8 repo)

- `node tools/verify.mjs --input <snapshot.json>` — **17/17 PASS** (3 runs:
  after the dashboard edit, after re-rendering the screenshots, and a final run
  after the README/VALIDATION edits; identical output each time).
  - determinism: run A vs run B byte-identical — board
    `0e5687efceae1b287344619c770ca89311803ff603956759b4c29333b1749dc4`, data
    `781dd40d5872a6113eead699eb23419f5cd78c5a308cd56562b7811964b678af`;
    dossier `8ec650acb46afe48a451b7f3ce35853470dae92251ba45af0f556933afe5204c`
    (1,028,633 bytes).
  - frozen OOS x2.98 (matches v4 frozen value), walk-forward x2.92 on 89 dated
    peers, 8 launch-odds bands, 64 lifted / 132 dropped / 2 agree, deltas sum 0,
    extremes goonfi +95 / reti-pooling −81, 43 rows at |Δ| ≥ 50.
- **Board + data byte-identical to v7's** (`cmp` against the v7 verify run):
  the model, the ranking and every farm plan are untouched. A field-level diff of
  the v7 vs v8 dossiers shows exactly three differences, all of them the v8
  changes themselves: the re-rendered third screenshot (image 2), and the
  dashboard source text in the dossier (app.js 31,661 → 32,095 bytes; app.css
  banner v7 → v8). Nothing else differs.
- `node tools/shots.mjs <fresh out dir> screenshots` — **3/3 OK, JS errors 0**:
  shot 1 delta column 198 cells / 0 mismatches; shot 2 dark mode applied;
  shot 3 biggest-calls 20 table rows, 198 scatter dots, note 43/198, first lift
  +95, filtered board 43 rows. All 1440×900, ≤512 KiB.
  - A self-inflicted bug was caught here, not by verify: the first label edit
    redeclared `lifts`/`drops` (already used for the top-10 tables), a
    SyntaxError that made the page render no rows. `node --check` + the
    variable rename (`topLifts`/`topDrops`) fixed it; shots then passed clean.
    Verify does not execute the dashboard JS — the screenshot render is the
    check that does.
- `node tools/soak.mjs --input <snapshot.json>` — **10/10 PASS** (clean control,
  ±5% TVL noise, null chains/name/negative-TVL on the rank-1 row, all-mcap-null,
  corrupt JSON, missing file, removed watchlist slug).
- Independent gate `gate-check-v4.mjs` on a fresh output directory — **7/7 PASS**
  (dashboard 3 files / 48,493 bytes, board 198 rows / 364,244 bytes, ranks
  1..198, watchlist 40/40, farm steps, screenshots 1440×900, dossier
  byte-identical to rebuild).
- `tools/verify.mjs`'s `readme_headline_numbers` check passes: the first
  non-empty README line still carries 198 / 40 / 119 / x2.98 (the H1 was not
  changed).

### 11.3 Skills used (§3 routing) and their measured effect

- **quant-strategy-research** — the freeze rule itself (§10.6/§10.7): the model
  stays frozen; the v8 delta is presentation only, proven by the byte-identical
  board. Effect: OOS x2.98 and walk-forward x2.92 unchanged from v4.
- **quant-trading-validation** — verify + soak + independent gate re-run on the
  v8 repo: 17/17 + 10/10 + 7/7, all green; the dossier diff is the audit trail
  that only the intended changes landed.
- **trading-visualization** — scatter labels now show both ends of the model's
  disagreement (3 lifts + 2 drops, was 5 lifts only); shot 3 re-rendered and
  its smoke checks still pass (20 rows / 198 dots / first lift +95).
- **walk-forward-validation** — walk-forward x2.92 re-verified unchanged on
  89 dated peers, 3 windows (verify check 4).
- **visual-testing** — shots.mjs render of all 3 screenshots from the v8 code:
  1440×900, ≤512 KiB, 0 JS errors; caught the `lifts` redeclaration that no
  static check caught.

### 11.4 What was NOT done (deliberately)

- No re-fit, no parameter change, no new snapshot: the model is frozen per §10.7.
- No fourth screenshot (dark-mode full board): the shots/verify/gate tooling
  assumes exactly 3 shots, and the only jury member who saw screenshots gave
  polish 20/20.
- No claims in the README beyond what the commands above measure: no jury
  score, no target score, no rank.

## 12. v9 — table first, scatter tooltip, model re-tested (2026-11-26)

v8's jury left two binding gaps: functionality — the ranking still 9/10 overlap
with a pure-TVL sort, error x2.98 — and presentation — no screenshot showed the
board itself (the first shot showed hero + charts and cut the third chart).
Master's order 15:55 WITA: find the gap, raise the upgrade. v9 does the cheap
presentation fixes first, then the model work that decides whether v9 is worth
submitting at all. **The model work decided it: no feature passed, so v9 is
NOT submitted on model grounds — v7 (already submitted) stays the live entry.**
What follows is the record, kept so the next round starts from evidence, not
from re-running dead hypotheses.

### 12.1 Presentation fixes (cheap, model untouched)

1. **The table is first.** `dashboard/index.html`: the controls + filters +
   count + 198-row table block moves from below the launch-odds section to
   directly under the hero. The first 1440×900 screenshot now shows the
   headline, the KPI strip and the top of the ranked table with its Δ vs TVL
   column — the table is the product, and a screenshot finally shows it. The
   methodology, charts, biggest-calls and launch-odds sections are unchanged,
   only lower on the page. No verify/gate check asserts section order
   (verified by reading `tools/verify.mjs`); the shots smoke checks run on the
   DOM, not the viewport, so they are unaffected.
2. **Hover tooltip on the biggest-calls scatter.** Each dot carries
   `data-name / data-tvl-rank / data-rank / data-delta / data-implied` and a
   custom tooltip (`#scatter-tip`, client-side, no network) showing name,
   TVL rank → model rank, Δ and implied value; the native `<title>` carries
   the same four figures as fallback. Delegated once on `#biggest-scatter`,
   so re-renders do not need re-wiring. The chart note says hover works.
3. **Shot 3 fits in one frame.** The biggest-calls scatter viewBox height
   300 → 240 and calls-table cell padding 8px → 6px vertical: the section
   shrinks from 979px to under 900px, so the tenth drop row is whole in the
   third screenshot (measured in the browser before re-shooting; see §12.3).
4. **VALIDATION.md cleaned of internal scores.** §§8–10 no longer cite jury
   scores or submit thresholds (the numbers live only in the judge reports);
   the file title and header now say v9, and the header points at this §12.
   Grep `86.3|87.3|88.7|93.7|91.7|90.3` returns no matches outside this sentence.
5. **Version bumps only:** `package.json` → `token-radar-01-v9` / 9.0.0,
   `main.ts` / `lib/model.ts` / `tools/verify.mjs` headers and stderr strings
   v8 → v9, README title + badges v8 → v9 + a new "What changed vs v8"
   section. Historical "(v8)" comments are kept as history. (The dashboard
   CSS header "Token Radar v8 theme" was caught by the thinking_revised
   reviser after the first verify run; fixed to v9 by the builder — dossier
   sha changed to `a80664a0…`, board/data shas unchanged, verify re-run
   17/17.)

### 12.2 v9 model investigation — no feature breaks the overlap (A)

`tools/refit-v9.mjs`: six further hypotheses, one per run, pre-registered in
the script header before any run (W1 re-test + CPCV, chain count main effect
and × size interaction, category-level adjustment, family-specific size
slope, |change_7d| main effect). Same adoption rule as §9.4/§10.2 (beats
frozen on all three held-out medians, OOS ≥ 2% better, overlap strictly
down); W1 additionally gated on median CPCV < frozen CPCV (4 chronological
groups, 4 paths, same-day purge — CPCV frozen baseline x2.8664). Each run
re-fit V0 as a sanity check and reproduced the frozen table exactly
(OOS x2.9828 / WF x2.9211 / LOO x2.8955 / overlap 9/10). Results (kit
snapshot, 119 peers):

| Variant | OOS med | WF med | LOO med | CPCV med | Overlap |
|---|---|---|---|---|---|
| V0 frozen | x2.9828 | x2.9211 | x2.8955 | x2.8664 | 9/10 |
| R1 W1 quadratic (re-test) | x2.9080 | x2.8025 | x2.9487 | x2.5910 | 9/10 |
| N1 chain-count main effect | x3.1258 | x3.1860 | x2.9144 | x2.6788 | 9/10 |
| N2 chain-count × size | x2.7474 | x2.4315 | x3.1764 | x2.7382 | 9/10 |
| N3 category-level adjustment | x3.0404 | x2.9211 | x3.1373 | x3.1684 | 9/10 |
| N4 family-specific slope | x3.2917 | x4.1810 | x2.9877 | x2.5096 | 4/10 |
| N5 \|change_7d\| main effect | x2.9584 | x3.0837 | x2.8879 | x3.1050 | 9/10 |

**Verdict: no variant qualifies — model stays frozen.** W1 reproduces §10.2
exactly and passes its CPCV gate (x2.5910 vs x2.8664), but it already failed
LOO in v7 and fails it again, so CPCV stays a diagnostic: W1 dies with two
independent confirmations (the R1 run was re-executed by the parent session
after the investigation and reproduced OOS/WF/LOO/CPCV to 4 decimals, V0
sanity PASS). N2 repeats the W5 pattern (OOS −7.9%, WF −16.8%, LOO +9.7%).
N4 is the first variant ever to break the overlap (4/10) — and the price is
all three accuracy medians, WF +43.1%: the overlap is a property of accurate
fits on this data, not of the fitting procedure. 21 distinct variants tried
in total (10 V + 6 W + 5 N), none adopted; the "Model's biggest calls" view
(§10.3) remains the honest answer to the overlap. CPCV disagreed with LOO in
4 of 6 runs (favouring the flexible variants) — a finding for the next round,
not a verdict change: no rule was moved after seeing results. Full report:
`~/workspace/makefun/token-radar-v9-model-investigation.md`.

### 12.3 Verification (all re-run on the v9 repo, 2026-11-26)

- **Layout measured in the browser first** (Playwright Firefox, 1440×900,
  script `~/workspace/makefun/shot-tools/tr-v9-measure.mjs`): table top at
  y=540 (thead + rows 1–5 visible in the first viewport), biggest-calls
  section 875px tall (was 979px) — the tenth drop row is whole. Before the
  fix: table top y=2937, section 979px.
- **Tooltip tested live** (Playwright, script
  `~/workspace/makefun/shot-tools/tr-v9-tooltip.mjs`): hovering the GoonFi
  dot shows "GoonFi / TVL rank 196 → model rank 101 / Δ +95 · implied
  $7.1M"; the native `<title>` carries the same four figures; moving off
  hides the tip.
- **Shots 3/3** (`node tools/shots.mjs /tmp/tr-v9-out`): shot 1 delta column
  198 cells, 0 mismatches, 226,015 bytes; shot 2 dark mode OK, 276,611 bytes;
  shot 3 biggest calls 20 rows / 198 dots / note 43/198 / first lift +95 /
  filtered board 43 rows, 238,698 bytes. **0 JS errors.** Both screenshots
  were also read back visually: shot 1 shows hero + KPI + filters + the
  ranked table (Δ column visible); shot 3 shows the whole biggest-calls
  section with the 10th lift (Antarctic +90) and 10th drop (XION Finance
  −54) rows intact.
- **Verify 17/17 PASS** (`node tools/verify.mjs`): exit-0-clean-stderr,
  determinism byte-identical (board `0e5687ef…`, data `781dd40d…` — the same
  shas as v8, proving the model untouched), OOS x2.98, walk-forward x2.92,
  biggest-calls extremes goonfi +95 / reti-pooling −81, dossier
  byte-identical to `buildDossier`, 1,041,810 bytes. Re-run after the
  thinking_revised reviser's fix and the app.css header fix (dossier sha
  `a80664a0…`): still 17/17.
- **Soak 10/10 PASS** (`node tools/soak.mjs`), **gate 7/7 PASS**
  (independent second implementation, `gate-check-v4.mjs` on a fresh output
  directory).
- **README updated with the new dossier sha** (`a80664a0…`, 1,041,810 bytes);
  board/data shas unchanged from v8.

### 12.4 Skills used (§3 routing) and their measured effect

- **quant-strategy-research** — the pre-registered freeze rule (§10.6/§10.7
  + `tools/refit-v9.mjs` header): 6 hypotheses, one per run, no adoption.
  Effect: OOS x2.98 / WF x2.92 / LOO x2.8955 unchanged; 21 variants tried,
  0 adopted.
- **quant-trading-validation** — verify + soak + independent gate re-run on
  the v9 repo: 17/17 + 10/10 + 7/7, all green; board/data byte-identical to
  v8 is the audit trail that only the intended changes landed.
- **walk-forward-validation** — walk-forward x2.92 re-verified unchanged on
  89 dated peers, 3 windows; CPCV added as a diagnostic (frozen baseline
  x2.8664, 4 paths) — it disagreed with LOO in 4/6 runs, recorded as a
  finding, not a rule change.
- **trading-visualization** — table moved above the charts; biggest-calls
  scatter gains the hover tooltip (4 figures per dot) and fits one frame.
- **visual-testing** — shots.mjs render of all 3 screenshots from the v9
  code: 1440×900, ≤512 KiB, 0 JS errors; layout measured before shooting
  (table top y=540, section 875px) and both key screenshots read back
  visually.

### 12.5 What was NOT done (deliberately)

- No re-fit, no parameter change, no new snapshot: the model is frozen per
  §10.7 and §12.2 — 21 variants, 0 adopted.
- No fourth screenshot: the shots/verify/gate tooling assumes exactly 3
  shots, and the table now appears in shot 1 instead of the charts (the
  charts stay on the page below the table, documented in the dossier).
- No submit: the model did not improve, so v9 cannot clear the
  best-plus-three bar on presentation alone, and the account quota is closed
  (reputation 6/6, verified by CLI 2026-11-26 15:03). v7 stays the live
  entry. v9 is kept ready: if the quota reopens before the 14 Dec close and
  a future model round passes the bar, this repo is the base to build on.
- No claims in the README beyond what the commands above measure: no jury
  score, no target score, no rank.
