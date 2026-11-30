'use strict';
/* Garden Stones — headless test suite (pure engine + UI boot).
   Run: node gardenstones.test.js */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
/* The page now carries more than one script block (store module + game).
   Pick the block that exports the engine (module.exports). */
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]);
const src = blocks.find(b => b.includes('module.exports')) || blocks.sort((a, b) => b.length - a.length)[0];
if (!src) { console.error('FAIL: no script block found'); process.exit(1); }
fs.writeFileSync('/tmp/gardenstones-under-test.js', src);
const G = require('/tmp/gardenstones-under-test.js');

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; }
  else { fail++; console.error('FAIL: ' + name); }
}
function eq(a, b, name) { ok(a === b, name + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }

/* ---------- seeded RNG ---------- */
{
  const r1 = G.mulberry32(42), r2 = G.mulberry32(42);
  let same = true;
  for (let i = 0; i < 20; i++) if (r1() !== r2()) same = false;
  ok(same, 'mulberry32 same seed → same sequence');
  ok(G.seedFromString('gardenstones-save-v1:daily:2026-11-29') === G.seedFromString('gardenstones-save-v1:daily:2026-11-29'), 'seedFromString stable');
  ok(G.seedFromString('a') !== G.seedFromString('b'), 'seedFromString differs by input');
  eq(G.dateKeyLocal(new Date(2026, 0, 5)), '2026-01-05', 'dateKeyLocal zero-pads');
}

/* ---------- dusk ---------- */
ok(G.isDuskHour(18) && G.isDuskHour(23) && G.isDuskHour(0) && G.isDuskHour(5), 'dusk hours 18–5');
ok(!G.isDuskHour(6) && !G.isDuskHour(12) && !G.isDuskHour(17), 'day hours not dusk');

/* ---------- board fill ---------- */
{
  const b1 = G.fillBoard(G.mulberry32(7));
  const b2 = G.fillBoard(G.mulberry32(7));
  eq(JSON.stringify(b1), JSON.stringify(b2), 'fillBoard seeded reproducible (challenge boards match)');
  eq(G.findMatches(b1).count, 0, 'fillBoard starts with no matches');
  ok(G.hasAnyMove(b1), 'fillBoard guarantees a move exists');
  let inRange = true;
  b1.forEach(row => row.forEach(v => { if (v < 1 || v > G.STONE_TYPES) inRange = false; }));
  ok(inRange, 'fillBoard values within 1..STONE_TYPES');
  for (let s = 1; s <= 12; s++) {
    const b = G.fillBoard(G.mulberry32(s * 977));
    ok(G.findMatches(b).count === 0 && G.hasAnyMove(b), 'fillBoard seed ' + s + ' clean + playable');
  }
}

/* ---------- findMatches ---------- */
{
  const b = G.emptyBoard();
  // safe pattern fill: ((r + c*3) % 6) + 1 has no matches
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) b[r][c] = ((r + c * 3) % 6) + 1;
  eq(G.findMatches(b).count, 0, 'pattern board has no matches');
  b[0][0] = b[0][1] = b[0][2] = 4; // pattern already has 4 at (0,3) → run of 4
  let mm = G.findMatches(b);
  eq(mm.count, 4, 'horizontal run detected');
  b[3][5] = b[4][5] = b[5][5] = 2;
  mm = G.findMatches(b);
  eq(mm.count, 7, 'horizontal + vertical both detected');
  ok(mm.groups.length >= 2, 'groups reported per match');
}

/* ---------- trySwap ---------- */
{
  const b = G.emptyBoard();
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) b[r][c] = ((r + c * 3) % 6) + 1;
  // Pattern row1 is [2,5,2,5,...] — sides of the (1,1) gap are already 2.
  // Put a 2 above the gap at (0,1): swapping (0,1)<->(1,1) makes row1 = 2,2,2.
  b[0][1] = 2;
  const before = JSON.stringify(b);
  eq(G.trySwap(b, 0, 0, 2, 2).ok, false, 'non-adjacent swap rejected');
  eq(G.trySwap(b, 0, 0, 0, 1).reason, 'no-match', 'matchless swap rejected');
  eq(JSON.stringify(b), before, 'trySwap never mutates the input board');
  const res = G.trySwap(b, 0, 1, 1, 1);
  ok(res.ok, 'legal swap accepted');
  ok(G.findMatches(res.board).count >= 3, 'legal swap produces a match');
}

/* ---------- resolveBoard: scoring, flowers, golden ---------- */
function patternBoard() {
  const b = G.emptyBoard();
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) b[r][c] = ((r + c * 3) % 6) + 1;
  return b;
}
{
  const b = patternBoard();
  b[5][0] = b[6][0] = b[7][0] = 1; // one vertical match in col 0
  let calls = 0;
  const fallback = G.mulberry32(9);
  const rng = () => { calls++; return calls === 1 ? 0.5 : fallback(); };
  const res = G.resolveBoard(b, rng);
  ok(res.cleared >= 3, 'resolveBoard clears the match');
  eq(res.golden, false, 'no golden when roll is 0.5');
  eq(G.findMatches(b).count, 0, 'board settled after resolve');
  ok(res.flowers.length >= 1, 'flowers recorded for planting');
  ok(res.petals >= res.cleared, 'petals at least 1 per cleared stone');
}
{
  const b = patternBoard();
  b[5][0] = b[6][0] = b[7][0] = 1;
  let calls = 0;
  const fallback = G.mulberry32(9);
  const rng = () => { calls++; return calls === 1 ? 0.001 : fallback(); };
  const res = G.resolveBoard(b, rng);
  eq(res.golden, true, 'golden triggers on a ~2% roll');
  eq(res.goldenBonus, G.RARE_BLOOM_BONUS, 'golden bonus is RARE_BLOOM_BONUS');
  ok(res.petals >= res.cleared + G.RARE_BLOOM_BONUS, 'golden bonus added to petals');
}
{
  // Cascade: refill of col 0 with 1,1,1 after first clear guarantees chain 2
  const b = patternBoard();
  b[5][0] = b[6][0] = b[7][0] = 1;
  let calls = 0;
  const fallback = G.mulberry32(9);
  const rng = () => {
    calls++;
    if (calls === 1) return 0.5;            // golden roll, cascade 1
    if (calls >= 2 && calls <= 4) return 0; // refill col0 top with type 1 ×3
    if (calls === 5) return 0.5;            // golden roll, cascade 2
    return fallback();
  };
  const res = G.resolveBoard(b, rng);
  ok(res.maxChain >= 2, 'cascade chain reaches 2+ (got ' + res.maxChain + ')');
  ok(res.score >= 3 * 10 * 1 + 3 * 10 * 2, 'cascade scoring multiplies by chain (score ' + res.score + ')');
}

/* ---------- rounds, shop, undo, reroll ---------- */
{
  const meta = G.newMeta();
  const round = G.createRound(meta, G.mulberry32(3));
  eq(round.movesLeft, G.BASE_MOVES, 'round starts with BASE_MOVES');
  meta.owned.extraMoves = true;
  eq(G.createRound(meta, G.mulberry32(3)).movesLeft, G.BASE_MOVES + 5, 'Extra Moves Charm adds 5');
  eq(G.roundMoves(meta), 35, 'roundMoves honours charm');

  const m2 = G.newMeta();
  eq(G.buyUpgrade(m2, 'undoPack').reason, 'funds', 'buy blocked without funds');
  m2.bank = 1000;
  ok(G.buyUpgrade(m2, 'undoPack').ok, 'undo pack buys');
  eq(m2.undoTokens, 3, 'undo pack adds 3 tokens');
  eq(m2.bank, 910, 'undo pack price deducted');
  ok(G.buyUpgrade(m2, 'bombPack').ok, 'bomb pack buys');
  eq(m2.bombs, 1, 'bomb pack adds 1 bomb');
  ok(G.buyUpgrade(m2, 'rerollPack').ok, 'reroll pack buys');
  eq(m2.rerollTokens, 3, 'reroll pack adds 3 tokens');
  ok(G.buyUpgrade(m2, 'extraMoves').ok, 'charm buys');
  eq(G.buyUpgrade(m2, 'extraMoves').reason, 'owned', 'perm charm cannot re-buy');
  eq(m2.lifetime, 0, 'buying never touches lifetime earned');

  // undo restores the snapshot
  const m3 = G.newMeta(); m3.bank = 500; m3.lifetime = 500; m3.undoTokens = 1;
  const r3 = G.createRound(m3, G.mulberry32(11));
  const snapBoard = G.cloneBoard(r3.board);
  r3.lastSwap = { board: snapBoard, score: 0, roundPetals: 0, movesLeft: r3.movesLeft, bank: 500, lifetime: 500 };
  r3.score = 120; r3.roundPetals = 40; r3.movesLeft -= 1; m3.bank = 540; m3.lifetime = 540;
  r3.board[0][0] = (r3.board[0][0] % 6) + 1;
  ok(G.useUndo(r3, m3).ok, 'undo succeeds with token + snapshot');
  eq(r3.score, 0, 'undo restores score');
  eq(r3.movesLeft, G.BASE_MOVES, 'undo restores the move');
  eq(m3.bank, 500, 'undo restores bank');
  eq(m3.undoTokens, 0, 'undo spends the token');
  eq(G.useUndo(r3, m3).reason, 'no-tokens', 'undo blocked with no tokens');

  // reroll: free once, then tokens, then blocked
  const m4 = G.newMeta();
  const r4 = G.createRound(m4, G.mulberry32(13));
  ok(G.useReroll(r4, m4, G.mulberry32(14)).ok, 'first reroll free');
  eq(G.useReroll(r4, m4, G.mulberry32(15)).reason, 'no-tokens', 'second reroll needs a token');
  m4.rerollTokens = 1;
  ok(G.useReroll(r4, m4, G.mulberry32(16)).ok, 'reroll spends token');
  eq(m4.rerollTokens, 0, 'token spent');
  eq(G.findMatches(r4.board).count, 0, 'rerolled board is clean');
  ok(G.hasAnyMove(r4.board), 'rerolled board is playable');
}

/* ---------- levels & garden ---------- */
{
  eq(G.levelInfo(0).level, 1, 'level 1 at 0 lifetime');
  eq(G.levelInfo(200).level, 2, 'level 2 at 200 lifetime');
  eq(G.levelInfo(600).level, 3, 'level 3 at 600 lifetime');
  eq(G.gardenName(0), 'Sprout Patch', 'garden starts as Sprout Patch');
  eq(G.gardenName(10), 'Bloom Bed', 'garden grows at 10');
  eq(G.gardenName(100), 'Enchanted Garden', 'garden grows at 100');
  eq(G.nextMilestone(0), 10, 'first milestone at 10');
  eq(G.nextMilestone(10), 25, 'next milestone after 10 is 25');
}

/* ---------- save / profile persistence (localStorage stub) ---------- */
{
  const store = {};
  global.localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  delete require.cache[require.resolve('/tmp/gardenstones-under-test.js')];
  const G2 = require('/tmp/gardenstones-under-test.js');
  const save = G2.loadSave();
  save.garden = [0, 3, -1, 5];
  save.golden = 1;
  save.meta.bank = 321;
  G2.persistSave(save);
  const back = G2.loadSave();
  eq(JSON.stringify(back.garden), JSON.stringify([0, 3, -1, 5]), 'garden persists incl. golden (-1)');
  eq(back.golden, 1, 'golden count persists');
  eq(back.meta.bank, 321, 'bank persists');

  G2.storeProfile({ name: 'Alex', avatar: '🌸', photo: 'https://evil.example/x.png' });
  eq(G2.loadProfile().photo, '', 'profile loader rejects non-data:image photo');
  G2.storeProfile({ name: 'Alex', avatar: '🌸', photo: 'data:image/jpeg;base64,AAAA' });
  eq(G2.loadProfile().photo, 'data:image/jpeg;base64,AAAA', 'profile loader accepts data:image photo');
  G2.storeProfile({ name: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234', avatar: '', photo: '' });
  eq(G2.loadProfile().name.length, 24, 'profile name capped at 24 chars');
  delete global.localStorage;
}

/* ---------- UI boot (minimal DOM stub, vm contexts) ---------- */
function makeEl(id) {
  const el = {
    id: id || '', children: [], dataset: {}, hidden: false, value: '', checked: false,
    textContent: '', _html: '', classList: {
      _s: new Set(),
      add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); },
      toggle(c, f) { if (f) this._s.add(c); else this._s.delete(c); },
      contains(c) { return this._s.has(c); }
    },
    style: { setProperty() {} },
    addEventListener() {}, setAttribute() {}, appendChild(c) { this.children.push(c); return c; },
    remove() {}, click() {}, getBoundingClientRect() { return { width: 352, height: 352, left: 0, top: 0 }; }
  };
  Object.defineProperty(el, 'innerHTML', {
    get() { return this._html; },
    set(v) { this._html = v; if (v === '') this.children.length = 0; }
  });
  return el;
}
function boot(search, seedStore) {
  const els = {};
  const store = seedStore || {};
  const documentStub = {
    hidden: false,
    body: makeEl('body'),
    getElementById(id) { if (!els[id]) els[id] = makeEl(id); return els[id]; },
    createElement() { return makeEl(''); },
    getElementsByName() { return ['0', '1', '2', '3'].map(v => { const e = makeEl(''); e.value = v; return e; }); },
    addEventListener() {}
  };
  const ctx = {
    document: documentStub,
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; }
    },
    navigator: {},
    location: { search: search, pathname: '/gardenstones/' },
    history: { replaceState() {} },
    console, setTimeout, clearTimeout, setInterval, URLSearchParams
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { els, store };
}
{
  const b = boot('');
  eq(b.els.board.children.length, 64, 'UI boot: board renders 64 cells');
  ok(b.els.gardenMeta.textContent.indexOf('0 flowers') === 0, 'UI boot: garden strip renders empty state');
  eq(b.els.runBanner.hidden, true, 'UI boot: no banner in normal mode');
  ok(b.store['gardenstones-save-v1'], 'UI boot: save persisted to localStorage');
}
{
  const b = boot('?c=777&s=500');
  eq(b.els.runBanner.hidden, false, 'challenge link: banner shows');
  ok(b.els.runBanner.textContent.indexOf('500') >= 0, 'challenge link: banner carries target score 500');
}
{
  const b = boot('?daily=1');
  eq(b.els.runBanner.hidden, false, 'daily link: banner shows');
  ok(b.els.runBanner.textContent.indexOf('Daily') >= 0, 'daily link: banner says Daily');
}
{
  const b = boot('?pack=900');
  const saved = JSON.parse(b.store['gardenstones-save-v1']);
  eq(saved.meta.bank, 900, '?pack=900 return credits 900 Petals (live PACK_LINKS)');
}
{
  const seedStore = {};
  seedStore['gardenstones-save-v1'] = JSON.stringify({
    best: 10, meta: { bank: 5, lifetime: 5, owned: {}, undoTokens: 0, rerollTokens: 0, bombs: 0 },
    garden: [0, 1, -1], golden: 1, daily: { lastKey: null, streak: 0, results: {} }
  });
  const b = boot('', seedStore);
  ok(b.els.gardenMeta.textContent.indexOf('3 flowers') === 0, 'returning player: garden still planted (3 flowers)');
  ok(b.els.gardenFlowers.innerHTML.indexOf('🌟') >= 0, 'returning player: golden flower still in garden');
}

/* ---------- static HTML checks ---------- */
{
  const ownMusic = "Want your own music? Start it in Apple Music or Spotify, then play — our sounds won't stop it. Turn Sound Effects off for music only.";
  eq(html.split(ownMusic).length - 1, 2, 'exact own-music line appears twice (Sound panel + How to Play)');
  ok(html.indexOf('viewport-fit=cover') >= 0, 'viewport-fit=cover present');
  ok(html.indexOf('maximum-scale=1.0, user-scalable=no') >= 0, 'no-zoom viewport present');
  ok(html.indexOf('PACK_LINKS') >= 0, 'PACK_LINKS config present');
  eq(html.split('buy.stripe.com').length - 1, 4, 'four live Stripe pack links wired in PACK_LINKS');
  ok(html.indexOf('id="shareBtn"') >= 0, 'shareBtn present');
  ok(html.indexOf('gardenstones-save-v1') >= 0, 'save key present');
}

console.log('Garden Stones tests: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
