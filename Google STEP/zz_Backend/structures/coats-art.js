// Hand-drawn parts of the coat room, as SVG text. Rope cards and the sled come from snowman-art.js; the flag, boards and ghost from lodge-art.js.
window.CoatArt = (() => {
  const W = 1140, H = 430, CARD = 66, GAP = 98, TOP = 124;
  const COLORS = ["#F49C88", "#6DB5FF", "#FFCB58", "#8FDCC8", "#BDB4F0"];
  // Where everything stands. Two words use two ropes.
  function plan(s) {
    const cols = s.cards.length ? Math.max(...s.cards.map((c, k) => (c.col ?? k) + 1)) : 0, left = 320 - CARD * (cols - 1) / 2, two = s.cards.some(c => c.row === 1);
    const boards = { two: ["need"], run: ["length", "best"], sum: ["sum", "ans"], map: ["x"] }[s.mode] || [], bx = boards.length === 1 ? [320] : [225, 415];
    return {
      cols, two, cardY: two ? 150 : 160, flagY: two ? 236 : 244, x: k => left + CARD * k, at: (c, k) => [left + CARD * (c.col ?? k), c.row ? 316 : two ? 150 : 160],
      hook: j => 650 + GAP * j, coatY: (n, j) => TOP + j * Math.min(66, 224 / Math.max(1, n - 1)),
      sled: s.mode === "set" ? [300, 376] : null, boards: Object.fromEntries(boards.map((name, j) => [name, [bx[j], 338]]))
    };
  }
  // The wall with its rail. Coats hang from the hooks at TOP.
  const wall = `<path class="ink boards" d="M592 92q256-6 508 0l3 314q-256 6-514 0Z"/><path class="planks" d="M594 170q254-5 506 0M592 248q254 5 510 0M592 326q254-4 510 0"/><path class="ink snowcap" d="M578 96q-2-15 18-17 252-9 500 0 21 2 19 17-14 8-34 2-30 9-62 1-50 8-98-1-60 9-120 1-58 7-112 0-46 7-76-2-20 6-35-1Z"/>`;
  const hook = j => `<rect class="hit" x="-47" y="-34" width="94" height="312"/><rect class="ring" x="-46" y="-32" width="92" height="310" rx="22"/><path class="ink plaque" d="M-17-27q17-3 35 0l1 21q-19 3-37 0Z"/><text class="index" y="-10">${j}</text><path class="ink peghook" d="M0-6V3q0 8 8 8"/>`;
  // Hangs from 0. The key is on the tag and the value is in the pocket.
  const coat = (key, value) => { const only = value === undefined; return `<rect class="hit" x="-44" y="0" width="88" height="70"/><g class="cloak">
      <path class="ink wool" style="fill:${COLORS[Math.abs(typeof key === "string" ? key.charCodeAt(0) : key) % 5]}" d="M-9 8Q0 1 9 8l21 6 13 29-13 6-4-9 1 28q-27 4-54 0l1-28-4 9-13-6 13-29Z"/><path class="seam" d="M0 12v8M0 45v22"/>
      <path class="ink tag" d="${only ? "M-22 21q22-3 44 0v23q-22 3-44 0Z" : "M-30 21q15-3 31 0v23q-16 3-31 0Z"}"/><text class="word key" x="${only ? 0 : -14.5}" y="39"${!only && String(key).length > 2 ? ` style="font-size:${String(key).length > 3 ? 11 : 14}px"` : ""}>${key}</text>
      ${only ? "" : `<path class="ink pocket" d="M4 23h25v17q-12 9-25 0Z"/><text class="word value" x="16.500" y="39">${value}</text>`}
      <rect class="ring" x="-45" y="2" width="90" height="70" rx="20"/></g>`; };
  return { W, H, CARD, TOP, plan, wall, hook, coat };
})();
