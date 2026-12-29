// Hand-drawn parts of the ski lift page, as SVG text. Cards, hats, snowmen and the sled come from snowman-art.js; the flag, board and ghost from lodge-art.js.
window.LiftArt = (() => {
  const W = 1140, H = 430, FEET = 388, GAP = 62, CARD = 66;
  const COATS = ["#F49C88", "#6DB5FF", "#FFCB58", "#8FDCC8", "#BDB4F0"], HATS = ["#2F7F78", "#FFCB58", "#C65B4A", "#5B6FB5", "#F08A3C"], SKIN = ["#F2C9A5", "#C98F63", "#8D5B3E", "#E8B48A"];

  // Where everything stands. The front of the line is on the right, next to the lift.
  function plan(s) {
    const n = s.cards.length, left = 320 - CARD * (n - 1) / 2, ring = s.ring && { x: j => (j === 0 || j === 3 ? 780 : 990), y: j => (j < 2 ? 176 : 322), mid: [885, 249] };
    return {
      n, ring, cardY: s.line.length || !s.piles ? 160 : 262, flagY: 244, x: k => left + CARD * k,
      person: j => (s.ring ? 520 : 610) - GAP * j, home: s.k ? 92 : null,
      chair: s.ring ? null : s.piles ? 985 : 745, chairY: 306, board: s.name === "x" || s.tally || s.k ? 990 : null,
      piles: s.piles ? { in: 640, out: 835 } : null
    };
  }
  // Feet stand on 0.
  const person = (v, id, index) => `<rect class="hit" x="-30" y="-98" width="60" height="${index ? 118 : 100}"/><g class="who">
      <path class="ink ski" d="M-25-1H21q7 0 7-6M-25 4H26"/><path class="ink coat" style="fill:${COATS[id % 5]}" d="M-17-4-20-42q3-13 20-13t20 13L17-4Q0 0-17-4Z"/>
      <path class="ink face" style="fill:${SKIN[id % 4]}" d="M-14-66q0-14 14-14t14 14-14 15-14-15Z"/><circle class="eye" cx="-4" cy="-65" r="1.900"/><circle class="eye" cx="6" cy="-65" r="1.900"/><path class="grin" d="M-2-59q4 3 7 0"/>
      <path class="ink wool" style="fill:${HATS[id % 5]}" d="M-16-70q-1-19 16-19t16 19q-16-5-32 0Z"/><circle class="ink pom" cy="-91" r="5"/><path class="ink shawl" style="fill:${HATS[(id + 2) % 5]}" d="M-14-54q14 7 28 0l1 7q-15 7-30 0Z"/>
      <path class="ink bib" d="M-17-41q17-3 34 0l-1 25q-16 3-32 0Z"/><text class="word" y="-22">${v}</text></g>
      ${index ? `<text class="out index-of" y="21">a[${id}]</text>` : ""}<rect class="ring" x="-30" y="-100" width="60" height="112" rx="18"/>`;
  // The cable, its mast, and a chair whose seat is at 0.
  const cable = (x, y) => { const at = X => y - 106 - (X - x) * .3; return `<path class="ink cable" d="M${x - 130} ${at(x - 130)} 1290 ${at(1290)}"/><path class="ink mast" d="M${x + 118} ${at(x + 118) - 16}V410M${x + 100} ${at(x + 100) - 1}h36"/>`; };
  const chair = word => `<path class="ink hanger" d="M0-106V-64M-34 0V-64H34V0"/><path class="ink seat" d="M-42-3q42-4 84 0v11q-42 4-84 0Z"/><path class="ink seat" d="M-37-36q37-4 74 0v11q-37 4-74 0Z"/>
      <text class="out" y="29">${word}</text><rect class="hit" x="-52" y="-110" width="104" height="150"/><rect class="ring" x="-52" y="-74" width="104" height="112" rx="20"/>`;
  const track = ({ x, y, mid }) => `<path class="belt" d="M${x(0)} ${y(0)}H${x(1)}V${y(2)}H${x(3)}Z"/><g class="turning"><path d="M${mid[0] - 10} ${y(0) - 8}l12 8-12 8M${x(1) - 8} ${mid[1] - 8}l8 12 8-12M${mid[0] + 10} ${y(2) - 8}l-12 8 12 8M${x(0) - 8} ${mid[1] + 8}l8-12 8 12"/></g>
      <text class="out" x="${mid[0]}" y="${mid[1] - 22}">count</text><text class="number" id="count" x="${mid[0]}" y="${mid[1] + 22}"></text>`;
  // front hangs above its place, back stands below it. The tip points at the place.
  const sign = (name, color) => `<g class="flagbit"><rect class="hit" x="-40" y="-22" width="80" height="44"/><path class="halo" d="${name === "front" ? "M-31-15H31V9H8L0 19-8 9H-31Z" : "M-31 15H31V-9H8L0-19-8-9H-31Z"}"/><path class="ink cloth" style="fill:${color}" d="${name === "front" ? "M-31-15H31V9H8L0 19-8 9H-31Z" : "M-31 15H31V-9H8L0-19-8-9H-31Z"}"/><text class="tagname" y="${name === "front" ? 2 : 8}">${name}</text></g>`;
  const plate = name => `<path class="ink bib" d="M-27 352q27-4 54 0v26q-27 4-54 0Z"/><text class="tagname" y="371">${name}</text>`;
  return { W, H, FEET, GAP, plan, person, cable, chair, track, sign, plate };
})();
