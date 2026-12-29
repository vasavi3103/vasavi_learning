// Hand-drawn parts of the ski trails, as SVG text. Cards come from snowman-art.js, the skier from lift-art.js, and the boards and ghost from lodge-art.js.
window.TrailArt = (() => {
  const W = 1140, H = 430, LEFT = 470, WIDE = 650, MID = 245, ROOFS = ["#F49C88", "#6DB5FF", "#8FDCC8", "#BDB4F0"];
  const row = i => Math.floor(Math.log2(i + 1));
  // Where place i stands. Row 0 is the root.
  const at = i => { const d = row(i), k = i + 1 - 2 ** d; return [LEFT + WIDE * (2 * k + 1) / 2 ** (d + 1), 132 + 83 * d]; };
  // Cards on the rope share the room on the left.
  const rope = n => { const gap = Math.min(66, 340 / Math.max(1, n - 1)); return k => [MID + gap * (k - (n - 1) / 2), 164]; };
  const trail = (a, b) => { const [x, y] = at(a), [u, v] = at(b), d = `M${x} ${y + 18}C${x} ${y + 46} ${u} ${v - 58} ${u} ${v - 14}`; return `<path class="piste-edge" d="${d}"/><path class="piste" d="${d}"/>`; };
  // The middle of the wall is near 0. tag: p or q.
  const hut = (v, i, tag) => `<rect class="hit" x="-32" y="-30" width="64" height="58"/><g class="cabin"><path class="ink cabinwall" d="M-23-8q23-3 46 0l1 32q-24 3-48 0Z"/><path class="ink cabinroof" style="fill:${ROOFS[row(i)]}" d="M-31-6 0-28 31-6q-31-5-62 0Z"/><path class="cap" d="M-15-18Q-7-27 0-28q7 1 15 10-8 4-15-1-8 5-15 1Z"/>
      <text class="word" y="16">${v}</text></g>${tag ? `<g transform="translate(-34 8)"><circle class="ink pin" r="11"/><text class="tagname" y="5">${tag}</text></g>` : ""}<rect class="ring" x="-33" y="-32" width="66" height="61" rx="17"/>`;
  const free = `<rect class="hit" x="-32" y="-30" width="64" height="58"/><rect class="nothing" x="-24" y="-20" width="48" height="42" rx="12"/><text class="out" y="7">null</text><rect class="ring" x="-33" y="-29" width="66" height="60" rx="17"/>`;
  const answer = v => `<path class="ink bubble" d="M-22-13q22-3 44 0v22q-9 2-16 2l-6 7-6-7q-7 0-16-2Z"/><text class="said" y="4">${v}</text>`;
  // Calls that wait, from the bottom up. The top one runs.
  const calls = names => names.map((name, k) => `<g class="plate${k === names.length - 1 ? " is-top" : ""}" transform="translate(120 ${392 - 37 * k})"><path class="ink" d="M-84-16q84-4 168 0v31q-84 4-168 0Z"/><text class="said" y="5">${name}</text></g>`).join("") + (names.length ? `<text class="out" x="120" y="${370 - 37 * (names.length - 1)}">${names.length > 1 ? names.length - 1 + (names.length === 2 ? " call waits" : " calls wait") : "running"}</text>` : "");
  return { W, H, MID, at, rope, trail, hut, free, answer, calls };
})();
