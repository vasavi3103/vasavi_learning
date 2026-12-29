// Hand-drawn parts of the snowman page, as SVG text. The flag, the board and the ghost come from lodge-art.js.
window.SnowArt = (() => {
  const W = 1140, H = 430, GAP = 66, RISE = 30, HEAD = 256;   // RISE: how much of a hat shows under the next one.
  const COLORS = ["#F49C88", "#8FDCC8", "#FFCB58", "#BDB4F0"];
  const wob = (i, by) => ((i * 37 + 11) % 7 - 3) / 3 * by;

  // Where everything stands. rows: 2 when an array lies under the cards.
  function plan(s, board) {
    const n = s.cards.length, mid = n ? 320 : 0, left = mid - GAP * (n - 1) / 2, two = s.slots || s.cells;
    const man = s.slots ? 860 : board ? n ? 725 : 520 : n ? 790 : 540;
    const count = s.slots ? s.slots.length : n, boxGap = s.slots ? 80 : GAP, boxLeft = 330 - boxGap * (count - 1) / 2;
    return {
      n, man, cardY: s.slots ? 150 : two ? 185 : 262, flagY: s.slots ? 234 : two ? 269 : 346, boxY: s.slots ? 292 : 326, topY: 376,
      x: k => left + GAP * k, box: k => s.cells ? left + GAP * k : boxLeft + boxGap * k, boxes: two ? count : 0,
      hat: k => HEAD - RISE * k, sled: s.slots ? null : man + (board ? 165 : 185), board: board ? man + 300 : null
    };
  }
  const snowman = `<ellipse class="cast" cy="412" rx="104" ry="13"/>
    <path class="ink arm" d="M-46 338q-30-6-50-34m18 19-19 2m25 5-4-19M47 336q31-9 49-39m-17 21 20 0m-26 7 3-19"/>
    <path class="ink ball" d="M-59 372c-3-35 22-60 58-61 38 0 63 25 61 62-2 27-24 39-61 39-36 0-56-13-58-40Z"/>
    <path class="dent" d="M-46 388q18 17 50 16M-48 356q3-14 12-23"/>
    <path class="ink ball" d="M-37 289c-1-23 15-38 38-38 22 0 38 15 37 38-1 21-15 33-38 33-22 0-36-11-37-33Z"/>
    <path class="ink scarf" d="M-35 309q34 17 70 0l5 12q-39 21-80 1ZM14 322l21-4 9 39-20 5Z"/><path class="dent" d="m27 353 16-4"/>
    <g class="eyes"><circle cx="-13" cy="280" r="4.200"/><circle cx="13" cy="280" r="4.200"/></g>
    <path class="ink carrot" d="M-3 287q12-3 31 7-19 5-30 2-6-5-1-9Z"/><path class="ink smile" d="M-13 302q10 8 21 3"/>
    <circle class="coal" cy="352" r="4.500"/><circle class="coal" cx="1" cy="374" r="4.500"/>`;
  const hat = (v, k, tag) => `<rect class="hit" x="-52" y="-28" width="104" height="30"/><g class="felt" style="--felt:${COLORS[k % 4]}">
      <path class="ink crown" d="M-33-5-30-39q30-7 60 0l3 34Z"/><path class="fold" d="M-24-34q23-4 48 0"/>
      <path class="ink brim" d="M-49-6q49-6 98 0 5 5-1 8-48 5-96 0-6-4-1-8Z"/><text class="word" y="-12"></text>
      <path class="halo" d="M-49-6-33-8-30-39q30-7 60 0l3 31 16 2 0 8q-49 5-98 0Z"/></g>
      ${tag === undefined ? "" : `<g class="mintag" transform="translate(86 -9)"><path class="thread" d="M-38 6-27 0"/><path class="ink paper" d="M-27-9-19-13h46V9h-46l-8-4Z"/><text y="4">${tag}</text></g>`}`;
  // A card on the rope. does: the small word on a command card.
  const card = (v, does, k) => `<g transform="rotate(${wob(k, 1.8)})"><rect class="hit" x="-33" y="-40" width="66" height="76"/><path class="ink sheet" d="M-27-29q27-3 54 0l1 57q-27 3-56 0Z"/>
      <path class="ink peg" d="M-5-40h10v20H-5Z"/>${does ? `<text class="does" y="${v === undefined ? 8 : -5}">${does}</text>` : ""}${v === undefined ? "" : `<text class="word" y="${does ? 19 : 11}">${v}</text>`}
      <g class="back"><path class="ink sheet" d="M-27-29q27-3 54 0l1 57q-27 3-56 0Z"/><path class="flake" d="M0-14V22M-15-5 15 13M-15 13 15-5"/><path class="ink peg" d="M-5-40h10v20H-5Z"/></g><rect class="ring" x="-33" y="-35" width="66" height="69" rx="15"/></g>`;
  const box = (k, w) => `<rect class="hit" x="${-w / 2}" y="-34" width="${w}" height="68"/><rect class="ink block" x="${-w / 2 + 3}" y="-27" width="${w - 6}" height="54" rx="12"/><text class="at" x="${-w / 2 + 10}" y="-13">${k}</text><text class="word" y="13"></text><rect class="ring" x="${-w / 2}" y="-31" width="${w}" height="62" rx="15"/>`;
  const sled = `<ellipse class="cast" cy="26" rx="62" ry="8"/><path class="ink runner" d="M-52 22H42q18 0 16-19M-32 21V2M28 21V2"/><path class="ink plank" d="M-54-8q52-3 104 0l1 11q-52 3-106 0Z"/><path class="ink rope" d="M52-2q26-6 24-29"/>
      <text class="out" y="-20">pop</text><rect class="hit" x="-66" y="-58" width="150" height="96"/><rect class="ring" x="-66" y="-46" width="146" height="82" rx="20"/>`;
  return { W, H, HEAD, RISE, plan, snowman, hat, card, box, sled };
})();
