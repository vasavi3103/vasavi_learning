// The coat room page: draws the hooks, coats, cards and boards, and says what each drop means.
(() => {
  const M = CoatModel, A = CoatArt, N = SnowArt, L = LodgeArt, svg = document.getElementById("stage");
  let P, parts = {}, frozen = false;
  const el = html => { const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = html; return g; };
  const show = html => { const g = el(html); svg.append(g); return g; };
  const byHand = s => s.mode === "set";   // She works out the hook only here.

  // ---------- Drawing ----------
  function add(name, label, html, x, y, cls, box = svg) {
    const g = el(html);
    g.setAttribute("class", "part " + cls);
    g.dataset.part = name;
    g.setAttribute("role", "button");
    g.setAttribute("tabindex", "0");
    g.setAttribute("aria-label", label);
    hands.put(g, x, y);
    box.append(g);
    return parts[name] = g;
  }
  const rope = y => { const a = P.x(-1) - 6, b = P.x(P.cols) + 6; return `<path class="ink stake" d="M${a} ${y - 41}V${y + 74}M${b} ${y - 41}V${y + 74}"/><path class="ink line" d="M${a} ${y - 33}Q${(a + b) / 2} ${y - 24} ${b} ${y - 33}"/>`; };
  function build(s) {
    P = A.plan(s);
    parts = {};
    svg.setAttribute("viewBox", `0 0 ${A.W} ${A.H}`);
    svg.innerHTML = "";
    show(A.wall);
    if (P.cols) {
      show(rope(P.cardY));
      if (P.two) show(rope(316) + `<text class="out" x="${P.x(-1) - 24}" y="156">s</text><text class="out" x="${P.x(-1) - 24}" y="322">t</text>`);
      if (s.at === undefined) add("p" + P.cols, "After the last card", `<rect class="hit" x="-32" y="-40" width="64" height="76"/>`, P.x(P.cols), P.cardY, "post");
      s.cards.forEach((c, k) => add("c" + k, "", N.card(c.v, c.does, k), ...P.at(c, k), "card-part"));
    }
    if (P.sled) add("out", "The sled: erase", N.sled.replace(">pop<", ">erase<"), ...P.sled, "sled");
    for (const [name, at] of Object.entries(P.boards)) add("b_" + name, "", `<g transform="scale(.82)">${L.board(name)}</g>`, ...at, "board");
    const sign = s.mode === "two" ? "target = " + s.target : s.mode === "sum" ? "k = " + s.k : "";
    if (sign) show(`<text class="out sign" x="${s.mode === "sum" ? 320 : 440}" y="${s.mode === "sum" ? 400 : 340}">${sign}</text>`);
    for (let j = 0; j < M.HOOKS; j++) add("h" + j, "", A.hook(j), P.hook(j), A.TOP, "hook");
    const crowd = el("");
    crowd.id = "pile";
    svg.append(crowd);
    if (P.cols && s.at === undefined) add("i", "", L.flag("i", "#8FDCC8"), P.x(s.i), P.flagY, "flag");
    const air = el("");
    air.setAttribute("class", "air");
    air.id = "air";
    svg.append(air);
  }
  const place = (s, hook, j) => [P.hook(hook), P.coatY(s.hooks[hook].length, j)];
  // The part name of a coat, by its key.
  function coatOf(s, key) { const h = M.hookOf(key), j = s.hooks[h].findIndex(c => c.key === key); return j < 0 ? null : "k" + h + "_" + j; }
  function draw(s, code) {
    frozen = code;
    svg.classList.toggle("is-frozen", code);
    svg.dataset.mode = s.mode;
    const crowd = document.getElementById("pile"), focus = document.activeElement?.dataset?.part;
    crowd.replaceChildren();
    for (const name of Object.keys(parts)) if (name[0] === "k") delete parts[name];
    s.hooks.forEach((list, h) => {
      parts["h" + h].setAttribute("aria-label", "Hook " + h + ": " + (list.length ? list.length + (list.length === 1 ? " coat" : " coats") : "empty"));
      list.forEach((c, j) => add("k" + h + "_" + j, "Coat " + c.key + (c.value === undefined ? "" : ", value " + c.value) + ", on hook " + h, A.coat(c.key, c.value), ...place(s, h, j), "coat", crowd));
    });
    s.cards.forEach((c, k) => {
      const g = parts["c" + k];
      g.classList.toggle("is-now", s.at === undefined ? (c.col ?? k) === s.i : k === s.at);
      g.classList.toggle("is-past", s.at !== undefined && k < s.at);
      g.setAttribute("aria-label", "Card " + (c.row === undefined ? k : (c.row ? "t" : "s") + " " + c.col) + ": " + [c.does, c.v].filter(x => x !== undefined).join(" ") + (k === s.at ? ", do this now" : ""));
    });
    const now = s.cards[s.i], shown = { need: s.mode === "two" && now ? s.target - now.v : "", length: s.length || "", best: s.best, sum: s.sum, ans: s.total, x: s.x ?? "" };
    for (const name of Object.keys(P.boards)) {
      const t = parts["b_" + name].querySelector(".is-value"), v = String(shown[name]);
      t.textContent = v;
      t.style.fontSize = Math.min(50, 125 / Math.max(1, v.length)) + "px";
      parts["b_" + name].setAttribute("aria-label", name + (v ? ": " + v : ", empty"));
    }
    if (parts.i) { hands.put(parts.i, P.x(s.i), P.flagY); parts.i.setAttribute("aria-label", "Flag i, at " + s.i); }
    if (focus?.[0] === "k") (parts[focus] || parts["h" + focus[1]])?.focus({ preventScroll: true });
  }

  // ---------- Motion ----------
  function fly(html, path, { fade, land, ms = 460 } = {}) {
    if (shop.quick.matches) return;
    const g = el(html);
    document.getElementById("air").append(g);
    if (land) land.style.opacity = "0";
    const run = g.animate(path.map(([x, y], j) => ({ transform: `translate(${x}px, ${y}px)`, opacity: fade && j === path.length - 1 ? 0 : 1 })), { duration: ms, easing: "ease-in-out" });
    run.onfinish = run.oncancel = () => { g.remove(); if (land) land.style.opacity = ""; };
  }
  const arc = (a, b) => [a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 40], b];
  const inner = name => parts[name]?.querySelector(".cloak");
  function bounce(name) { if (name && !shop.quick.matches) inner(name)?.animate([{ transform: "none" }, { transform: "translateY(-9px) rotate(-4deg)" }, { transform: "rotate(3deg)" }, { transform: "none" }], 460); }
  // Lights up the coats of one hook, one after the other, until the program stops looking.
  function scan(s, hook, key) {
    if (shop.quick.matches) return;
    parts["h" + hook].animate([{ filter: "brightness(1.9)" }, { filter: "none" }], 700);
    const end = s.hooks[hook].findIndex(c => c.key === key);
    s.hooks[hook].forEach((_, j) => { if (end < 0 || j <= end) inner("k" + hook + "_" + j)?.animate([{ transform: "none" }, { transform: "translateY(-8px)" }, { transform: "none" }], { duration: 300, delay: 170 * j }); });
  }
  function animate(op, was, now, r) {
    document.getElementById("air").replaceChildren();
    const card = op.card === undefined ? null : P.at(was.cards[op.card], op.card), face = v => `<text class="word is-air">${v}</text>`, board = name => [P.boards[name][0], P.boards[name][1] + 16];
    if (op.kind === "place") {
      if (r.looked !== undefined) return scan(now, r.looked, was.cards[op.card].v);
      const j = now.hooks[op.hook].length - 1, c = now.hooks[op.hook][j];
      return fly(A.coat(c.key, c.value), arc(card, place(now, op.hook, j)), { land: parts["k" + op.hook + "_" + j] });
    }
    if (op.kind === "remove") {
      const from = place(was, op.hook, op.j);
      if (r.lost == null) return fly(A.coat(r.coat.key), [from, [P.sled[0], P.sled[1] - 60], [P.sled[0] - 150, P.sled[1] - 50]], { fade: true, ms: 900 });
      const g = el(`<g class="ghost float">${L.ghost(r.lost)}</g>`);
      g.setAttribute("transform", `translate(${from[0]} ${from[1]})`);
      document.getElementById("air").append(g);
      return void setTimeout(() => g.remove(), 2250);
    }
    if (op.kind === "ask" || op.kind === "count") return scan(now, M.hookOf(r.key), r.key);
    const name = r.key === undefined ? null : coatOf(now, r.key);
    if (["tally", "keep", "bump", "assign", "read", "pair"].includes(op.kind)) {
      if (r.fresh && name && card) { const h = M.hookOf(r.key), c = M.find(now, r.key); fly(A.coat(c.key, c.value), arc(card, place(now, h, now.hooks[h].length - 1)), { land: parts[name] }); } else bounce(name);
    }
    if (op.kind === "start") fly(face(was.cards[op.card].v), arc(card, board("length")));
    if (op.kind === "step") bounce(name);
    if (op.kind === "best") fly(face(now.length), arc(board("length"), board("best")));
    if (op.kind === "add") fly(face(was.cards[op.card].v), arc(card, board("sum")));
    if (op.kind === "gain") { const h = M.hookOf(r.key), j = Number(name.split("_")[1]), [x, y] = place(now, h, j); fly(face(r.value), arc([x + 16, y + 39], board("ans"))); }
  }

  // ---------- What a pick and a drop mean ----------
  const coat = (s, name) => { const [h, j] = name.slice(1).split("_").map(Number); return { hook: h, j, ...s.hooks[h][j] }; };
  function drop(from, to) {
    const s = shop.state, k = Number(from.slice(1)), at = Number(to?.slice(1));
    if (to?.[0] === "k" && from[0] !== "k") to = "h" + to[1];
    const hook = to?.[0] === "h" ? Number(to[1]) : -1;
    if (from === "i") return /^[cp]\d/.test(to) ? shop.act({ kind: "flag", to: to[0] === "p" ? at : s.cards[at].col ?? at }) : shop.say("Drop flag i under a card.");
    if (from[0] === "c") {
      if (byHand(s)) return hook >= 0 ? shop.act({ kind: "place", card: k, hook }) : shop.say("Drop the card on a hook.");
      if (s.mode === "run") return to === "b_length" ? shop.act({ kind: "start", card: k }) : shop.say("All the coats are already there. Drop the card on the length board to start a run.");
      if (s.mode === "sum") return to === "b_sum" ? shop.act({ kind: "add", card: k }) : shop.say("The keys here are totals, not cards. Drop the card on the sum board.");
      return hook >= 0 ? shop.act({ kind: s.mode === "two" ? "keep" : "tally", card: k }) : shop.say("Drop the card on the hooks. The right one lights up.");
    }
    const c = coat(s, from);
    if (byHand(s)) return to === "out" ? shop.act({ kind: "remove", hook: c.hook, j: c.j }) : shop.say(hook === c.hook || to === from ? "You put it back." : "A coat stays on its hook until a call erases it. Then it goes on the sled.");
    if (s.mode === "run") return to === "b_length" ? shop.act({ kind: "step", key: c.key }) : shop.say("Drop the coat on the length board to add it to the run.");
    return to === "b_ans" ? shop.act({ kind: "gain", key: c.key }) : shop.say("Drop the coat on the ans board to add its value.");
  }
  const key = name => { const s = shop.state; return name[0] === "c" ? s.cards[Number(name.slice(1))].v : null; };
  function target(from, x, y) {
    const s = shop.state;
    if (from === "i") { const k = Math.max(0, Math.min(P.cols, Math.round((x - P.x(0)) / A.CARD))); return Math.abs(y - P.flagY) < 150 ? k === P.cols || !s.cards[k] || (s.cards[k].col ?? k) !== k ? "p" + k : "c" + k : null; }
    const name = Object.keys(P.boards).find(b => Math.abs(P.boards[b][0] - x) < 78 && Math.abs(P.boards[b][1] - y) < 90);
    if (name) return "b_" + name;
    if (P.sled && Math.abs(x - P.sled[0]) < 110 && y > 280) return "out";
    if (x < 592 || x > 1104 || y < 60) return null;
    const h = Math.max(0, Math.min(M.HOOKS - 1, Math.round((x - P.hook(0)) / (P.hook(1) - P.hook(0)))));
    return "h" + (!byHand(s) && from[0] === "c" && s.mode !== "sum" ? M.hookOf(key(from)) : h);
  }
  const hands = Hands({
    svg, parts: () => parts, shop: () => shop, frozen: () => frozen, place: drop, target,
    canPick: name => /^c\d|^i$/.test(name) || (name[0] === "k" && ["set", "run", "sum"].includes(shop.state.mode)),
    stuck: () => null,
    home(name) {
      const s = shop.state;
      if (name === "i") hands.put(parts.i, P.x(s.i), P.flagY);
      else if (name[0] === "c") hands.put(parts[name], ...P.at(s.cards[Number(name.slice(1))], Number(name.slice(1))));
      else { const c = coat(s, name); hands.put(parts[name], ...place(s, c.hook, c.j)); }
    },
    grip: name => name === "i" ? 24 : name[0] === "k" ? -34 : 0,
    kind: name => name[0] === "c" ? "card" : name[0] === "k" ? "coat" : name,
    again: (from, name) => (from === "i" && name[0] === "c") || (from[0] === "c" && name[0] === "k"),
    picked(name) {
      const s = shop.state;
      if (name === "i") return "Now click where i should go. The arrow keys work too.";
      if (name[0] === "k") return byHand(s) ? "Now click the sled to erase it." : s.mode === "run" ? "Now click the length board." : "Now click the ans board.";
      return byHand(s) ? "Now click the hook for " + key(name) + "." : s.mode === "run" ? "Now click the length board." : s.mode === "sum" ? "Now click the sum board." : "Now click the hooks.";
    },
    idle: name => name === "out" ? "Click the coat first, and then the sled." : name[0] === "k" ? "Coats stay here. Cards bring keys, and buttons ask about them." : "Pick something to move first.",
    arrow: (name, step) => name === "i" ? { kind: "flag", to: shop.state.i + step } : null
  });

  // ---------- Words for this page ----------
  const coats = n => n + (n === 1 ? " coat" : " coats");
  function describe(op, r, was, now) {
    const looks = now.counts.checked - was.counts.checked, end = now.at !== undefined && now.at === now.cards.length ? " All the calls are finished." : "";
    if (op.kind === "place") {
      if (r.looked !== undefined) return (r.found ? "true: it’s here." : "false: it isn’t here.") + " That took " + (looks || "no") + (looks === 1 ? " look." : " looks.") + end;
      const n = now.hooks[op.hook].length;
      return (n > 1 ? coats(n) + " share hook " + op.hook + " now. That’s a collision, and it’s fine." : "It hangs on hook " + op.hook + " now.") + end;
    }
    if (op.kind === "skip") return "Right, this call has nothing to do." + end;
    if (op.kind === "remove") return "Coat " + r.coat.key + " is gone." + end;
    if (op.kind === "flag") return now.cards[now.i] ? "i is " + now.i + " now." : "i has passed the last card.";
    if (op.kind === "tally") return "Pocket " + r.key + " says " + M.find(now, r.key).value + (r.fresh ? ". It’s a new coat, which started at 0." : ".");
    if (op.kind === "keep") return r.fresh ? "Coat " + r.key + " remembers index " + op.card + "." : "Coat " + r.key + " was there already. Its pocket has the new index " + op.card + ".";
    if (op.kind === "ask" || op.kind === "count") return r.found ? "1: coat " + r.key + " is here." : "0: coat " + r.key + " isn’t here.";
    if (op.kind === "pair") return "The function has returned {" + now.returned.join(", ") + "}.";
    if (op.kind === "start") return "A new run starts at " + now.x + ". Which number comes next?";
    if (op.kind === "step") return "The run has " + now.length + " numbers now.";
    if (op.kind === "best") return "best is " + now.best + ".";
    if (op.kind === "add") return "sum is " + now.sum + ". Is there a coat for sum - k?";
    if (op.kind === "gain") return "Added " + r.value + ". " + (r.value === 1 ? "One part ends" : r.value + " parts end") + " at this card.";
    if (op.kind === "bump") return "Total " + r.key + " has come " + (M.find(now, r.key).value === 1 ? "once" : M.find(now, r.key).value + " times") + " now.";
    if (op.kind === "assign") return "Pocket " + r.key + " says " + op.value + " now. The old " + r.was + " is gone.";
    if (op.kind === "read") return "x is " + M.find(now, r.key).value + ".";
    return "The function has returned " + (Array.isArray(now.returned) ? "{}" : now.returned) + ".";
  }
  // Guess which hook a key goes to, before the page shows it.
  function guess(op, was, now) {
    const c = was.cards[op.card];
    if (!["keep", "tally"].includes(op.kind) || typeof c.v !== "number" || c.v < 0) return null;
    return { text: "which hook holds coat " + c.v + "?", options: ["0", "1", "2", "3", "4"], right: String(M.hookOf(c.v)) };
  }
  const shop = Workshop({
    topic: "hash", learnLabel: "Meet the coat room", handsLabel: "1. Coats", checkLabel: "Check my room", printHint: "Your answer will print here.",
    lead: "Move the cards, coats and flag i by hand.\nThe right hook lights up by itself.", learnLead: "Try each thing once.\nNothing here can break.",
    lessons: CoatLessons, tasks: CoatTasks, build, draw, animate, release: hands.release, describe, guess, apply: M.apply,
    spot(op, s) {
      const key = op.key ?? (op.kind === "ask" || op.kind === "pair" ? s.target - s.cards[s.i]?.v : undefined);
      return parts[op.kind === "place" ? "h" + op.hook : op.kind === "remove" ? "h" + op.hook : op.kind === "flag" ? "i" : op.kind === "step" || op.kind === "best" ? "b_length" : op.kind === "start" || op.kind === "add" ? "c" + op.card : key !== undefined && !Number.isNaN(key) ? "h" + M.hookOf(key) : "none"] || parts.i || parts.h2;
    },
    counts: s => [["Coats checked", s.counts.checked], ["Coats in the room", s.hooks.flat().length]]
  });
  shop.run();
})();
