// The snowman page: draws the hats and cards, and turns a drag, a click or a key into one move.
(() => {
  const M = SnowModel, A = SnowArt, L = LodgeArt, svg = document.getElementById("stage");
  let P, board, parts = {}, picked = null, held = null, drag = null, frozen = false, skip = false;
  const el = html => { const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = html; return g; };
  const put = (node, x, y) => { node.style.transform = `translate(${x}px, ${y}px)`; };

  // ---------- Drawing ----------
  function add(name, label, html, x, y, cls) {
    const g = el(html);
    g.setAttribute("class", "part " + cls);
    g.dataset.part = name;
    g.setAttribute("role", "button");
    g.setAttribute("tabindex", "0");
    g.setAttribute("aria-label", label);
    put(g, x, y);
    svg.append(g);
    return parts[name] = g;
  }
  function build(s) {
    board = !s.cells && !s.slots && (s.name === "x" || s.mins || (s.src === "s" && !s.seen));
    P = A.plan(s, board);
    parts = {};
    svg.setAttribute("viewBox", `0 0 ${A.W} ${A.H}`);
    svg.innerHTML = "";
    if (P.n) {
      const a = P.x(-1) - 6, b = P.x(P.n) + 6, y = P.cardY - 33;
      svg.append(el(`<path class="ink stake" d="M${a} ${y - 8}V${y + 126}M${b} ${y - 8}V${y + 126}"/><path class="ink line" d="M${a} ${y}Q${(a + b) / 2} ${y + 9} ${b} ${y}"/>`));
      add("p-1", "Before the first card", `<rect class="hit" x="-32" y="-40" width="64" height="76"/>`, P.x(-1), P.cardY, "post");
      add("p" + P.n, "After the last card", `<rect class="hit" x="-32" y="-40" width="64" height="76"/>`, P.x(P.n), P.cardY, "post");
      s.cards.forEach((c, k) => add("c" + k, "", A.card(c.v, c.does, k), P.x(k), P.cardY, "card-part"));
    }
    if (s.slots) add("t-1", "Before slot 0", `<rect class="hit" x="-32" y="-34" width="64" height="68"/><text class="at is-out" y="6">-1</text>`, P.box(-1), P.boxY, "post");
    for (let k = 0; k < P.boxes; k++) add("s" + k, "", A.box(k, s.slots ? 72 : 60), P.box(k), P.boxY, "box");
    if (P.boxes) svg.append(el(`<text class="out" x="${s.slots ? P.box(P.boxes) - 14 : P.x(-1) + 4}" y="${P.boxY + 6}">${s.slots ? "a[4]" : "ans"}</text>`));
    if (P.sled) add("out", "The sled: st.pop()", A.sled, P.sled, 384, "sled");
    if (board) add("board", "", L.board(s.name), P.board, 300, "board");
    add("man", "", `<rect class="hit" x="-100" y="-20" width="200" height="440"/>${A.snowman}<rect class="ring" x="-78" y="246" width="156" height="172" rx="40"/>`, P.man, 0, "man");
    const pile = el("");
    pile.id = "pile";
    svg.append(pile);
    if (P.n) add("i", "", L.flag("i", "#8FDCC8"), P.x(s.i), P.flagY, "flag");
    if (s.slots) add("top", "", L.flag("top", "#FFCB58"), P.box(s.top), P.topY, "flag");
    const air = el("");
    air.setAttribute("class", "air");
    air.id = "air";
    svg.append(air);
  }
  function draw(s, code) {
    frozen = code;
    svg.classList.toggle("is-frozen", code);
    const pile = document.getElementById("pile"), focus = document.activeElement?.dataset?.part;
    pile.replaceChildren(...s.hats.map((h, k) => {
      const g = el(A.hat(h.v, k, h.min)), top = k === s.hats.length - 1;
      g.querySelector(".word").textContent = h.v;
      g.setAttribute("class", "part hat" + (top ? " is-top" : "") + (h.v === "?" ? " is-junk" : ""));
      g.dataset.part = "h" + k;
      g.setAttribute("role", "button");
      g.setAttribute("tabindex", "0");
      g.setAttribute("aria-label", "Hat " + h.v + (h.min !== undefined ? ", tag " + h.min : "") + (top ? ", on top" : ", under other hats"));
      put(g, P.man + ((k * 5) % 3 - 1) * 1.6, P.hat(k));
      return parts["h" + k] = g;
    }));
    for (let k = s.hats.length; parts["h" + k]; k++) delete parts["h" + k];
    if (s.hats.length) pile.append(el(`<text class="toplabel" x="${P.man - 58}" y="${P.hat(s.hats.length - 1) - 9}">${s.slots ? "a[top]" : "st.top()"}</text>`));
    parts.man.setAttribute("aria-label", "The snowman, with " + s.hats.length + (s.hats.length === 1 ? " hat" : " hats"));
    s.cards.forEach((c, k) => {
      const down = !!s.seen && !s.seen.includes(k);
      parts["c" + k].classList.toggle("is-down", down);
      parts["c" + k].classList.toggle("is-now", k === s.i);
      parts["c" + k].setAttribute("aria-label", "Card " + k + (down ? ", face down" : ": " + [c.does, c.v].filter(x => x !== undefined).join(" ")));
    });
    for (let k = 0; k < P.boxes; k++) {
      const v = s.slots ? s.slots[k] : s.ans[k], g = parts["s" + k];
      g.querySelector(".word").textContent = v ?? "?";
      g.classList.toggle("is-spare", s.slots ? k > s.top : v === -1);
      g.setAttribute("aria-label", (s.slots ? "a[" : "ans[") + k + "]: " + (v ?? "nothing written yet"));
    }
    if (board) {
      const text = s.ans.join(s.src === "s" ? "" : " "), t = parts.board.querySelector(".is-value");
      t.textContent = text;
      t.style.fontSize = Math.min(50, 150 / Math.max(1, text.length)) + "px";
      parts.board.setAttribute("aria-label", s.name + (text ? ": " + text : ", empty"));
    }
    if (parts.i) { put(parts.i, P.x(s.i), P.flagY); parts.i.setAttribute("aria-label", "Flag i, at " + s.i); }
    if (parts.top) { put(parts.top, P.box(s.top), P.topY); parts.top.setAttribute("aria-label", "Flag top, at " + s.top); }
    if (focus && /^h\d/.test(focus)) (parts[focus] || parts.man).focus({ preventScroll: true });
  }

  // ---------- Motion ----------
  // Moves a drawing from a to b on a small arc, and shows the real one when it lands. The real one can be clicked before that.
  function fly(html, a, b, { fade, land, cls = "" } = {}) {
    if (shop.quick.matches) return;
    const g = el(html), air = document.getElementById("air");
    g.setAttribute("class", cls);
    air.append(g);
    if (land) land.style.opacity = "0";
    const high = Math.min(a[1], b[1]) - 46, at = (x, y) => `translate(${x}px, ${y}px)`;
    const run = g.animate([{ transform: at(...a) }, { transform: at((a[0] + b[0]) / 2, high), opacity: 1 }, { transform: at(...b), opacity: fade ? 0 : 1 }], { duration: 430, easing: "ease-in-out" });
    run.onfinish = run.oncancel = () => { g.remove(); if (land) land.style.opacity = ""; };
  }
  function animate(op, was, now, r) {
    document.getElementById("air").replaceChildren();
    const k = now.hats.length - 1, face = v => `<text class="word is-air">${v}</text>`, headY = P.hat(was.hats.length - 1) - 12;
    if (op.kind === "push") fly(hatOf(now.hats[k], k), [P.x(op.card), P.cardY + 10], [P.man, P.hat(k)], { land: parts["h" + k] });
    if (op.kind === "pop") {
      const h = was.hats[k + 1];
      if (r.lost != null) document.getElementById("air").append(ghost(h.v, P.man + 6, P.hat(k + 1) - 40));
      else fly(hatOf(h, k + 1), [P.man, P.hat(k + 1)], [P.sled, 380], { fade: true });
    }
    if (op.kind === "take") fly(face(r.value), [P.man, headY], was.cells ? [P.box(op.to), P.boxY + 13] : [P.board, 318], {});
    if (op.kind === "write") {
      fly(face(now.slots[op.to]), [P.x(op.card), P.cardY + 10], [P.box(op.to), P.boxY + 13], {});
      if (r.lost != null) document.getElementById("air").append(ghost(r.lost, P.box(op.to), P.boxY - 30));
    }
  }
  function hatOf(h, k) { return A.hat(h.v, k, h.min).replace('y="-12"></text>', `y="-12">${h.v}</text>`); }
  function ghost(v, x, y) {
    const g = el(`<g class="ghost float">${L.ghost(v)}</g>`);
    g.setAttribute("transform", `translate(${x} ${y})`);
    setTimeout(() => g.remove(), 2250);
    return g;
  }

  // ---------- Turning a drag, a click or a key into a move ----------
  const isTop = name => name === "h" + (shop.state.hats.length - 1);
  function pick(name) {
    release();
    picked = name;
    parts[name]?.classList.add("is-picked");
    svg.classList.add("is-picking");
    svg.dataset.from = /^c/.test(name) ? "card" : /^h/.test(name) ? "hat" : name;
  }
  function release() {
    const had = !!picked;
    if (held) held.classList.remove("is-held");
    svg.querySelectorAll(".is-picked, .is-near").forEach(p => p.classList.remove("is-picked", "is-near"));
    svg.classList.remove("is-picking");
    delete svg.dataset.from;
    picked = held = drag = null;
    return had;
  }
  const canPick = name => /^c\d|^h\d|^i$|^top$/.test(name);
  function place(from, to) {
    const s = shop.state, k = Number(from.slice(1)), at = Number(to?.slice(1));
    if (/^h\d/.test(to) && from[0] !== "h") to = "man";
    if (from[0] === "c") {
      const card = s.cards[k], down = s.seen && !s.seen.includes(k), value = !card.does || card.does === "push";
      if (s.slots && /^s\d/.test(to)) return shop.act({ kind: "write", card: k, to: at });
      if (to !== "man") return shop.say(s.slots ? "Drop the card on a slot of the array." : "Drop the card on the snowman to push it.");
      if (s.slots && value) return shop.say("Here the hats only follow the array. Write the value into a slot, and move top.");
      if (!s.mins || !value || down) return shop.act({ kind: "push", card: k });
      const old = M.last(s)?.min, tags = [...new Set([card.v, old ?? card.v])].sort((a, b) => a - b), go = min => shop.act({ kind: "push", card: k, min });
      if (tags.length === 1) return go(tags[0]);
      return shop.warn("What should the tag say?", "The new hat is " + card.v + ", and the tag below it says " + old + ".", parts["h" + (s.hats.length - 1)], false, tags.map(v => ({ text: String(v), run: () => go(v) })));
    }
    if (from[0] === "h") {
      if (s.slots) return shop.say("Here the hats only follow the array. Move the flag called top.");
      if (to === "out") return shop.act({ kind: "pop" });
      if (to === "board") return shop.act(s.mins ? { kind: "take", min: true } : { kind: "take" });
      if (s.cells && /^s\d/.test(to)) return shop.act({ kind: "take", to: at });
      return shop.say(to === "man" || to?.[0] === "h" ? "You put it back." : "Drop the hat on the sled to pop it" + (s.cells ? ", or on an answer to copy its value." : board ? ", or on the board to copy its value." : "."));
    }
    if (from === "i" && /^[cp]/.test(to)) return shop.act({ kind: "flag", to: at });
    if (from === "top" && /^[st]-?\d/.test(to)) return shop.act({ kind: "top", to: at });
    shop.say("Drop flag " + from + (from === "i" ? " under a card." : " under a slot."));
  }
  // What clicking or pressing Enter on a part does.
  function use(name) {
    if (picked) {
      const from = picked;
      release();
      if (from === name) return shop.say("You put it back.");
      // A second card, hat or flag means she changed her mind.
      if (canPick(name) && !(from === "i" && name[0] === "c") && !(from[0] === "c" && name[0] === "h")) return use(name);
      return place(from, name);
    }
    if (!canPick(name)) return shop.say(name === "man" ? "Pick a card first, and then click the snowman." : name === "out" ? "Click the top hat first, and then the sled." : "Pick something to move first.");
    if (name[0] === "h" && !isTop(name)) return shop.act({ kind: "middle", at: Number(name.slice(1)) });
    pick(name);
    const s = shop.state;
    shop.say(name[0] === "c" ? s.slots ? "Now click a slot of the array." : "Now click the snowman." : name[0] === "h" ? s.slots ? "Here the hats follow the array. Move the flag called top." : "Now click the sled" + (s.cells ? " or an answer." : board ? " or the board." : ".") : "Now click where " + name + " should go. The arrow keys work too.");
  }
  const point = e => { const m = svg.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
  // The part she would drop on. Flags only care about left and right.
  function target(from, x, y) {
    const s = shop.state, near = (min, max, at) => Math.max(min, Math.min(max, Array.from({ length: max - min + 1 }, (_, k) => k + min).reduce((a, b) => Math.abs(at(b) - x) < Math.abs(at(a) - x) ? b : a)));
    if (from === "i") { const k = near(-1, P.n, P.x); return Math.abs(y - P.flagY) < 190 ? (k < 0 || k === P.n ? "p" : "c") + k : null; }
    if (from === "top") { const k = near(-1, P.boxes - 1, P.box); return Math.abs(y - P.topY) < 160 ? (k < 0 ? "t" : "s") + k : null; }
    if (Math.abs(x - P.man) < 98) return "man";
    if (P.sled && Math.abs(x - P.sled) < 80 && y > 270) return "out";
    if (board && Math.abs(x - P.board) < 84 && y > 180) return "board";
    if (P.boxes && Math.abs(y - P.boxY) < 50) { const k = near(0, P.boxes - 1, P.box); if (Math.abs(P.box(k) - x) < 44) return "s" + k; }
    return null;
  }
  svg.addEventListener("pointerdown", e => {
    const part = e.target.closest(".part");
    skip = false;
    if (!part || e.button) return;
    const name = part.dataset.part;
    if (frozen || picked || !canPick(name)) return;
    drag = { name, x: e.clientX, y: e.clientY, moved: false };
  });
  window.addEventListener("pointermove", e => {
    if (!drag) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      const { name } = drag;
      shop.halt();
      skip = true;
      if (name[0] === "h" && !isTop(name)) { drag = null; return shop.act({ kind: "middle", at: Number(name.slice(1)) }); }
      if (!parts[name]) { drag = null; return; }
      pick(name);
      drag = { name, moved: true };
      held = parts[name];
      held.classList.add("is-held");
    }
    const [x, y] = point(e), to = target(drag.name, x, y);
    put(held, x, y + (drag.name[0] === "h" ? 18 : drag.name[0] === "c" ? 0 : 24));
    svg.querySelectorAll(".is-near").forEach(p => p.classList.remove("is-near"));
    if (to) parts[to]?.classList.add("is-near");
  });
  function drop(e) {
    if (!drag) return;
    const { name, moved } = drag;
    if (!moved) { drag = null; return; }
    const to = e.type === "pointerup" ? target(name, ...point(e)) : null;
    release();
    home(name);
    place(name, to);
  }
  // Puts a held part back where it belongs. A good move then draws it in its new place.
  function home(name) {
    const s = shop.state, k = Number(name.slice(1));
    if (name === "i") put(parts.i, P.x(s.i), P.flagY);
    else if (name === "top") put(parts.top, P.box(s.top), P.topY);
    else if (name[0] === "c") put(parts[name], P.x(k), P.cardY);
    else put(parts[name], P.man, P.hat(k));
  }
  window.addEventListener("pointerup", drop);
  window.addEventListener("pointercancel", drop);
  svg.addEventListener("click", e => {
    const part = e.target.closest(".part");
    if (skip) { skip = false; return; }
    if (!part) { if (release()) shop.say("You put it back."); return; }
    if (shop.locked()) return;
    const name = part.dataset.part;
    if (!picked) shop.halt();
    if (parts[name]) use(name);
  });
  svg.addEventListener("keydown", e => {
    const name = e.target.dataset?.part, step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!name || (!step && e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    if (shop.locked()) return;
    if (!step) { if (!picked) shop.halt(); if (parts[name]) use(name); return; }
    if (name !== "i" && name !== "top") return;
    shop.halt();
    release();
    shop.act(name === "i" ? { kind: "flag", to: shop.state.i + step } : { kind: "top", to: shop.state.top + step });
  });

  // ---------- Words for this page ----------
  function describe(op, r, was, now) {
    const top = M.last(now);
    if (op.kind === "push") return top.v + " is on top now" + (now.mins ? ", and its tag says " + top.min + "." : was.hats.length ? ". Every other hat has to wait." : ".");
    if (op.kind === "pop") return top ? "Gone. " + top.v + " is on top now." : "That was the last hat. The stack is empty.";
    if (op.kind === "take") return "Copied " + r.value + ". The " + (op.min ? "tag" : "hat") + " is still there, because top() only looks.";
    if (op.kind === "flag") return now.i < 0 ? "i has passed the first card. No cards are left on this side." : now.i >= now.cards.length ? "i has passed the last card." : "i is on card " + now.i + " now.";
    if (op.kind === "write") return op.to > now.top ? "It’s written, but top isn’t there yet, so it isn’t part of the stack." : "Written. The hat shows the same value.";
    if (op.kind === "top") return r.junk ? "top moved, but nothing is written there yet." : now.top > was.top ? "The stack grew. The hat shows what was already in that slot." : now.top < 0 ? "top is -1, so the stack is empty." : "The old value is still in the array, but it isn’t in the stack any more.";
    return "The function has returned " + now.returned + ".";
  }
  function guess(op, was, now) {
    if (op.kind !== "push" && op.kind !== "pop") return null;
    const right = M.last(now)?.v, options = [...new Set([right, M.last(was)?.v, was.hats[0]?.v])].filter(v => v !== undefined).map(String);
    return right === undefined || options.length < 2 ? null : { text: "what will st.top() be?", options: options.sort(), right: String(right) };
  }
  const shop = Workshop({
    topic: "stacks", learnLabel: "Meet the snowman", handsLabel: "1. Hats", checkLabel: "Check my hats", printHint: "Your answer will print here.",
    lead: "Move the hats and flags by hand.\nEvery move is one line of C++.", learnLead: "Try each thing once.\nNothing here can break.",
    lessons: SnowLessons, tasks: SnowTasks, build, draw, animate, release, describe, guess,
    apply(s, op, task) {
      if (op.kind === "middle") return { refuse: ["That hat is stuck", s.hats.length - 1 - op.at + (s.hats.length - 1 - op.at === 1 ? " hat is" : " hats are") + " on top of it. A stack only lets you touch the top one."] };
      return M.apply(s, op, task?.lost);
    },
    refused() {
      const pile = document.getElementById("pile");
      if (!shop.quick.matches) pile.animate([0, 2.5, -2, 1.2, 0].map(a => ({ transform: `rotate(${a}deg)` })), 420);
    },
    spot: (op, s) => parts[op.kind === "middle" ? "h" + op.at : op.kind === "flag" ? "i" : op.kind === "top" ? "top" : op.kind === "write" ? "s" + op.to : (op.kind === "push" && s.hats.length < M.LIMIT) ? "c" + op.card : "h" + (s.hats.length - 1)] || parts.man.querySelector(".ring"),
    counts: s => [["Pushes", s.counts.push], ["Pops", s.counts.pop], ["Size", s.hats.length]]
  });
  shop.run();
})();
