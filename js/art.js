/* Patch or Perish — original sticker art, drawn as code.
 *
 * Pip the cat and Bolt the fox are ours: no team logos, no game IP, no stock
 * assets, no image files at all. Inline SVG also means the booth build is a
 * folder of text that works offline and scales to any monitor.
 * Style: paper diorama / sticker sheet — thick ink, flat colour, stitched
 * patches. Deliberately not neon-on-black canvas.
 */
(function (root) {
  "use strict";
  var INK = "#1e2a32";
  function s(inner, cls) {
    return '<svg class="' + (cls || "mascot") + '" viewBox="0 0 320 384" ' +
      'xmlns="http://www.w3.org/2000/svg" stroke="' + INK + '" stroke-width="5" ' +
      'stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + inner + "</svg>";
  }

  /* PIP — Player 1. A slate cat in a teal hoodie who has seen your code. */
  var PIP = s(
    // tail, curled, with a stitched patch on it
    '<path d="M74 316 C18 306 10 238 44 214 C66 199 92 214 84 238 C78 256 58 254 58 240" fill="none" stroke="#3d5a6b" stroke-width="26"/>' +
    '<path d="M74 316 C18 306 10 238 44 214 C66 199 92 214 84 238 C78 256 58 254 58 240" fill="none" stroke-width="5" opacity=".0"/>' +
    '<circle cx="58" cy="238" r="14" fill="#f2b705"/>' +
    // boots + legs
    '<path d="M118 322 h34 v34 h-34z" fill="#2b3f4c"/><path d="M176 322 h34 v34 h-34z" fill="#2b3f4c"/>' +
    '<path d="M102 350 q-6 22 14 22 h46 q10 0 8-12 l-4-10 h-64z" fill="#e4572e"/>' +
    '<path d="M168 350 q-4 22 16 22 h48 q12 0 8-12 l-6-10 h-66z" fill="#e4572e"/>' +
    '<path d="M104 366 h66 M170 366 h68" stroke="#fff6e3" stroke-width="6"/>' +
    // hoodie body
    '<path d="M86 214 q-14 78 6 122 q70 18 140 0 q20-44 6-122 q-76-26-152 0z" fill="#0e7c7b"/>' +
    '<path d="M86 214 q-14 78 6 122 q26 7 54 8 l-8-138 q-28 1-52 8z" fill="#0a6362" stroke="none"/>' +
    '<path d="M162 206 v140" stroke="#083f3e" stroke-width="5"/>' +
    // kangaroo pocket + stitched code patch
    '<path d="M118 292 h88 l-12 44 h-64z" fill="#0a6362"/>' +
    '<g transform="rotate(-8 128 256)"><rect x="100" y="236" width="58" height="40" rx="7" fill="#f2b705"/>' +
    '<rect x="106" y="242" width="46" height="28" rx="5" fill="none" stroke="#fff6e3" stroke-width="3" stroke-dasharray="5 5"/>' +
    '<text x="129" y="265" text-anchor="middle" font-family="DejaVu Sans Mono,monospace" font-size="19" font-weight="bold" fill="#1e2a32" stroke="none">&lt;/&gt;</text></g>' +
    // left arm down, paw in pocket
    '<path d="M92 222 q-34 22-26 74 q4 24 28 22 q20-2 18-26 l-4-58z" fill="#0a6362"/>' +
    '<ellipse cx="86" cy="316" rx="19" ry="16" fill="#f3e2c7"/>' +
    // right arm raised with a wrench
    '<path d="M232 220 q44-6 52-52 q4-22-16-28 q-20-6-28 14 l-18 44z" fill="#0e7c7b"/>' +
    '<g transform="rotate(24 272 128)"><rect x="262" y="78" width="19" height="86" rx="9" fill="#9fb3bd"/>' +
    '<path d="M246 52 a28 28 0 1 0 50 22 l-20-8 2-20z" fill="#c3d2da"/>' +
    '<circle cx="271" cy="152" r="7" fill="#f3e9d2"/></g>' +
    '<ellipse cx="268" cy="150" rx="20" ry="18" fill="#f3e2c7"/>' +
    '<path d="M256 142 v14 M270 140 v16" stroke-width="4"/>' +
    // scarf
    '<path d="M104 198 q58 26 116 0 l6 26 q-64 28-128 0z" fill="#f2b705"/>' +
    '<path d="M206 216 l26 6-8 54-26-8z" fill="#e0a400"/><path d="M200 268 l-4 14 M212 272 l-2 14 M224 276 v12" stroke="#b7791f" stroke-width="4"/>' +
    // ears
    '<path d="M82 96 L66 22 q-2-12 10-8 l62 34z" fill="#3d5a6b"/>' +
    '<path d="M242 96 L258 22 q2-12-10-8 l-62 34z" fill="#3d5a6b"/>' +
    '<path d="M84 82 L76 38 l40 24z" fill="#e89a8a" stroke-width="4"/>' +
    '<path d="M240 82 L248 38 l-40 24z" fill="#e89a8a" stroke-width="4"/>' +
    // head
    '<ellipse cx="162" cy="128" rx="92" ry="82" fill="#46687c"/>' +
    '<path d="M162 46 q-10-18 6-24 q4 12 14 14 q10-10 20-6 q-6 16-20 22z" fill="#46687c"/>' +
    // stripes
    '<path d="M128 52 l6 22 M162 47 v24 M196 52 l-6 22" stroke="#2b3f4c" stroke-width="7"/>' +
    // muzzle
    '<ellipse cx="162" cy="168" rx="56" ry="40" fill="#f3e2c7" stroke-width="4"/>' +
    '<path d="M148 150 q14-8 28 0 q-2 14-14 16 q-12-2-14-16z" fill="#e4572e"/>' +
    '<path d="M162 166 v10 M162 176 q-12 12-26 4 M162 176 q12 14 28 4" fill="none" stroke-width="4.5"/>' +
    // eyes: determined, looking at the enemy
    '<ellipse cx="118" cy="122" rx="21" ry="25" fill="#fff6e3"/>' +
    '<ellipse cx="206" cy="122" rx="21" ry="25" fill="#fff6e3"/>' +
    '<ellipse cx="126" cy="126" rx="10" ry="15" fill="#1e2a32" stroke="none"/>' +
    '<ellipse cx="214" cy="126" rx="10" ry="15" fill="#1e2a32" stroke="none"/>' +
    '<circle cx="130" cy="119" r="4.5" fill="#fff" stroke="none"/><circle cx="218" cy="119" r="4.5" fill="#fff" stroke="none"/>' +
    '<path d="M94 92 l44 12 M230 92 l-44 12" stroke-width="8"/>' +
    // whiskers + bandage
    '<path d="M96 162 l-44-8 M98 178 l-42 6 M228 162 l44-8 M226 178 l42 6" stroke="#fff6e3" stroke-width="4"/>' +
    '<g transform="rotate(-24 96 188)"><rect x="68" y="178" width="56" height="20" rx="10" fill="#e8c39a" stroke-width="4"/>' +
    '<rect x="88" y="178" width="17" height="20" fill="#f3e2c7" stroke-width="3"/></g>' +
    // headset: band, cups, mic boom
    '<path d="M74 128 q-4-88 88-92 q92 4 88 92" fill="none" stroke="#1e2a32" stroke-width="11"/>' +
    '<rect x="52" y="112" width="38" height="62" rx="17" fill="#f2b705"/>' +
    '<rect x="234" y="112" width="38" height="62" rx="17" fill="#f2b705"/>' +
    '<circle cx="71" cy="143" r="11" fill="#1e2a32" stroke="none"/><circle cx="253" cy="143" r="11" fill="#1e2a32" stroke="none"/>' +
    '<path d="M66 172 q6 34 52 36" fill="none" stroke-width="6"/>' +
    '<ellipse cx="126" cy="208" rx="14" ry="9" fill="#1e2a32"/>'
  );

  /* BOLT — Player 2. A fox with goggles, a cable for a scarf, zero patience. */
  var BOLT = s(
    // enormous tail
    '<path d="M252 330 q66-10 58-84 q-6-58-52-72 q-30-9-38 18 q-6 22 14 34 q-24 44-6 104z" fill="#d96c26"/>' +
    '<path d="M310 246 q-6-58-52-72 q-30-9-38 18 q-4 14 4 24 q22-8 34 8 q16-12 30-2 q10 8 22 24z" fill="#f6ead2" stroke-width="4"/>' +
    // boots + legs
    '<path d="M110 322 h34 v34 h-34z" fill="#33261d"/><path d="M170 322 h34 v34 h-34z" fill="#33261d"/>' +
    '<path d="M94 350 q-6 22 14 22 h46 q10 0 8-12 l-4-10 h-64z" fill="#2a6fbb"/>' +
    '<path d="M162 350 q-4 22 16 22 h48 q12 0 8-12 l-6-10 h-66z" fill="#2a6fbb"/>' +
    '<path d="M96 366 h66 M164 366 h68" stroke="#fff6e3" stroke-width="6"/>' +
    // jacket, open over a cream tee
    '<path d="M80 212 q-16 80 4 124 q72 18 144 0 q20-44 4-124 q-76-26-152 0z" fill="#c93b22"/>' +
    '<path d="M126 202 l30 26 30-26 8 140 q-38 8-76 0z" fill="#f6ead2"/>' +
    '<path d="M126 202 l30 26-14 20-30-34z M186 202 l-30 26 14 20 30-34z" fill="#a52d17"/>' +
    '<text x="156" y="292" text-anchor="middle" font-family="DejaVu Sans Mono,monospace" font-size="21" font-weight="bold" fill="#c93b22" stroke="none">v2.0</text>' +
    '<path d="M122 306 h68" stroke="#d8c8a6" stroke-width="5"/>' +
    // stitched patch on the jacket
    '<g transform="rotate(9 96 272)"><rect x="72" y="252" width="48" height="42" rx="7" fill="#2a6fbb"/>' +
    '<rect x="78" y="258" width="36" height="30" rx="5" fill="none" stroke="#fff6e3" stroke-width="3" stroke-dasharray="5 5"/>' +
    '<path d="M100 262 l-12 14 h9 l-5 14 16-17 h-10z" fill="#f2b705" stroke-width="3"/></g>' +
    // right arm down
    '<path d="M228 220 q36 20 30 74 q-4 24-28 24 q-20 0-19-24 l3-58z" fill="#a52d17"/>' +
    '<ellipse cx="236" cy="316" rx="19" ry="16" fill="#f6ead2"/>' +
    // left arm raised with a screwdriver (he faces left, toward Pip)
    '<path d="M86 218 q-46-2-56-48 q-5-22 14-29 q19-7 29 12 l20 42z" fill="#c93b22"/>' +
    '<g transform="rotate(-26 48 128)"><rect x="42" y="34" width="11" height="62" fill="#c3d2da"/>' +
    '<path d="M40 34 h15 l-3-16 h-9z" fill="#9fb3bd"/>' +
    '<rect x="32" y="94" width="31" height="66" rx="14" fill="#2a6fbb"/>' +
    '<path d="M42 104 v46 M54 104 v46" stroke="#1d4e82" stroke-width="5"/></g>' +
    '<ellipse cx="52" cy="148" rx="20" ry="18" fill="#f6ead2"/>' +
    '<path d="M42 140 v14 M56 138 v16" stroke-width="4"/>' +
    // cable scarf with a plug
    '<path d="M98 196 q58 28 116 0" fill="none" stroke="#1e2a32" stroke-width="13"/>' +
    '<path d="M98 196 q58 28 116 0" fill="none" stroke="#2a6fbb" stroke-width="7"/>' +
    '<path d="M212 204 q26 30 12 66" fill="none" stroke="#2a6fbb" stroke-width="7"/>' +
    '<g transform="rotate(14 224 282)"><rect x="208" y="268" width="32" height="30" rx="7" fill="#1e2a32"/>' +
    '<path d="M216 298 v14 M232 298 v14" stroke="#9fb3bd" stroke-width="6"/></g>' +
    // ears, tall and smug
    '<path d="M84 100 L58 8 q-3-13 10-7 l70 42z" fill="#d96c26"/>' +
    '<path d="M228 100 L254 8 q3-13-10-7 l-70 42z" fill="#d96c26"/>' +
    '<path d="M84 84 L70 30 l44 28z" fill="#33261d" stroke-width="4"/>' +
    '<path d="M228 84 L242 30 l-44 28z" fill="#33261d" stroke-width="4"/>' +
    // head with cheek fluff
    '<path d="M156 42 q86 0 90 76 q14 8 6 26 l-20 6 q8 20-8 30 l-18-4 q-14 30-50 30 q-36 0-50-30 l-18 4 q-16-10-8-30 l-20-6 q-8-18 6-26 q4-76 90-76z" fill="#e8833a"/>' +
    // cream muzzle, pointed
    '<path d="M92 148 q30-16 64-4 q34-12 64 4 q-6 44-36 54 q-14 12-28 12 q-14 0-28-12 q-30-10-36-54z" fill="#f6ead2" stroke-width="4"/>' +
    '<path d="M138 168 q18-9 36 0 q-3 16-18 19 q-15-3-18-19z" fill="#1e2a32"/>' +
    '<path d="M156 187 v9 M156 196 q-10 12-26 6 M156 196 q16 12 30-2" fill="none" stroke-width="4.5"/>' +
    '<path d="M176 200 l6 16 10-14z" fill="#fff6e3" stroke-width="3.5"/>' +
    // eyes, glancing left at Pip
    '<ellipse cx="112" cy="124" rx="20" ry="24" fill="#fff6e3"/>' +
    '<ellipse cx="200" cy="124" rx="20" ry="24" fill="#fff6e3"/>' +
    '<ellipse cx="104" cy="128" rx="10" ry="15" fill="#1e2a32" stroke="none"/>' +
    '<ellipse cx="192" cy="128" rx="10" ry="15" fill="#1e2a32" stroke="none"/>' +
    '<circle cx="108" cy="121" r="4.5" fill="#fff" stroke="none"/><circle cx="196" cy="121" r="4.5" fill="#fff" stroke="none"/>' +
    '<path d="M88 94 l46 10 M224 94 l-46 10" stroke-width="8"/>' +
    // goggles pushed up on the forehead
    '<path d="M70 74 q86-30 172 0" fill="none" stroke="#33261d" stroke-width="10"/>' +
    '<circle cx="112" cy="66" r="30" fill="#bfe0e8"/><circle cx="200" cy="66" r="30" fill="#bfe0e8"/>' +
    '<circle cx="112" cy="66" r="30" fill="none" stroke="#33261d" stroke-width="8"/>' +
    '<circle cx="200" cy="66" r="30" fill="none" stroke="#33261d" stroke-width="8"/>' +
    '<path d="M142 62 h28" stroke="#33261d" stroke-width="9"/>' +
    '<path d="M94 84 l26-34 M182 84 l26-34" stroke="#fff" stroke-width="8" opacity=".85"/>'
  );

  /* One rubber duck. It rains about fourteen of these. */
  var DUCK = '<svg viewBox="0 0 64 56" xmlns="http://www.w3.org/2000/svg" stroke="' + INK +
    '" stroke-width="3.5" stroke-linejoin="round"><path d="M8 40 q-4-16 12-20 q-2-14 12-16 q13-2 16 10 q10 2 10 12 q0 14-16 18 q-24 6-34-4z" fill="#f2b705"/>' +
    '<path d="M44 14 q14-4 16 3 q-6 7-16 5z" fill="#e4572e"/><circle cx="38" cy="13" r="3.4" fill="#1e2a32" stroke="none"/>' +
    '<path d="M16 34 q12-8 24-2 q-8 10-24 2z" fill="#e0a400"/></svg>';

  root.POP_ART = { pip: PIP, bolt: BOLT, duck: DUCK };
})(typeof window !== "undefined" ? window : globalThis);
