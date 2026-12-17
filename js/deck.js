/* Patch or Perish — the bug deck.
 *
 * Every card is written so a non-coder can win by reading one plain-English
 * sentence, and a coder can win a half-second faster by reading the code.
 * That half-second is the whole game.
 *
 * tier 1: first 30s, obvious if you read it
 * tier 2: 30-65s, the wrong answers start looking plausible
 * tier 3: final stretch, real bug classes (off-by-one, AND/OR, null target)
 *
 * Exactly one patch per card has ok:1. test/logic.test.js enforces it.
 */
(function (root) {
  "use strict";
  var DECK = [
    // ---------------- tier 1 ----------------
    { id:"fireball-zero", tier:1, ability:"FIREBALL", glyph:"✹", ink:"#e4572e",
      symptom:"It hits the enemy… for ZERO.", broken:"damage = 0", want:"should hit for 40",
      patches:[
        { label:"Set the damage to 40", code:"damage = 40", ok:1 },
        { label:"Same zero, but louder", code:"damage = 0  // BOOM" },
        { label:"Negative damage", code:"damage = -40" } ],
      quip:"Negative damage heals them. Generous." },
    { id:"heal-enemy", tier:1, ability:"MEND", glyph:"✚", ink:"#0e7c7b",
      symptom:"Your heal keeps healing the enemy.", broken:"target = enemy", want:"heal yourself",
      patches:[
        { label:"Heal yourself", code:"target = self", ok:1 },
        { label:"Heal the referee", code:"target = referee" },
        { label:"Heal nobody, politely", code:"target = null" } ],
      quip:"The referee was already at full health." },
    { id:"dash-backwards", tier:1, ability:"DASH", glyph:"➤", ink:"#2a6fbb",
      symptom:"You dash… straight backwards.", broken:"speed = -10", want:"dash forwards",
      patches:[
        { label:"Forwards, please", code:"speed = +10", ok:1 },
        { label:"Backwards, but faster", code:"speed = -20" },
        { label:"Dash in place", code:"speed = 0" } ],
      quip:"A tactical retreat. Into a wall." },
    { id:"shield-zero", tier:1, ability:"AEGIS", glyph:"⬟", ink:"#7a4fa3",
      symptom:"The shield vanishes the instant it appears.", broken:"duration = 0s", want:"last 5 seconds",
      patches:[
        { label:"Last 5 seconds", code:"duration = 5s", ok:1 },
        { label:"Last a blink", code:"duration = 0.1s" },
        { label:"Ended yesterday", code:"duration = -5s" } ],
      quip:"Blink and you missed your own shield." },
    { id:"invisible-visible", tier:1, ability:"VANISH", glyph:"◐", ink:"#33424d",
      symptom:"You turn invisible. Everyone can still see you.", broken:"visible = true", want:"actually disappear",
      patches:[
        { label:"Actually disappear", code:"visible = false", ok:1 },
        { label:"Extremely visible", code:"visible = \"very\"" },
        { label:"Also glow in the dark", code:"glow = true" } ],
      quip:"Stealth, but make it a lighthouse." },
    { id:"arrow-feet", tier:1, ability:"PIERCING ARROW", glyph:"➶", ink:"#b7791f",
      symptom:"Every arrow lands in your own shoes.", broken:"aim = self.feet", want:"aim at the enemy",
      patches:[
        { label:"Aim at the enemy", code:"aim = enemy", ok:1 },
        { label:"Aim at the sky", code:"aim = clouds" },
        { label:"New shoes, same bug", code:"shoes = \"fancy\"" } ],
      quip:"The clouds had it coming, honestly." },
    { id:"freeze-hot", tier:1, ability:"DEEP FREEZE", glyph:"❄", ink:"#2a6fbb",
      symptom:"Your freeze ray is boiling hot.", broken:"temp = +90°C", want:"freeze them solid",
      patches:[
        { label:"Freeze them solid", code:"temp = -20°C", ok:1 },
        { label:"One degree hotter", code:"temp = +91°C" },
        { label:"Room temperature", code:"temp = 22°C" } ],
      quip:"Room-temperature ray. Devastating." },
    { id:"jump-tiny", tier:1, ability:"LEAP", glyph:"▲", ink:"#0e7c7b",
      symptom:"The mighty leap rises one centimetre.", broken:"jumpPower = 1", want:"leap power 12",
      patches:[
        { label:"Real leap power", code:"jumpPower = 12", ok:1 },
        { label:"A slightly bigger hop", code:"jumpPower = 2" },
        { label:"Leap downwards", code:"jumpPower = -12" } ],
      quip:"The floor says hello." },

    // ---------------- tier 2 ----------------
    { id:"cooldown-forever", tier:2, ability:"ULTIMATE", glyph:"★", ink:"#e4572e",
      symptom:"Cooldown: 9,999 seconds. See you next week.", broken:"cooldown = 9999s", want:"ready again in 4s",
      patches:[
        { label:"Ready in 4 seconds", code:"cooldown = 4s", ok:1 },
        { label:"Ready in 4 hours", code:"cooldown = 4h" },
        { label:"Ready never, twice", code:"cooldown = 9999s * 2" } ],
      quip:"Four hours. The match is ninety seconds." },
    { id:"crit-never", tier:2, ability:"CRITICAL EYE", glyph:"◎", ink:"#b7791f",
      symptom:"Critical hits should land 1 time in 4. They never do.", broken:"critChance = 0%", want:"1 in 4",
      patches:[
        { label:"One in four", code:"critChance = 25%", ok:1 },
        { label:"One in four hundred", code:"critChance = 0.25%" },
        { label:"Zero, with confidence", code:"critChance = 0.0%" } ],
      quip:"0.25% is a lottery, not a build." },
    { id:"aoe-tiny", tier:2, ability:"METEOR", glyph:"☄", ink:"#e4572e",
      symptom:"The meteor's blast is the size of a coin.", broken:"radius = 0.1m", want:"a 5-metre blast",
      patches:[
        { label:"Five-metre blast", code:"radius = 5m", ok:1 },
        { label:"Two coins wide", code:"radius = 0.2m" },
        { label:"Blast goes inwards", code:"radius = -5m" } ],
      quip:"A meteor for ants." },
    { id:"poison-heals", tier:2, ability:"VENOM", glyph:"☣", ink:"#4c7a1f",
      symptom:"Your poison is restoring the enemy's health.", broken:"enemy.hp += 5 /s", want:"drain 5 per second",
      patches:[
        { label:"Drain their health", code:"enemy.hp -= 5 /s", ok:1 },
        { label:"Heal them twice as fast", code:"enemy.hp += 10 /s" },
        { label:"Poison does nothing", code:"enemy.hp += 0 /s" } ],
      quip:"That is a smoothie, not a venom." },
    { id:"teleport-nowhere", tier:2, ability:"BLINK", glyph:"✦", ink:"#7a4fa3",
      symptom:"You teleport to exactly where you already are.", broken:"x = x + 0", want:"jump 8 metres ahead",
      patches:[
        { label:"Jump 8 metres ahead", code:"x = x + 8", ok:1 },
        { label:"Back to the spawn point", code:"x = 0" },
        { label:"Same spot, new variable", code:"x = x" } ],
      quip:"Spawn point. The scenic route." },
    { id:"ult-101", tier:2, ability:"STARFALL", glyph:"★", ink:"#33424d",
      symptom:"Needs 101% charge. The meter stops at 100%.", broken:"needs = 101%", want:"fire at full charge",
      patches:[
        { label:"Fire at full charge", code:"needs = 100%", ok:1 },
        { label:"Needs a thousand percent", code:"needs = 1000%" },
        { label:"Empty the meter", code:"charge = 0%" } ],
      quip:"Maths remains undefeated." },
    { id:"regen-dead", tier:2, ability:"SECOND WIND", glyph:"✚", ink:"#0e7c7b",
      symptom:"Health regen only switches on after you die.", broken:"if hp == 0: regen()", want:"regen while alive",
      patches:[
        { label:"Regen while alive", code:"if hp > 0: regen()", ok:1 },
        { label:"Regen when extra dead", code:"if hp < 0: regen()" },
        { label:"Never regen", code:"if false: regen()" } ],
      quip:"Extra dead is still dead." },
    { id:"haste-1x", tier:2, ability:"HASTE", glyph:"»", ink:"#2a6fbb",
      symptom:"Speed boost multiplies your speed by exactly one.", broken:"speed = speed * 1.0", want:"50% faster",
      patches:[
        { label:"Fifty percent faster", code:"speed = speed * 1.5", ok:1 },
        { label:"Half speed", code:"speed = speed * 0.5" },
        { label:"One percent faster", code:"speed = speed * 1.01" } ],
      quip:"1.01×. Feel the breeze." },
    { id:"homing-sender", tier:2, ability:"SEEKER", glyph:"➶", ink:"#e4572e",
      symptom:"The homing missile homes in on whoever fired it.", broken:"lock = sender", want:"lock onto the enemy",
      patches:[
        { label:"Lock onto the enemy", code:"lock = enemy", ok:1 },
        { label:"Lock onto the moon", code:"lock = moon" },
        { label:"Lock onto itself", code:"lock = missile" } ],
      quip:"The moon is out of range. Probably." },
    { id:"wall-allies", tier:2, ability:"BULWARK", glyph:"▦", ink:"#b7791f",
      symptom:"Your wall blocks your own team and lets enemies stroll in.", broken:"blocks = allies", want:"block the enemy",
      patches:[
        { label:"Block the enemy", code:"blocks = enemies", ok:1 },
        { label:"Block everyone forever", code:"blocks = everyone" },
        { label:"Decorative wall", code:"blocks = nobody" } ],
      quip:"A very pretty suggestion of a wall." },

    // ---------------- tier 3 ----------------
    { id:"off-by-one", tier:3, ability:"ARROW STORM", glyph:"➶", ink:"#b7791f",
      symptom:"Promises 5 arrows. Fires 4. Every single time.", broken:"for i in 0..4: shoot()", want:"all 5 arrows",
      patches:[
        { label:"Count all five", code:"for i in 0..5: shoot()", ok:1 },
        { label:"Count to three", code:"for i in 0..3: shoot()" },
        { label:"Just the last arrow", code:"i = 4; shoot()" } ],
      quip:"Off by one. The oldest bug in the book." },
    { id:"exactly-20", tier:3, ability:"EXECUTE", glyph:"✂", ink:"#33424d",
      symptom:"Finishes enemies at 20 HP or less — except exactly 20.", broken:"if enemy.hp < 20", want:"20 or less, included",
      patches:[
        { label:"Include exactly 20", code:"if enemy.hp <= 20", ok:1 },
        { label:"Only below 19", code:"if enemy.hp < 19" },
        { label:"Only the already-dead", code:"if enemy.hp == 0" } ],
      quip:"One equals sign. One survivor." },
    { id:"and-or", tier:3, ability:"DRAGONFORM", glyph:"★", ink:"#e4572e",
      symptom:"Needs level 6 AND full mana. Fires at level 1 with mana.", broken:"level >= 6 OR mana full", want:"both conditions",
      patches:[
        { label:"Require both", code:"level >= 6 AND mana full", ok:1 },
        { label:"Require neither", code:"true OR true" },
        { label:"Level 60 or mana", code:"level >= 60 OR mana full" } ],
      quip:"OR is how level-1 dragons happen." },
    { id:"not-shield", tier:3, ability:"AEGIS II", glyph:"⬟", ink:"#7a4fa3",
      symptom:"The shield blocks damage only while it is switched OFF.", broken:"if not shield: block()", want:"block while shield is on",
      patches:[
        { label:"Block while it's on", code:"if shield: block()", ok:1 },
        { label:"Double negative, same bug", code:"if not not not shield" },
        { label:"Block on Tuesdays", code:"if tuesday: block()" } ],
      quip:"Tuesday builds are not a strategy." },
    { id:"buff-replaces", tier:3, ability:"RAGE STACKS", glyph:"▲", ink:"#e4572e",
      symptom:"Each hit should add rage. It resets to 5 instead.", broken:"rage = 5", want:"rage keeps stacking",
      patches:[
        { label:"Add to the stack", code:"rage += 5", ok:1 },
        { label:"Subtract the rage", code:"rage -= 5" },
        { label:"Five, but in bold", code:"rage = 5  // RAGE" } ],
      quip:"= overwrites. += remembers." },
    { id:"null-target", tier:3, ability:"CHAIN LIGHTNING", glyph:"⚡", ink:"#2a6fbb",
      symptom:"No enemy in range? The whole ability crashes.", broken:"zap(nearestEnemy)  // may be none", want:"wait if nobody is there",
      patches:[
        { label:"Check someone is there first", code:"if enemy: zap(enemy)", ok:1 },
        { label:"Crash, but with fireworks", code:"zap(none)  // ✹✹✹" },
        { label:"Zap the nearest chair", code:"zap(chair)" } ],
      quip:"The chair never stood a chance." },
    { id:"respawn-order", tier:3, ability:"REBIRTH", glyph:"↺", ink:"#0e7c7b",
      symptom:"You respawn, then the game notices you died and kills you again.", broken:"respawn(); checkDeath()", want:"right order, once",
      patches:[
        { label:"Check death, then respawn", code:"checkDeath(); respawn()", ok:1 },
        { label:"Respawn twice, die twice", code:"respawn(); respawn()" },
        { label:"Never check anything", code:"respawn()  // yolo" } ],
      quip:"Order of operations, order of funerals." },
    { id:"half-of-7", tier:3, ability:"SPLIT DAMAGE", glyph:"÷", ink:"#33424d",
      symptom:"Half of 7 damage comes out as 3. The .5 just vanishes.", broken:"7 / 2 = 3  (integers)", want:"keep the half point",
      patches:[
        { label:"Use decimals", code:"7.0 / 2 = 3.5", ok:1 },
        { label:"Round down harder", code:"7 // 2 = 3" },
        { label:"Keep only the remainder", code:"7 % 2 = 1" } ],
      quip:"Integer division ate your damage." },
    { id:"percent", tier:3, ability:"GIANT SLAYER", glyph:"%", ink:"#4c7a1f",
      symptom:"20% of a 200 HP boss should be 40. It deals 0.2.", broken:"200 * 0.001", want:"a real fifth",
      patches:[
        { label:"A real fifth", code:"200 * 0.20 = 40", ok:1 },
        { label:"Two percent", code:"200 * 0.02 = 4" },
        { label:"Twenty times the boss", code:"200 * 20" } ],
      quip:"Decimals: small dots, huge boss fights." },
    { id:"copy-not-ref", tier:3, ability:"MIRROR IMAGE", glyph:"◐", ink:"#7a4fa3",
      symptom:"Your clone shares your health bar. Hit the clone, you bleed.", broken:"clone.hp = my.hp  (same bar)", want:"the clone gets its own",
      patches:[
        { label:"Give the clone its own bar", code:"clone.hp = copy(my.hp)", ok:1 },
        { label:"Share with the enemy too", code:"enemy.hp = my.hp" },
        { label:"No health bar for anyone", code:"hp = none" } ],
      quip:"One health bar, three victims." }
  ];
  if (typeof module !== "undefined" && module.exports) module.exports = DECK;
  root.POP_DECK = DECK;
})(typeof window !== "undefined" ? window : globalThis);
