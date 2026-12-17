/* Patch or Perish — browser shell: time, keys, sound, theatre.
 * Rules live in js/logic.js and are unit-tested in Node; this file only
 * acts them out. No network calls anywhere. Scores stay in localStorage.
 *
 * Booth notes:
 *   index.html          the game
 *   index.html?board    leaderboard only, for a second monitor (live-updates)
 *   index.html?demo=1   attract loop: a scripted match through the real rules
 */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  var NAMES = ["PIP", "BOLT"];
  var KEYS = [["A", "S", "D"], ["J", "K", "L"]];
  var BOARD_KEY = "patchOrPerishBoard.v1";
  var ROUND_LIMIT = 12;               // nobody patches it? the bug escapes

  var screen = "title", bot = false, muted = false;
  var state = null, startedAt = 0, pausedAt = 0, busy = false, botMove = null;
  var finalAnnounced = false, saved = false, demo = null, raf = 0;

  /* ---------- stage scaling: any booth monitor, no overflow ---------- */
  function fit() {
    var s = Math.min(innerWidth / 1280, innerHeight / 720);
    $("stage").style.transform = "translate(-50%,-50%) scale(" + s + ")";
  }
  addEventListener("resize", fit); fit();

  /* ---------- sound: synthesised, so the folder stays text-only ---------- */
  var actx = null;
  function beep(freq, dur, type, gain, when) {
    if (muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      var t = actx.currentTime + (when || 0);
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = type || "square"; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(gain || 0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* a silent booth is still a working booth */ }
  }
  var sfx = {
    deal:  function () { beep(660, .07, "triangle", .04); },
    right: function () { [523, 659, 784].forEach(function (f, i) { beep(f, .13, "square", .045, i * .055); }); },
    wrong: function () { beep(160, .22, "sawtooth", .05); beep(118, .3, "sawtooth", .045, .07); },
    hit:   function () { beep(88, .2, "triangle", .11); },
    count: function () { beep(440, .1, "square", .05); },
    fight: function () { [392, 523, 784, 1046].forEach(function (f, i) { beep(f, .18, "square", .05, i * .07); }); },
    ko:    function () { [784, 659, 523, 1046].forEach(function (f, i) { beep(f, .26, "triangle", .07, i * .12); }); }
  };

  /* ---------- leaderboard (this machine only) ---------- */
  function readBoard() {
    try { return JSON.parse(localStorage.getItem(BOARD_KEY)) || []; }
    catch (e) { return []; }
  }
  function writeBoard(board) {
    try { localStorage.setItem(BOARD_KEY, JSON.stringify(board)); } catch (e) {}
  }
  function boardHTML(board, freshName, freshScore) {
    if (!board.length)
      return '<li class="empty">No champions yet. The board is embarrassingly available.</li>';
    return board.map(function (e, i) {
      var fresh = e.name === freshName && e.score === freshScore ? ' class="fresh"' : "";
      return "<li" + fresh + '><span class="rank">' + (i + 1) + '.</span><span class="who">' +
        e.name.replace(/[<>&]/g, "") + '</span>' + (e.ko ? '<span class="ko">KO</span>' : "") +
        '<span class="pts">' + e.score.toLocaleString("en-US") + "</span></li>";
    }).join("");
  }
  function paintBoards(freshName, freshScore) {
    var b = readBoard();
    $("board-list").innerHTML = boardHTML(b.slice(0, 5), freshName, freshScore);
    $("board-big").innerHTML = boardHTML(b, freshName, freshScore);
  }
  addEventListener("storage", function (e) { if (e.key === BOARD_KEY) paintBoards(); });

  /* ---------- screens ---------- */
  function show(name) {
    screen = name;
    ["title", "game", "end", "board"].forEach(function (n) {
      $("screen-" + n).classList.toggle("on", n === name);
    });
  }
  $("title-pip").innerHTML = POP_ART.pip;
  $("title-bolt").innerHTML = POP_ART.bolt;
  $("body-0").innerHTML = POP_ART.pip;
  $("body-1").innerHTML = POP_ART.bolt;
  paintBoards();

  function setBot(on) {
    bot = on;
    $("p2-kind").textContent = on ? "the bot" : "player 2";
    $("bot-label").textContent = on ? "bot is in (B = 2 players)"
                                    : "fight the bot";
    $("p2-name").textContent = on ? "BOLT·BOT" : "BOLT";
  }

  /* ---------- match flow ---------- */
  function elapsed() { return (performance.now() - startedAt) / 1000; }

  function startMatch(opts) {
    opts = opts || {};
    demo = opts.demo || null;
    state = POP.createMatch(POP_DECK, opts.seed != null ? opts.seed : (Date.now() % 2147483647),
      { ordered: !!demo, bugOrder: demo ? demo.bugs : null });
    busy = true; botMove = null; finalAnnounced = false; saved = false; pausedAt = 0;
    show("game"); paintHUD();
    $("cards").innerHTML = ""; $("bugcard").style.visibility = "hidden";
    $("callout").textContent = bot && !demo ? "You against Bolt's bot brain. Good luck."
                                            : "Hands on keys. Elbows are legal.";
    $("callout").className = "";
    [0, 1].forEach(clearChamp);
    var steps = ["3", "2", "1", "PATCH!"], i = 0;
    var cd = $("countdown"); cd.classList.add("on");
    (function step() {
      if (i >= steps.length) {
        cd.classList.remove("on"); cd.innerHTML = "";
        $("bugcard").style.visibility = "";
        startedAt = performance.now(); busy = false;
        nextRound(0); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
        return;
      }
      cd.innerHTML = "<span>" + steps[i] + "</span>";
      (i === steps.length - 1 ? sfx.fight : sfx.count)();
      i++; setTimeout(step, i === steps.length ? 520 : 560);
    })();
  }

  function clearChamp(p) {
    $("body-" + p).className = "champ-body";
    $("champ-" + p).classList.remove("hit", "cast");
    $("lock-" + p).className = "lockbar"; $("lock-" + p).innerHTML = "";
  }

  function nextRound(at) {
    if (state.over) return endMatch();
    var card = POP.deal(state, at);
    busy = false; botMove = null;
    [0, 1].forEach(clearChamp);
    $("fx").innerHTML = "";
    $("bug-glyph").textContent = card.glyph;
    $("bug-glyph").style.background = card.ink;
    $("bug-kicker").textContent = "ABILITY BROKEN · ROUND " + state.round;
    $("bug-ability").textContent = card.ability;
    $("bug-tier").innerHTML = "BUG #" + state.round + "<br>" +
      ["", "warm-up", "spicy", "real bug"][card.tier];
    $("bug-symptom").textContent = card.symptom;
    $("bug-broken").textContent = card.broken;
    $("bug-want").textContent = card.want;
    var bc = $("bugcard"); bc.classList.remove("deal"); void bc.offsetWidth; bc.classList.add("deal");
    $("cards").innerHTML = state.cards.map(function (c, i) {
      return '<div class="card" id="card-' + i + '"><span class="patch-no">PATCH 0' + (i + 1) +
        "</span><h3>" + c.label + "</h3><code>" + c.code.replace(/</g, "&lt;") + "</code>" +
        '<div class="card-keys"><kbd class="k1">' + KEYS[0][i] + '</kbd><kbd class="k2">' +
        KEYS[1][i] + "</kbd></div></div>";
    }).join("");
    $("callout").textContent = state.round === 1
      ? "Read the sentence. Slap the patch that fixes it. First one fires."
      : ["First correct patch fires it.", "Wrong patch? Your champion wears it.",
         "Read fast. Regret faster.", "The queue behind you already knows the answer.",
         "Speed is damage. Streaks are more damage."][state.round % 5];
    $("callout").className = "";
    sfx.deal();
    if (demo) planDemoRound(at);
    else if (bot) botMove = POP.botPlan(state, at);
  }

  function paintHUD() {
    if (!state) return;
    [0, 1].forEach(function (p) {
      var pl = state.players[p];
      $("hp-" + p).style.width = pl.hp + "%";
      $("hp-" + p).classList.toggle("low", pl.hp <= 25 && pl.hp > 0);
      $("hpnum-" + p).textContent = pl.hp;
      $("score-" + p).textContent = pl.score.toLocaleString("en-US") + " pts";
      $("streak-" + p).textContent = pl.streak >= 2 ? "★ ×" + pl.streak + " STREAK" : "";
    });
  }

  function stamp(text, good) {
    var el = $("stamp");
    el.textContent = text;
    el.className = ""; void el.offsetWidth;
    el.className = "on" + (good ? " good" : "");
  }

  /* ---------- theatre ---------- */
  function champCentre(p) { return p === 0 ? { x: 150, y: 168 } : { x: 1130, y: 168 }; }
  function spawn(cls, html, x, y, extra) {
    var el = document.createElement("div");
    el.className = cls; el.innerHTML = html;
    el.style.left = x + "px"; el.style.top = y + "px";
    if (extra) extra(el);
    $("fx").appendChild(el);
    return el;
  }
  function actOutBug(p, bug) {
    $("body-" + p).classList.add("bug-" + bug.id);
    var c = champCentre(p);
    if (bug.id === "ducks") {
      for (var i = 0; i < 14; i++) (function (i) {
        setTimeout(function () {
          spawn("duck", POP_ART.duck, c.x - 118 + Math.random() * 200,
                250 + Math.random() * 66, function (el) {
                  el.style.transform = "rotate(" + (Math.random() * 40 - 20) + "deg)";
                });
        }, i * 55);
      })(i);
    }
    if (bug.id === "sleep")
      [0, 1, 2].forEach(function (i) {
        setTimeout(function () { spawn("zzz", "Z", c.x + 40 + i * 22, 66 - i * 8); }, i * 260);
      });
  }
  function fireProjectile(from, card, done) {
    var el = $("projectile"), a = champCentre(from), b = champCentre(1 - from);
    el.textContent = card.glyph; el.style.background = card.ink; el.style.display = "grid";
    var t0 = performance.now(), DUR = 460;
    (function frame(now) {
      var f = Math.min(1, (now - t0) / DUR), e = f * f * (3 - 2 * f);
      el.style.left = (a.x + (b.x - a.x) * e - 37) + "px";
      el.style.top = (a.y - Math.sin(f * Math.PI) * 92 - 37) + "px";
      el.style.transform = "rotate(" + f * (from ? -340 : 340) + "deg) scale(" + (1 + Math.sin(f * Math.PI) * .25) + ")";
      if (f < 1) requestAnimationFrame(frame);
      else { el.style.display = "none"; done(); }
    })(t0);
  }
  function impact(p, damage) {
    var c = champCentre(p);
    $("champ-" + p).classList.remove("hit"); void $("champ-" + p).offsetWidth;
    $("champ-" + p).classList.add("hit");
    spawn("dmg", "−" + damage, c.x - 44, 62);
    for (var i = 0; i < 12; i++) {
      var ang = (i / 12) * Math.PI * 2;
      spawn("burst", i % 3 ? "★" : "✹", c.x, 150, function (el) {
        el.style.fontSize = (18 + Math.random() * 20) + "px";
        el.style.setProperty("--dx", Math.cos(ang) * (70 + Math.random() * 60) + "px");
        el.style.setProperty("--dy", Math.sin(ang) * (60 + Math.random() * 55) + "px");
      });
    }
    sfx.hit();
  }

  /* ---------- one keypress, whoever sent it ---------- */
  function press(player, cardIndex) {
    if (screen !== "game" || busy || pausedAt || !state) return;
    var at = elapsed();
    var ev = POP.answer(state, player, cardIndex, at);
    if (!ev) return;
    var cardEl = $("card-" + cardIndex);

    if (ev.type === "wrong") {
      cardEl.classList.add("burned");
      actOutBug(player, ev.bug);
      stamp(ev.bug.stamp, false);
      $("callout").textContent = NAMES[player] + " shipped it anyway. " + ev.quip;
      $("callout").className = "hot";
      var bar = $("lock-" + player);
      bar.innerHTML = "<i></i>"; bar.classList.add("on");
      sfx.wrong(); paintHUD();
      if (bot && !demo && player === 1)            // bot re-reads after its shame
        botMove = { at: ev.lockedUntil + 0.7 + state.rand() * 0.9,
                    cardIndex: state.cards.findIndex(function (c) { return c.ok; }) };
      return;
    }

    busy = true; botMove = null;
    state.cards.forEach(function (_, i) {
      if (i !== cardIndex) $("card-" + i).classList.add("dim");
    });
    cardEl.classList.add("right");
    $("champ-" + player).classList.add("cast");
    $("body-" + player).className = "champ-body";
    stamp(ev.ko ? "K.O.!" : ev.streak >= 3 ? "PATCHED! ×" + ev.streak : "PATCHED!", true);
    $("callout").textContent = NAMES[player] + " patched " + state.card.ability +
      " in " + ev.taken.toFixed(1) + "s" + (ev.finalStretch ? " — final-stretch damage!" : ".");
    $("callout").className = "";
    sfx.right();
    fireProjectile(player, state.card, function () {
      impact(1 - player, ev.damage); paintHUD();
      setTimeout(function () {
        if (state.over || elapsed() >= state.duration) endMatch();
        else nextRound(elapsed());
      }, ev.ko ? 900 : 620);
    });
  }

  function tick() {
    if (screen !== "game" || !state) return;
    raf = requestAnimationFrame(tick);
    if (pausedAt) return;
    var at = elapsed(), left = Math.max(0, state.duration - at);
    $("clock-num").textContent = Math.ceil(left);
    $("clock").classList.toggle("final", left <= POP.FINAL_STRETCH);
    $("clock-label").textContent = left <= POP.FINAL_STRETCH ? "DMG ×1.5" : "SECONDS";
    if (!finalAnnounced && left <= POP.FINAL_STRETCH && left > 0) {
      finalAnnounced = true; stamp("FINAL 15 — DAMAGE ×1.5", false); sfx.fight();
    }
    [0, 1].forEach(function (p) {                  // lockout bars drain
      var until = state.players[p].lockedUntil, bar = $("lock-" + p);
      if (until > at && bar.firstChild)
        bar.firstChild.style.width = ((until - at) / POP.LOCKOUT_SECONDS * 100) + "%";
      else if (bar.classList.contains("on")) { bar.classList.remove("on"); }
    });
    if (busy) return;
    if (left <= 0) return endMatch();
    if (botMove && at >= botMove.at) { var m = botMove; botMove = null; press(1, m.cardIndex); return; }
    if (demo) runDemo(at);
    if (!busy && state.card && at - state.roundStartedAt > ROUND_LIMIT) {
      stamp("BUG ESCAPED!", false); sfx.wrong();
      busy = true; setTimeout(function () { nextRound(elapsed()); }, 700);
    }
  }

  /* ---------- result ---------- */
  function endMatch() {
    if (screen !== "game") return;
    state.over = true; cancelAnimationFrame(raf);
    var w = POP.winner(state), ko = state.players.some(function (p) { return p.hp === 0; });
    show("end"); sfx.ko();
    $("end-kicker").textContent = ko ? "KNOCKOUT · SHIPPED TO PRODUCTION" : "TIME · THE BUILD SURVIVES";
    var title = $("end-title");
    if (w < 0) {
      title.textContent = "DEAD HEAT"; title.className = "";
      $("end-sub").textContent = "Identical health, identical patches. The booth demands a rematch.";
      $("end-mascot").innerHTML = POP_ART.pip;
      $("name-entry").style.display = "none";
    } else {
      var pl = state.players[w], foe = state.players[1 - w];
      title.textContent = NAMES[w] + " WINS";
      title.className = w === 1 ? "coral" : "";
      $("end-sub").textContent = ko
        ? NAMES[1 - w] + " was patched into the floor with " +
          Math.max(0, Math.ceil(state.duration - elapsed())) + " seconds to spare."
        : "Ninety seconds, " + (pl.correct + foe.correct) + " abilities fixed, " +
          (pl.wrong + foe.wrong) + " self-inflicted bugs.";
      $("end-mascot").innerHTML = w === 0 ? POP_ART.pip : POP_ART.bolt;
      $("name-entry").style.display = "";
      $("name-input").value = demo ? "" : NAMES[w];
    }
    var p = state.players[w < 0 ? 0 : w];
    $("end-stats").innerHTML =
      '<div class="stat"><small>SCORE</small><b>' + p.score.toLocaleString("en-US") + "</b><p>" +
        p.correct + " patches landed" + (ko ? ", KO bonus included" : "") + "</p></div>" +
      '<div class="stat"><small>FASTEST PATCH</small><b>' +
        (p.fastest == null ? "—" : p.fastest.toFixed(1) + "s") + "</b><p>reading is a combat skill</p></div>" +
      '<div class="stat"><small>SELF-INFLICTED BUGS</small><b>' + p.wrong + "</b><p>best streak ×" +
        Math.max(1, p.bestStreak) + " · ducks not counted</p></div>";
    paintBoards();
    if (w >= 0) {
      if (demo) setTimeout(demoSign, 1100);
      else setTimeout(function () { $("name-input").focus(); $("name-input").select(); }, 60);
    }
    state.winnerIndex = w; state.wasKO = ko;
  }

  function saveScore() {
    if (saved || !state || state.winnerIndex < 0) return;
    var p = state.players[state.winnerIndex];
    var name = POP.cleanName($("name-input").value || NAMES[state.winnerIndex]);
    writeBoard(POP.addToBoard(readBoard(),
      { name: name, score: p.score, ko: state.wasKO, correct: p.correct, at: Date.now() }));
    saved = true;
    $("name-input").value = name; $("name-input").blur();
    paintBoards(name, p.score);
    sfx.right();
  }

  /* ---------- attract loop (?demo=1) ----------
     A scripted pair of hands playing the real rules: same answer(),
     same lockouts, same damage. Used on an idle booth screen and to
     record the demo video without faking a single frame. */
  var DEMO = {
    bugs: ["giant", "ducks", "sleep", "backwards", "tiny"],
    rounds: [
      [[2.0, 1, "wrong"], [4.1, 0, "right"]],
      [[3.0, 0, "right"]],
      [[2.8, 1, "right"]],
      [[1.8, 0, "wrong"], [3.1, 1, "wrong"], [5.0, 0, "right"]],
      [[2.6, 1, "right"]],
      [[1.8, 0, "wrong"], [4.2, 1, "right"]],
      [[2.6, 0, "right"]],
      [[1.8, 1, "wrong"], [3.8, 0, "right"]],
      [[2.6, 1, "right"]],
      [[2.6, 0, "right"]],
      [[2.8, 1, "right"]],
      [[2.6, 0, "right"]],
      [[2.6, 0, "right"]]
    ]
  };
  var demoQueue = [];
  function planDemoRound(at) {
    var plan = DEMO.rounds[Math.min(state.round - 1, DEMO.rounds.length - 1)];
    demoQueue = plan.map(function (a) { return { at: at + a[0], player: a[1], kind: a[2] }; });
  }
  function runDemo(at) {
    while (demoQueue.length && at >= demoQueue[0].at) {
      var a = demoQueue.shift();
      var right = state.cards.findIndex(function (c) { return c.ok; });
      var wrongs = state.cards.map(function (c, i) { return i; })
        .filter(function (i) { return i !== right && state.burned.indexOf(i) < 0; });
      press(a.player, a.kind === "right" ? right : wrongs[0]);
      if (busy) { demoQueue = []; return; }
    }
  }
  function demoSign() {
    var name = "ACE", i = 0, input = $("name-input");
    input.focus();
    (function type() {
      if (i <= name.length) { input.value = name.slice(0, i++); setTimeout(type, 240); }
      else setTimeout(saveScore, 420);
    })();
  }

  /* ---------- keys ---------- */
  var MAP = {};
  KEYS.forEach(function (row, p) { row.forEach(function (k, i) { MAP[k] = [p, i]; }); });
  ["1", "2", "3"].forEach(function (k, i) { MAP[k] = [0, i]; });
  MAP.ARROWLEFT = [1, 0]; MAP.ARROWDOWN = [1, 1]; MAP.ARROWRIGHT = [1, 2];

  addEventListener("keydown", function (e) {
    var key = (e.key || "").toUpperCase();
    if (screen === "end" && document.activeElement === $("name-input")) {
      if (key === "ENTER") { e.preventDefault(); saveScore(); }
      if (key === "ESCAPE") $("name-input").blur();
      return;
    }
    if (key === " " || key === "SPACEBAR") {
      e.preventDefault();
      if (screen === "title" || screen === "end") startMatch();
      else if (screen === "board" && !params.has("board")) show("title");
      return;
    }
    if (key === "M") { muted = !muted; if (!muted) sfx.deal(); return; }
    if (screen === "title") {
      if (key === "B") setBot(!bot);
      if (key === "L") { paintBoards(); show("board"); }
      return;
    }
    if (screen === "board") { if (!params.has("board")) show("title"); return; }
    if (screen === "end") {
      if (key === "T") show("title");
      if (key === "L") { paintBoards(); show("board"); }
      if (key === "ENTER") saveScore();
      return;
    }
    if (screen === "game") {
      if (key === "P" || key === "ESCAPE") {
        if (pausedAt) { startedAt += performance.now() - pausedAt; pausedAt = 0;
          $("countdown").classList.remove("on"); }
        else { pausedAt = performance.now();
          $("countdown").innerHTML = "<span>PAUSED</span>"; $("countdown").classList.add("on"); }
        return;
      }
      var hit = MAP[key];
      if (hit) { e.preventDefault(); if (!(bot && !demo && hit[0] === 1)) press(hit[0], hit[1]); }
    }
  });
  /* Mouse/touch works too — a booth touchscreen should not be a dead end.
     A click counts for player 1, a right-side click for player 2. */
  $("cards").addEventListener("pointerdown", function (e) {
    var card = e.target.closest(".card"); if (!card) return;
    var i = Number(card.id.split("-")[1]);
    press(e.clientX > innerWidth / 2 && !bot ? 1 : 0, i);
  });
  $("screen-title").addEventListener("pointerdown", function () {
    if (screen === "title" && !params.has("demo")) startMatch();
  });

  /* ---------- boot ---------- */
  if (params.has("board")) { show("board"); paintBoards(); }
  else if (params.has("demo")) {
    setTimeout(function () { startMatch({ demo: DEMO, seed: 20270113 }); },
               Number(params.get("wait") || 2600));
  }
  window.__pop = { press: press, start: startMatch, state: function () { return state; },
                   screen: function () { return screen; } };
})();
