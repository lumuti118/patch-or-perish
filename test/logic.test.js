/* Rules tests. Run: node --test
 * These load the exact files the browser loads — no copy, no mock. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const POP = require("../js/logic.js");
const DECK = require("../js/deck.js");

const right = (s) => s.cards.findIndex((c) => c.ok);
const wrong = (s) => s.cards.findIndex((c, i) => !c.ok && !s.burned.includes(i));
const fresh = (seed = 7) => { const s = POP.createMatch(DECK, seed); POP.deal(s, 0); return s; };

test("the deck is fair: 3 patches, exactly 1 correct, every card readable", () => {
  assert.ok(DECK.length >= 24, "enough bugs for a 90s match without repeats");
  const ids = new Set();
  for (const c of DECK) {
    assert.equal(c.patches.length, 3, c.id);
    assert.equal(c.patches.filter((p) => p.ok).length, 1, c.id + " must have one right answer");
    assert.ok(!ids.has(c.id), "duplicate " + c.id); ids.add(c.id);
    assert.ok([1, 2, 3].includes(c.tier), c.id);
    // Booth legibility is a rule, not a hope: one sentence, short code.
    assert.ok(c.symptom.length <= 72, c.id + " symptom too long to read at speed: " + c.symptom.length);
    assert.ok(c.broken.length <= 34, c.id + " broken line too long");
    for (const p of c.patches) {
      assert.ok(p.label.length <= 34, c.id + " label: " + p.label);
      assert.ok(p.code.length <= 30, c.id + " code: " + p.code);
    }
  }
  for (const t of [1, 2, 3]) assert.ok(DECK.filter((c) => c.tier === t).length >= 7, "tier " + t);
});

test("a correct patch fires the ability at the other player", () => {
  const s = fresh();
  const ev = POP.answer(s, 0, right(s), 2.0);
  assert.equal(ev.type, "correct");
  assert.ok(ev.damage >= 10 && ev.damage <= 24);
  assert.equal(s.players[1].hp, 100 - ev.damage);
  assert.equal(s.players[0].hp, 100, "you do not shoot yourself for being right");
  assert.equal(s.players[0].correct, 1);
  assert.ok(s.players[0].score > 0);
});

test("speed and streaks are damage; the final 15 seconds hit harder", () => {
  assert.ok(POP.damageFor(1, 0, 10, 90) > POP.damageFor(6, 0, 10, 90));
  assert.ok(POP.damageFor(2, 3, 10, 90) > POP.damageFor(2, 0, 10, 90));
  assert.equal(POP.damageFor(2, 0, 80, 90), Math.round(POP.damageFor(2, 0, 10, 90) * 1.5));
  assert.ok(POP.damageFor(60, 0, 10, 90) >= 10, "slow is punished, not zeroed");
});

test("a wrong patch bugs your own champion, locks you out, burns the card", () => {
  const s = fresh();
  const bad = wrong(s);
  const ev = POP.answer(s, 1, bad, 1.5);
  assert.equal(ev.type, "wrong");
  assert.ok(POP.BUGS.some((b) => b.id === ev.bug.id));
  assert.equal(s.players[1].hp, 100, "the punishment is shame and time, not HP");
  assert.equal(POP.answer(s, 1, right(s), 2.0), null, "locked out");
  assert.equal(POP.answer(s, 0, bad, 2.0), null, "a burned card helps nobody twice");
  // ...and the opponent can steal the round while you are a duck magnet
  assert.equal(POP.answer(s, 0, right(s), 2.2).type, "correct");
});

test("lockout expires and streaks reset on a wrong patch", () => {
  const s = fresh();
  POP.answer(s, 0, right(s), 1); POP.deal(s, 2);
  POP.answer(s, 0, right(s), 3); POP.deal(s, 4);
  assert.equal(s.players[0].streak, 2);
  POP.answer(s, 0, wrong(s), 5);
  assert.equal(s.players[0].streak, 0);
  assert.equal(POP.answer(s, 0, right(s), 5 + POP.LOCKOUT_SECONDS + 0.01).type, "correct");
});

test("leaning on the keyboard cannot break a match", () => {
  const s = fresh();
  for (const junk of [-1, 3, 99, undefined, "x", null])
    assert.equal(POP.answer(s, 0, junk, 1), null);
  assert.equal(POP.answer(s, 5, 0, 1), null);
  s.over = true;
  assert.equal(POP.answer(s, 0, right(s), 1), null, "no patching after the bell");
});

test("a knockout ends it early and pays the bonus", () => {
  const s = fresh();
  s.players[1].hp = 5;
  const before = s.players[0].score;
  const ev = POP.answer(s, 0, right(s), 1.2);
  assert.equal(ev.ko, true); assert.equal(s.over, true);
  assert.equal(s.players[1].hp, 0, "HP never goes negative");
  assert.ok(s.players[0].score - before >= 500);
  assert.equal(POP.winner(s), 0);
});

test("time-up winner: HP, then patches, then fewest self-inflicted bugs", () => {
  const s = fresh();
  s.players[0].hp = 40; s.players[1].hp = 40;
  s.players[0].correct = 4; s.players[1].correct = 4;
  s.players[0].wrong = 3; s.players[1].wrong = 1;
  assert.equal(POP.winner(s), 1);
  s.players[1].wrong = 3;
  assert.equal(POP.winner(s), -1, "a real dead heat is a draw");
  s.players[0].hp = 41;
  assert.equal(POP.winner(s), 0);
});

test("difficulty rises with the clock and the deck never runs dry", () => {
  assert.equal(POP.tierFor(0, 90), 1);
  assert.equal(POP.tierFor(45, 90), 2);
  assert.equal(POP.tierFor(85, 90), 3);
  const s = POP.createMatch(DECK, 42);
  const seen = [];
  for (let t = 0; t < 90; t += 2) { const c = POP.deal(s, t); assert.ok(c && c.ability); seen.push(c.id); }
  assert.equal(seen.length, 45, "45 rounds dealt, no crash, no empty card");
  // no repeats while a tier still has fresh bugs
  const s2 = POP.createMatch(DECK, 42);
  const first = Array.from({ length: 7 }, (_, i) => POP.deal(s2, i * 2).id);
  assert.equal(new Set(first).size, first.length);
});

test("patch order is shuffled, so nobody memorises 'always the middle'", () => {
  const spots = new Set();
  for (let seed = 1; seed <= 40; seed++) spots.add(right(fresh(seed)));
  assert.deepEqual([...spots].sort(), [0, 1, 2]);
});

test("the bot reads at human speed and is beatable", () => {
  let correct = 0, n = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const s = fresh(seed);
    for (let i = 0; i < 10; i++) {
      const plan = POP.botPlan(s, 0);
      assert.ok(plan.at >= 1.7 && plan.at <= 3.6, "bot think time " + plan.at);
      if (s.cards[plan.cardIndex].ok) correct++;
      n++;
    }
  }
  const rate = correct / n;
  assert.ok(rate > 0.6 && rate < 0.86, "bot accuracy " + rate.toFixed(2) + " — a rival, not a wall");
});

test("a full simulated 90s match finishes inside the clock", () => {
  for (const seed of [1, 2, 3, 20270113, 999]) {
    const s = POP.createMatch(DECK, seed);
    let t = 0, rounds = 0;
    while (t < 90 && !s.over && rounds < 60) {
      POP.deal(s, t); rounds++;
      t += 2.5 + (rounds % 3);                       // humans reading
      if (rounds % 4 === 0) POP.answer(s, rounds % 2, wrong(s), t - 1);
      POP.answer(s, rounds % 3 === 0 ? 1 : 0, right(s), t);
      t += 1.1;                                      // projectile + gloating
    }
    assert.ok(rounds >= 8, "enough duels in 90s: " + rounds);
    assert.ok(s.players.every((p) => p.hp >= 0 && p.hp <= 100));
    assert.ok([-1, 0, 1].includes(POP.winner(s)));
  }
});

test("leaderboard: sorted, capped, names cleaned for a public screen", () => {
  let b = [];
  b = POP.addToBoard(b, { name: "  ace<script>  ", score: 900, ko: true, correct: 6 });
  b = POP.addToBoard(b, { name: "pip", score: 1400, correct: 7 });
  b = POP.addToBoard(b, { name: "", score: 10, correct: 1 });
  assert.equal(b[0].name, "PIP");
  assert.ok(!/[<>]/.test(b[1].name), "no markup reaches the booth screen");
  assert.equal(b[2].name, "ANON");
  for (let i = 0; i < 20; i++) b = POP.addToBoard(b, { name: "P" + i, score: i, correct: 1 });
  assert.equal(b.length, 8);
  assert.ok(b.every((e, i) => i === 0 || b[i - 1].score >= e.score));
  assert.equal(POP.cleanName("a".repeat(40)).length, 10);
});

test("the attract loop is deterministic and uses the real rules", () => {
  const run = () => {
    const s = POP.createMatch(DECK, 20270113, { ordered: true, bugOrder: ["giant", "ducks"] });
    POP.deal(s, 0);
    const ev = POP.answer(s, 1, wrong(s), 2);
    return [s.card.id, ev.bug.id, right(s)];
  };
  assert.deepEqual(run(), run());
  assert.equal(run()[1], "giant");
});
