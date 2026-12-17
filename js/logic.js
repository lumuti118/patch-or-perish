/* Patch or Perish — pure match logic.
 *
 * No DOM, no timers, no storage: the browser (js/app.js) owns time and
 * rendering, this file owns the rules, and test/logic.test.js runs the exact
 * same code in Node. If a rule is not in here, it is not a rule.
 */
(function (root) {
  "use strict";

  var MATCH_SECONDS = 90;
  var START_HP = 100;
  var LOCKOUT_SECONDS = 1.6;   // wrong patch: you watch your champion suffer
  var FINAL_STRETCH = 15;      // last 15s: damage x1.5, crowd gets loud

  /* The punishment for a wrong patch is not a red X. It happens to your
     champion, on screen, where the queue behind you can see it. */
  var BUGS = [
    { id: "giant",    stamp: "BUG: GIANT!" },
    { id: "tiny",     stamp: "BUG: POCKET-SIZED!" },
    { id: "backwards",stamp: "BUG: MOONWALK!" },
    { id: "ducks",    stamp: "BUG: DUCK RAIN!" },
    { id: "sleep",    stamp: "BUG: SLEEP MODE!" },
    { id: "flip",     stamp: "BUG: UPSIDE DOWN!" },
    { id: "noodle",   stamp: "BUG: NOODLE LEGS!" },
    { id: "ghost",    stamp: "BUG: 40% OPACITY!" }
  ];

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, rand) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  function tierFor(elapsed, duration) {
    var f = duration ? elapsed / duration : 0;
    if (f < 1 / 3) return 1;
    if (f < 0.72) return 2;
    return 3;
  }

  function createMatch(deck, seed, opts) {
    opts = opts || {};
    var rand = mulberry32(seed == null ? 1 : seed);
    var byTier = { 1: [], 2: [], 3: [] };
    deck.forEach(function (c) { byTier[c.tier].push(c); });
    /* A fixed opening order is available for the attract/demo loop so a
       booth screen (and our demo video) shows the same readable cards.
       Real matches shuffle. */
    var piles = {};
    [1, 2, 3].forEach(function (t) {
      piles[t] = opts.ordered ? byTier[t].slice() : shuffle(byTier[t], rand);
    });
    return {
      duration: opts.duration || MATCH_SECONDS,
      rand: rand, piles: piles, used: [],
      players: [0, 1].map(function () {
        return { hp: START_HP, score: 0, correct: 0, wrong: 0, streak: 0,
                 bestStreak: 0, lockedUntil: -1, bug: null, fastest: null };
      }),
      round: 0, card: null, cards: [], roundStartedAt: 0, over: false,
      burned: [], lastBugId: null,
      bugOrder: (opts.bugOrder || []).slice()
    };
  }

  /* Deal the next broken ability. Tiers rise with the clock; an exhausted
     pile borrows from the next tier up, then reshuffles what was used, so a
     90-second match can never run out of bugs. */
  function deal(state, elapsed) {
    var want = tierFor(elapsed, state.duration);
    var card = null;
    [want, want + 1, want - 1, 3, 2, 1].forEach(function (t) {
      if (!card && state.piles[t] && state.piles[t].length) card = state.piles[t].shift();
    });
    if (!card) {                       // everything seen: reshuffle the bin
      state.piles[want] = shuffle(state.used, state.rand);
      state.used = [];
      card = state.piles[want].shift();
    }
    state.used.push(card);
    state.card = card;
    state.cards = shuffle(card.patches, state.rand);
    state.round += 1;
    state.roundStartedAt = elapsed;
    state.burned = [];
    state.players.forEach(function (p) { p.bug = null; p.lockedUntil = -1; });
    return card;
  }

  function damageFor(secondsTaken, streak, elapsed, duration) {
    var speed = Math.max(0, Math.min(7, Math.round(8 - secondsTaken * 1.5)));
    var dmg = 10 + speed + Math.min(6, streak * 2);
    if (duration - elapsed <= FINAL_STRETCH) dmg = Math.round(dmg * 1.5);
    return dmg;
  }

  function pickBug(state) {
    if (state.bugOrder.length) {          // attract loop: a fixed, readable show
      var wanted = state.bugOrder.shift();
      var found = BUGS.filter(function (b) { return b.id === wanted; })[0];
      if (found) { state.lastBugId = found.id; return found; }
    }
    var pool = BUGS.filter(function (b) { return b.id !== state.lastBugId; });
    var bug = pool[Math.floor(state.rand() * pool.length)];
    state.lastBugId = bug.id;
    return bug;
  }

  /* One keypress. Returns an event the UI can act out, or null if the press
     was not legal (locked out, match over, no card). Never throws on input:
     at a booth, somebody will lean on the keyboard. */
  function answer(state, player, cardIndex, elapsed) {
    if (state.over || !state.card) return null;
    var me = state.players[player], foe = state.players[1 - player];
    if (!me || elapsed < me.lockedUntil) return null;
    var patch = state.cards[cardIndex];
    if (!patch || state.burned.indexOf(cardIndex) >= 0) return null;

    if (!patch.ok) {
      me.wrong += 1; me.streak = 0; state.burned.push(cardIndex);
      me.lockedUntil = elapsed + LOCKOUT_SECONDS;
      me.bug = pickBug(state);
      return { type: "wrong", player: player, cardIndex: cardIndex,
               bug: me.bug, quip: state.card.quip, lockedUntil: me.lockedUntil };
    }

    var taken = Math.max(0, elapsed - state.roundStartedAt);
    var dmg = damageFor(taken, me.streak, elapsed, state.duration);
    me.correct += 1; me.streak += 1;
    me.bestStreak = Math.max(me.bestStreak, me.streak);
    me.fastest = me.fastest == null ? taken : Math.min(me.fastest, taken);
    me.score += dmg * 10 + Math.max(0, Math.round(60 - taken * 10));
    foe.hp = Math.max(0, foe.hp - dmg);
    var ko = foe.hp === 0;
    if (ko) { state.over = true; me.score += 500; }
    return { type: "correct", player: player, cardIndex: cardIndex, damage: dmg,
             taken: taken, ko: ko, streak: me.streak,
             finalStretch: state.duration - elapsed <= FINAL_STRETCH };
  }

  /* HP decides, then patches landed, then fewest self-inflicted bugs.
     A genuine dead heat is a draw and the booth demands a rematch. */
  function winner(state) {
    var a = state.players[0], b = state.players[1];
    if (a.hp !== b.hp) return a.hp > b.hp ? 0 : 1;
    if (a.correct !== b.correct) return a.correct > b.correct ? 0 : 1;
    if (a.wrong !== b.wrong) return a.wrong < b.wrong ? 0 : 1;
    return -1;
  }

  /* Bot brain, kept honest: it reads at human speed and it is wrong often
     enough that a first-time player can beat it. Judges test alone; a
     two-player game with no solo mode gets judged as a menu. */
  function botPlan(state, elapsed) {
    var think = 1.7 + state.rand() * 1.9;               // 1.7-3.6s
    var right = state.cards.findIndex(function (c) { return c.ok; });
    if (state.rand() < 0.74) return { at: elapsed + think, cardIndex: right };
    var wrong = state.cards.map(function (c, i) { return c.ok ? -1 : i; })
                           .filter(function (i) { return i >= 0; });
    return { at: elapsed + think,
             cardIndex: wrong[Math.floor(state.rand() * wrong.length)] };
  }

  function cleanName(raw) {
    var name = String(raw == null ? "" : raw).toUpperCase()
      .replace(/[^A-Z0-9 .\-]/g, "").replace(/\s+/g, " ").trim().slice(0, 10);
    return name || "ANON";
  }

  function addToBoard(board, entry, limit) {
    var out = (board || []).concat([{
      name: cleanName(entry.name), score: Math.round(entry.score) || 0,
      ko: !!entry.ko, correct: entry.correct || 0, at: entry.at || null
    }]);
    out.sort(function (x, y) { return y.score - x.score || y.correct - x.correct; });
    return out.slice(0, limit || 8);
  }

  var api = { MATCH_SECONDS: MATCH_SECONDS, START_HP: START_HP,
    LOCKOUT_SECONDS: LOCKOUT_SECONDS, FINAL_STRETCH: FINAL_STRETCH, BUGS: BUGS,
    mulberry32: mulberry32, shuffle: shuffle, tierFor: tierFor,
    createMatch: createMatch, deal: deal, damageFor: damageFor,
    answer: answer, winner: winner, botPlan: botPlan,
    cleanName: cleanName, addToBoard: addToBoard };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.POP = api;
})(typeof window !== "undefined" ? window : globalThis);
