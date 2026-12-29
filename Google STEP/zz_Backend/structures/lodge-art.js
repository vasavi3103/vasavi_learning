// Hand-drawn parts of the lodge, as SVG text. Positions live here too, so drawing and dragging always agree.
window.LodgeArt = (() => {
  const W = 1140, H = 356, STEP = 92, PAD = 18, BOARD = 156;
  const Y = { eave: 100, wall: 246, top: 118, mid: 160, bottom: 202, plaque: 224, flag: 288 };
  // Small fixed wobbles, so the lodge looks drawn by hand but never changes between visits.
  const wob = (i, by = 3) => ((i * 37 + 11) % 7 - 3) / 3 * by;

  function plan(cap, board) {
    const left = (W - (cap + 2) * STEP - PAD * 2 - (board ? BOARD : 0)) / 2;
    return {
      cap, wallL: left + STEP, wallR: left + STEP * (cap + 1) + PAD * 2,
      x: i => left + STEP * (i + 1.5) + (i < 0 ? 0 : i >= cap ? PAD * 2 : PAD),
      board: left + STEP * (cap + 2) + PAD * 2 + BOARD / 2
    };
  }
  const DEFS = `<radialGradient id="warm" cx=".5" cy=".55" r=".75"><stop stop-color="#FFE9A6"/><stop offset=".6" stop-color="#FFCB58"/><stop offset="1" stop-color="#F0A23C"/></radialGradient>
    <radialGradient id="cold" cx=".5" cy=".5" r=".8"><stop stop-color="#4E6A7B"/><stop offset="1" stop-color="#6F8D9E"/></radialGradient>
    <radialGradient id="spill"><stop stop-color="#FFD978" stop-opacity=".55"/><stop offset="1" stop-color="#FFD978" stop-opacity="0"/></radialGradient>
    <clipPath id="pane"><rect x="-36" y="-39" width="72" height="78" rx="13"/></clipPath>`;

  function lodge(p) {
    const { wallL: l, wallR: r } = p, w = r - l;
    let logs = "", ends = "", snow = "", ice = "", shingles = "";
    for (let i = 0; i < 5; i++) {
      const y = Y.eave + i * 29.2, k = wob(i, 2);
      logs += `<path class="ink log${i % 2 ? " is-pale" : ""}" d="M${l} ${y + k}Q${l + w * .3} ${y - 2 + k} ${l + w * .6} ${y + 1} T${r} ${y - k}V${y + 30}H${l}Z"/>`;
      for (let x = l + 30 + i * 47 % 80; x < r - 40; x += 170 + i * 13) logs += `<path class="grain" d="M${x} ${y + 9}q18-3 34 0m-22 9q10-2 26 1"/>`;
      ends += `<g transform="translate(${l - 3} ${y + 15})"><ellipse class="ink end" rx="11" ry="14"/><path class="grain" d="M-5 0a5 6 0 1 1 5 6"/></g><g transform="translate(${r + 3} ${y + 15})"><ellipse class="ink end" rx="11" ry="14"/><path class="grain" d="M-5 0a5 6 0 1 1 5 6"/></g>`;
    }
    const a = l - 34, b = r + 34, tl = l + 34, tr = r - 34;
    // Snow on the roof: an uneven top edge, and drips of different lengths along the eave.
    const count = Math.round((b - a) / 46), gap = (b - a) / count;
    for (let i = count; i > 0; i--) {
      const x = a + gap * i, deep = 9 + (i * 53 % 5) * 2.6;
      snow += `Q${x - gap * .25} ${Y.eave + deep} ${x - gap * .5} ${Y.eave + deep * .45} T${x - gap} ${Y.eave - 2 + wob(i, 2)}`;
      if (i % 3 === 1) ice += `<path class="ice" d="M${x - gap * .7} ${Y.eave + 7}l4 ${14 + i * 29 % 13} 4-${13 + i * 29 % 13}Z"/>`;
    }
    for (let i = 0; i < count - 2; i++) shingles += `<path class="shade" d="M${tl + gap * i + wob(i, 8)} ${62 + i * 17 % 21}q14 5 27-1"/>`;
    const roof = `M${a} ${Y.eave - 2}Q${a + 26} 68 ${tl} 42Q${tl + w * .2} 33 ${l + w * .42} 39T${l + w * .7} 36T${tr} 43Q${b - 24} 70 ${b} ${Y.eave - 2}${snow}Z`;
    const cx = r - 118;
    return `<ellipse class="cast" cx="${(l + r) / 2}" cy="${Y.wall + 4}" rx="${w / 2 + 40}" ry="13"/>
      <g class="smoke">${[0, 1, 2].map(i => `<path style="--w:-${i * 2.3}s" d="M${cx + 20} 4q-13-3-11-14 2-10 12-9 6-10 16-4 11 1 9 13-2 12-13 11-7 6-13 3Z"/>`).join("")}</g>
      <path class="ink brick" d="M${cx} 58V8l44-1 1 52Z"/><path class="grain" d="M${cx + 2} 22l41-1M${cx + 2} 36l41-1M${cx + 16} 9v12m14 1v13m-15 1v13"/><path class="ink snowcap" d="M${cx - 7} 11q-1-12 13-12 9-7 21-3 21-3 23 13-14 6-28 2-14 4-29 0Z"/>
      ${logs}${ends}<path class="under" d="M${l} ${Y.eave}H${r}v12q-${w / 2} 7-${w} 0Z"/>${ice}
      <path class="ink snowcap" d="${roof}"/>${shingles}
      <path class="drifted" d="M${l - 30} ${Y.wall + 7}q18-17 44-9 40-9 74 1 ${w / 2 - 90} 6 ${w - 148} 0 44-10 70 0 30-8 42 8Z"/>`;
  }
  const frost = i => `<g clip-path="url(#pane)"><path class="frost" d="M-37-40H${4 + wob(i, 9)}Q-9-${31 + wob(i, 2)} -17-29-23-20-28-17-29-6-37 ${3 + wob(i, 7)}ZM37 40V${8 - wob(i, 8)}Q30 13 28 21 19 23 16 31 6 32 ${wob(i, 6) - 4} 40Z"/><path class="fern" d="M-33-34l13 9m-9-13 3 7m-9 1 7 2M33 34 21 24m10 13-4-8m9-1-7-2"/></g>`;
  const pane = i => `<rect class="hit" x="-46" y="-60" width="92" height="142"/><ellipse class="spill" cy="98" rx="50" ry="13" fill="url(#spill)"/>
      <rect class="ink frame" x="-42" y="-45" width="84" height="90" rx="18"/><rect class="glass is-cold" x="-36" y="-39" width="72" height="78" rx="13"/><rect class="glass is-warm" x="-36" y="-39" width="72" height="78" rx="13"/>
      ${frost(i)}<rect class="ink edge" x="-36" y="-39" width="72" height="78" rx="13"/><path class="ink sill" d="M-47 42q47-5 94 0l-3 9q-44 4-88 0Z"/>
      <text class="hand" y="14"></text><rect class="ring" x="-46" y="-49" width="92" height="98" rx="21"/>
      <g transform="translate(0 ${Y.plaque - Y.mid}) rotate(${wob(i, 1.6)})"><path class="ink plaque" d="M-18-11q18-3 37 0l1 21q-20 3-39 0Z"/><text class="index" y="6">${i}</text></g>`;
  const fence = i => `<rect class="hit" x="-46" y="-60" width="92" height="142"/><g transform="translate(0 52)"><path class="ink picket" d="M-44-12 44-15v9L-44-3ZM-44 12l88-3v9l-88 3Z"/>${[-33, -11, 11, 33].map((x, k) => `<path class="ink picket" d="M${x - 7} 30V-${27 + wob(k + i, 3)}l7-9 7 8V30Z"/><path class="ink snowcap" d="M${x - 9}-${26 + wob(k + i, 3)}l9-12 9 11q-9 5-18 1Z"/>`).join("")}</g><text class="out" y="0">outside</text><rect class="ring" x="-46" y="-26" width="92" height="112" rx="21"/>`;
  const flagWidth = name => Math.max(38, name.length * 10 + 18);
  function flag(name, color) {
    const w = flagWidth(name), h = w / 2;
    return `<path class="ink stick" d="M0-49V31"/><path class="hit" d="M${-h - 6}-58h${w + 12}V38h-${w + 12}Z"/><path class="halo" d="M0-46-9-32H${-h}V0H${h}V-32H9Z"/>
      <path class="ink cloth" style="fill:${color}" d="M0-47 8-34H${h - 4}q5 0 4 6l-1 22q0 6-6 6l-${w - 10}-1q-5 0-5-6l1-21q0-6 5-6H-8Z"/><text class="tagname" y="-11">${name}</text>`;
  }
  const board = name => `<rect class="hit" x="-66" y="-78" width="132" height="190"/><path class="ink leg" d="M-38 40-52 104M38 40l14 64M0 40v52"/>
      <path class="ink frame" d="M-56-50q56-5 113 0l1 98q-58 5-115 0Z"/><path class="ink slate" d="M-47-41q47-4 95 0v80q-48 4-95 0Z"/><path class="dusty" d="M-38 27q20-8 36-3m-28-52q14-4 26 0"/>
      <text class="chalk is-name" y="-21">${name}</text><text class="chalk is-value" y="22"></text><path class="ink stub" d="m20 47 18-3 1 6-18 3Z"/><rect class="ring" x="-63" y="-58" width="127" height="114" rx="18"/>`;
  const ghost = v => `<path class="veil" d="M-32 34V-9A32 34 0 0 1 32-9V34l-10-8-11 9L0 26l-11 9-11-9Z"/><circle cx="-10" cy="-20" r="3.4"/><circle cx="10" cy="-20" r="3.4"/><path class="mouth" d="M-4-11q4 4 8 0"/><text class="hand" y="19">${v}</text>`;
  return { W, H, Y, STEP, DEFS, plan, lodge, pane, fence, flag, flagWidth, board, ghost };
})();
