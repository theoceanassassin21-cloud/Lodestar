# LODESTAR

Single-file personal operating system. Goals, time blocks, soccer/gym logging,
habits, daily log. Everything lives in **`index.html`** — one file, ~4,580 lines,
~330 KB.

Hosted on GitHub Pages. Used mostly on an iPhone.

---

## Hard constraints

These are not preferences. Breaking any of them breaks the product.

1. **One file.** No build step, no bundler, no `npm install`, no external JS/CSS.
   All HTML, CSS and JS live in `index.html`. Exactly one `<style>` block and one
   `<script>` block.
2. **Must stay named `index.html`** at repo root — GitHub Pages serves it directly.
3. **No dependencies.** No CDN links, no frameworks. Plain DOM APIs only.
4. **Storage is `localStorage`.** No server, no database. Optional Supabase sync
   is bolted on for device-to-device transfer only.
5. **Never change, remove or print the sync config.** The committed `index.html`
   holds Mo's live Supabase values (`SYNC_URL`, `SYNC_KEY`, `SYNC_PASS`). This repo
   is what GitHub Pages serves, so blanking them breaks sync on his phone. Leave
   those lines byte-for-byte as they are, and never echo their values in output,
   commit messages or logs.
6. **Mobile matters more than desktop.** The drag-and-drop calendar grid is
   hidden below 600px, so every feature reachable only by dragging needs a
   mobile path too (usually the block sheet).

---

## Layout of `index.html`

```
<!DOCTYPE html>
<html>
  <head>
    <style> … all CSS … </style>
  </head>
  <body>
    … 7 <section class="view"> blocks, one per tab …
    … modal overlays (.modal-bg) …
    <script> … all JS … </script>
  </body>
</html>
```

Views: `view-dash`, `view-goal`, `view-block`, `view-soccer`, `view-journal`,
`view-review`, `view-data`. Switching is `show('<name>')`.

Function naming is by area — the prefix tells you where it lives:

| prefix | area | rough count |
|---|---|---|
| `blk*` | blocks / calendar | 81 |
| `ctx*` | daily log + context engine | 48 |
| `goal*` / `link*` | goals and their links | 31 |
| `review*` | weekly review | 19 |
| `render*` | top-level view renderers | 9 |
| `soc*` | soccer/gym logging | 4 |

The context engine is fenced between `/* ===CTXENGINE_START=== */` and
`/* ===CTXENGINE_END=== */`. Tests extract that region and run it standalone —
**don't remove or rename those markers.**

---

## Storage keys

```js
const KEYS = {
  goals:      'mauro_goals_v3',
  decade:     'mauro_decade_v1',
  habits:     'mauro_habits_v1',
  cats:       'blockos:cats',
  blockGoals: 'blockos:goals',   // retired after reconcile
  sjEntries:  'sj_e4',
  sjGoals:    'sj_g4',
  journal:    'lodestar:journal',
  days:       'lodestar:days',
  lexicon:    'lodestar:lexicon'
};
const WK_PREFIX = 'blockos:wk:';  // + Monday ISO date
```

Read and write go through `read(key)` / `write(key, value)` — JSON in and out.
Never touch `localStorage` directly.

---

## Data models

### Goal
```js
{ id, title, cat, tier, timeline, desc, progress, manualBase,
  checkpoints: [{ id, text, done, link?, manualDone? }],
  completed, incomplete, autoLapsed, created, restoreDays?, link? }
```
`isActive(g)` = `!completed && !incomplete`. `goalTier(g)` maps `timeline`
through `TIMELINE_MAP`. Timelines are `weekly` / `monthly` / `yearly` tiers with
values like `7d`, `30d`, `60d`, `365d` — **a bad timeline value auto-lapses the
goal**, which silently removes it from every list.

### Link
Attaches a goal or milestone to something countable.
```js
{ src: 'soccer' | 'habit' | 'mention' | 'number', target, since,
  keywords?, habitId?, unit?, type? }
```
`since` is compared at **day granularity** via `linkDayStart()`. A link created
at 2:30pm still counts that same day. Don't reintroduce raw timestamp compares.

### Block
```js
{ id, placed, day, start, end, allDay, type, category, goals: [],
  done, priority, label, notes, dur, source, uid?, repeatOf? }
```
- `source`: `'mode'` | `'gcal'` | `'plan'` | `'review'` | `'repeat'`
- `day`: **0 = Monday … 6 = Sunday**. The week is Monday-start everywhere.
  `blkSundayOf(d)` returns the **Monday** (bad name, kept for compatibility).
- `start` / `end` are minutes from midnight. `BLK_DAY_START=300` (5 AM),
  `BLK_DAY_END=1440`, `BLK_SLOT=15`.
- `blockGoalIds(b)` handles both the array and legacy single-goal shapes.

### Day entry (`KEYS.days`)
```js
{ date, momentum, pressure, energy, sleep, context, decisions, friction,
  top3: [], boxes: { goalId: note }, nums: { key: number },
  esurf: [goalId], updated }
```
`esurf` = goals the context engine surfaced that day and that got a note. It is
what lets an unscheduled goal count without a block (see below).

### Soccer / gym entry (`KEYS.sjEntries`)
Types: `game`, `practice`, `training`, `benji`, `gym`, `recovery`.
Gym entries also carry `gymStyle` (`'general'` | `'athletic'`), `splits[]`, `lifts`.
`socVariant(type)` returns `'gymgen'` for general lifting so ratings, protocol
checklist and reflection prompts swap.

---

## Two rules that are easy to break

### 1. Attribution gating
A `mention` link only counts a keyword when **both** hold:
- the keyword appears in **that goal's own note box** (`e.boxes[goalId]`), not
  the shared context field; and
- the goal either **had a block that day** (`goalHadBlockOn`) **or** appears in
  that day's `esurf`.

This exists to stop one day's writing crediting every goal at once. If you find
yourself relaxing it, you're reintroducing a bug.

### 2. The context engine decides what to *ask*, never what to *log*
It scores the day's narrative and surfaces goal boxes. Scoring never advances a
goal. Only typing in a box does.

Scoring, in `ctxScoreLex`:
- strong trigger = 3, weak = 1, context clue = 1, counted once per term
- a blocker near a term negates **that term**, not the whole goal
- **a box only opens on a strong trigger** — circumstantial evidence caps at 2
  (a suggestion chip)
- unknown goals get auto-derived terms from their own title: adjacent
  content-word pairs are strong, single words are weak

Matching is fuzzy (Damerau-Levenshtein, 1 edit at 5+ chars, 2 at 9+) because the
logs are full of typos — `mroning`, `recovvery`, `psuhed`. Tokenising inserts a
`¦` sentinel at clause breaks so negation can't reach across a comma:
`didnt go out, read a book` must not read as *didn't read*.

### 3. "Fill from Claude" merges, never replaces
The daily log has a paste box (`ctxFillFromClaude`). Mo copies a kit
(`ctxFillKit`: active goals, open milestones and habits with their ids and link
keywords), talks through his day with Claude, and pastes back one JSON block.
`ctxApplyFill` then:
- appends text instead of overwriting it, and skips text already present, so
  pasting the same block twice adds nothing;
- treats unsaved typing on screen for that day as existing data;
- resolves names by id, then exact title, then a *unique* partial match. Two
  plausible matches are reported as ambiguous, never guessed;
- adds each noted goal to `esurf` so the note can count without a block;
- ticks a milestone only when the block lists it (linked ones get `manualDone`).

Anything it can't match is listed back to Mo, not dropped silently.

---

## Tests

Node, no framework. Live in `tests/` and read `../index.html` directly.

```bash
./tests/run_all.sh          # every suite
node tests/test_engine.js   # one suite
```

564 assertions across 16 suites. `tests/harness.js` stubs `localStorage`,
`document`, clipboard (`global.__clip.text`) and timers, then `eval`s the
`<script>` block out of `index.html`. `hydrate('hostId')` turns rendered
`innerHTML` into elements `querySelectorAll` can find.

**Add a test for every behaviour change.** Suites are named by area:
`test_core`, `test_engine`, `test_ctxengine`, `test_ctxui`, `test_live`,
`test_import`, `test_impcat`, `test_offgrid`, `test_repeat`, `test_reviewweek`,
`test_goalblock`, `test_goalcopy`, `test_dropdowns`, `test_monthrange`, `test_gym`,
`test_fill`.

---

## Verify before committing

Run all of these. They catch things `node --check` will not.

```bash
# 1. the script block actually parses
node -e "const h=require('fs').readFileSync('index.html','utf8');
  new Function(h.split('<script>')[1].split('</script>')[0]);
  console.log('compiles')"

# 2. no duplicate function definitions (silent shadowing)
grep -oE 'function [a-zA-Z_]+\(' index.html | sort | uniq -d

# 3. exactly one of each structural tag
for t in '<!DOCTYPE' '<html' '</html>' '<script>' '</script>' \
         '<style>' '</style>' '<body' '</body>'; do
  printf '%s %s\n' "$(grep -c -- "$t" index.html)" "$t"; done

# 4. sync config untouched (must print nothing)
git diff HEAD -- index.html | grep -E '^[-+]const SYNC_'

# 5. no JS escape sequences leaked into raw HTML
python3 -c "import re;h=open('index.html').read();
  print(re.findall(r'\\\\u[0-9a-fA-F]{4}', h.split('<script>')[0]))"   # must be []

# 6. the suites
./tests/run_all.sh
```

---

## Bugs this codebase has actually had

Read these before writing a patch — the same shapes keep recurring.

**A `<select>` whose stored value has no matching `<option>` silently shows the
first option, and saving adopts it.** This has bitten three times: imported
events showing category "Coaching", a 10:20 class end time showing as 5 AM (620
minutes is off the 15-minute grid), and a 50-minute duration rounding to the
hour. Any time you build option lists, make sure the current value is
representable — and include an explicit "none" option where empty is legal.

**Calendar import must merge, never replace.** A partial paste once wiped a whole
week, destroying goal links and completion state. `blkImpMatch` matches on
`uid`, then title+day+start, then title+day, then unique-title-in-week. On a
match the calendar owns day/start/end/label; the user keeps goals, done, notes,
priority, category. Nothing is ever deleted by an import.

**Compile checks don't catch wrong identifiers in template strings.** A render
function shipped referencing an out-of-scope variable and compiled fine. Run a
render smoke test after touching any renderer.

**HTML escaping.** Use `esc()` on anything user-typed going into markup. Note
that `&` becomes `&amp;`, so tests asserting on rendered output must expect that.

---

## Deploy

GitHub Pages serves `main` directly. **Committing to `main` is deploying** —
changes are live on Mo's phone about two minutes later. Mo has asked for
changes to go straight to `main`, so only commit once every verification step
above passes.

1. Edit `index.html` in the repo.
2. Commit **once** and wait ~2 minutes. Pages builds in a single concurrency
   group, so a second commit **cancels** the first build. A red ✗ usually means
   *cancelled*, not failed — re-committing makes it worse.
3. Check the newest Actions run; the timestamp under Settings → Pages is truth.
4. Cache-bust with `?v=2` if the browser serves a stale copy.

---

## Style

- Plain functions, no classes, no modules.
- Comments explain *why*, especially where a rule looks arbitrary — most of them
  encode a bug that already happened once.
- Keep CSS in the single `<style>` block, grouped near related rules.
- `soctoast(msg)` for user feedback. Report what actually happened with counts
  ("Import merged · 1 added · 3 updated"), not a generic "Done".
- Never invent data. If a value can't be derived honestly — a block category, a
  duration, a goal mapping — leave it empty rather than guessing.
