// The ski trails page: draws the huts, the skier, cards and boards, and says what each drop means.
(() => {
  const M = TrailModel, A = TrailArt, N = SnowArt, B = LodgeArt, svg = document.getElementById("stage");
  const FALLS = ["height", "lca"], BOARDS = { level: { node: [380, 338] }, valid: { low: [280, 338], high: [402, 338] } };
  let parts = {}, frozen = false, boards = {};
  const el = html => { const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = html; return g; };
  const show = (html, cls, box = svg) => { const g = el(html); if (cls) g.setAttribute("class", cls); box.append(g); return g; };
  const num = name => Number(name.replace(/^\D+/, ""));
  const skier = `<g transform="scale(.56)">${LiftArt.person("", 1)}</g>`;
  const stand = s => { const [x, y] = A.at(s.at ?? 0); return s.at === null ? [x - 62, y + 22] : [x, y - 24]; };

  // ---------- Drawing ----------
  function add(name, label, html, [x, y], cls, box) {
    const g = show(html, "part " + cls, box);
    g.dataset.part = name;
    g.setAttribute("role", "button");
    g.setAttribute("tabindex", "0");
    g.setAttribute("aria-label", label);
    hands.put(g, x, y);
    return parts[name] = g;
  }
  function ropeLine() {
    return `<path class="ink stake" d="M44 123V238M446 123V238"/><path class="ink line" d="M44 131Q245 140 446 131"/>`;
  }
  function build(s) {
    parts = {};
    boards = BOARDS[s.mode] || {};
    svg.setAttribute("viewBox", `0 0 ${A.W} ${A.H}`);
    svg.innerHTML = "";
    if (s.cards.length || s.mode === "level") add("line", "The rope", `${s.mode === "level" ? `<text class="out" x="245" y="226">q</text>` : ""}<rect class="hit" x="44" y="114" width="402" height="124"/>${ropeLine()}<rect class="ring" x="52" y="118" width="386" height="92" rx="20"/>`, [0, 0], "rope-part");
    s.cards.forEach((c, k) => add("c" + k, "", N.card(c.v, c.does, k), A.rope(s.cards.length)(k), "card-part"));
    for (const [name, at] of Object.entries(boards)) add("b_" + name, "", `<g transform="scale(.82)">${B.board(name)}</g>`, at, "board");
    if (s.mode === "walk") show(`<text class="out order" x="245" y="172">${s.fn}</text><text class="out" x="245" y="200">${{ preorder: "hut, left, right", inorder: "left, hut, right", postorder: "left, right, hut" }[s.fn]}</text>`);
    if (s.mode === "lca") show(`<text class="out order" x="245" y="290">p = ${s.p}, q = ${s.q}</text>`);
    show("", "").id = "trees";
    show("", "").id = "waiting";
    show("", "air").id = "air";
  }
  const spoken = v => v === null ? "null" : v;
  function draw(s, code) {
    frozen = code;
    svg.classList.toggle("is-frozen", code);
    svg.dataset.mode = s.mode;
    const box = document.getElementById("trees"), focus = document.activeElement?.dataset?.part;
    box.replaceChildren();
    for (const name of Object.keys(parts)) if (/^(n|e|q)\d|^me$/.test(name)) delete parts[name];
    show(s.v.map((v, i) => v !== null && i ? A.trail(M.up(i), i) : "").join(""), "", box);
    if (["look", "bst"].includes(s.mode) && s.at !== null) for (const i of [M.L(s.at), M.R(s.at)]) if (i < M.SIZE && !M.hut(s, i)) { show(A.trail(s.at, i), "faint", box); add("e" + i, "Free place, " + (M.isLeft(i) ? "left" : "right") + " of hut " + s.v[s.at], A.free, A.at(i), "free", box); }
    s.v.forEach((v, i) => {
      if (v === null) return;
      const said = s.answers[i], g = add("n" + i, "Hut " + v + (i ? ", " + (M.isLeft(i) ? "left" : "right") + " of " + s.v[M.up(i)] : ", the root") + (said !== undefined ? ", answered " + spoken(said) : "") + (s.printed.includes(i) ? ", printed" : ""), A.hut(v, i, s.mode === "lca" ? v === s.p ? "p" : v === s.q ? "q" : "" : ""), A.at(i), "hut", box);
      g.classList.toggle("is-lit", s.printed.includes(i) || (s.mode === "level" ? i !== s.node && s.seen.includes(i) && !s.queue.includes(i) : s.mode === "valid" && s.done.includes(i)));
      g.classList.toggle("is-now", i === s.node);
    });
    s.v.forEach((_, i) => { if (s.answers[i] !== undefined) { const [x, y] = A.at(i), g = show(A.answer(spoken(s.answers[i])), "reply", box); g.dataset.of = i; hands.put(g, x, y - 38); } });
    if (s.queue && s.mode === "level") s.queue.forEach((i, j) => add("q" + j, "In the queue: " + s.v[i] + (j ? "" : ", first"), N.card(s.v[i], "", j), A.rope(Math.max(5, s.queue.length))(j), "card-part" + (j ? "" : " is-now"), box));
    if (!["level", ...FALLS].includes(s.mode)) add("me", "The skier, at " + (s.at === null ? "the start" : "hut " + s.v[s.at]), skier, stand(s), "skier", box);
    document.getElementById("waiting").innerHTML = s.fn ? A.calls(M.path(s.at).map(i => s.fn + "(" + s.v[i] + ")")) : "";
    s.cards.forEach((c, k) => {
      parts["c" + k].classList.toggle("is-now", k === s.call);
      parts["c" + k].classList.toggle("is-past", s.call !== undefined && k < s.call);
      parts["c" + k].setAttribute("aria-label", "Card " + (c.does ? c.does + " " : "return ") + c.v + (k === s.call ? ", do this now" : ""));
    });
    const [low, high] = s.range?.[s.at ?? 0] || [], shown = { node: s.node == null ? "" : s.v[s.node], low: low ?? "−∞", high: high ?? "∞" };
    for (const name of Object.keys(boards)) {
      parts["b_" + name].querySelector(".is-value").textContent = shown[name];
      parts["b_" + name].classList.toggle("is-old", s.mode === "valid" && !s.set);
      parts["b_" + name].setAttribute("aria-label", name + ": " + (shown[name] === "" ? "empty" : shown[name]));
    }
    if (/^[neqm]/.test(focus || "")) (parts[focus] || parts.me || parts.n0)?.focus({ preventScroll: true });
  }

  // ---------- Motion ----------
  const arc = (a, b) => [a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 36], b];
  const step = ([x, y]) => `translate(${x}px, ${y}px)`;
  function fly(html, path, land) {
    if (shop.quick.matches) return;
    const g = show(html, "", document.getElementById("air"));
    if (land) land.style.opacity = "0";
    const run = g.animate(path.map(p => ({ transform: step(p) })), { duration: 460, easing: "ease-in-out" });
    run.onfinish = run.oncancel = () => { g.remove(); if (land) land.style.opacity = ""; };
  }
  function bounce(g) { if (g && !shop.quick.matches) g.querySelector(".cabin")?.animate([{ transform: "none" }, { transform: "translateY(-8px)" }, { transform: "none" }], 420); }
  const face = v => `<text class="word is-air">${v}</text>`, onBoard = name => [boards[name][0], boards[name][1] + 16];
  function animate(op, was, now, r) {
    document.getElementById("air").replaceChildren();
    if (parts.me && was.at !== now.at && !shop.quick.matches) parts.me.animate(arc(stand(was), stand(now)).map(p => ({ transform: step(p) })), { duration: 480, easing: "ease-in-out" });
    if (op.kind === "print") bounce(parts["n" + was.at]);
    if (op.kind === "null") bounce(parts["n" + was.at]);
    if (op.kind === "take") { fly(face(was.v[was.queue[0]]), arc(A.rope(Math.max(5, was.queue.length))(0), onBoard("node"))); bounce(parts["n" + now.node]); }
    if (op.kind === "push") { const j = now.queue.length - 1; fly(N.card(now.v[op.slot], "", j), arc(A.at(op.slot), A.rope(Math.max(5, now.queue.length))(j)), parts["q" + j]); }
    if (op.kind === "plant") fly(face(r.value), arc(A.rope(was.cards.length)(op.card), A.at(op.slot)), parts["n" + op.slot]);
    if (op.kind === "limit") fly(face(r.value), arc(A.at(op.slot), onBoard(op.which)));
    if (op.kind === "answer") {
      const [x, y] = A.at(op.slot), k = was.cards.findIndex(c => c.v === op.value);
      fly(A.answer(r.value), arc(A.rope(was.cards.length)(k), [x, y - 38]), svg.querySelector(`.reply[data-of="${op.slot}"]`));
    }
  }

  // ---------- What a pick and a drop mean ----------
  function drop(from, to) {
    const s = shop.state, k = num(from), place = /^[ne]\d/.test(to || "") ? num(to) : -1;
    if (from === "me") return place >= 0 ? shop.act({ kind: "go", slot: place }) : shop.say("Drop the skier on a hut.");
    if (from[0] === "q") return to === "b_node" ? shop.act({ kind: "take" }) : shop.say("Drop the first card on the node board.");
    if (from[0] === "n") {
      if (s.mode === "level") return to === "line" || to?.[0] === "q" ? shop.act({ kind: "push", slot: k }) : shop.say("Drop the hut on the rope to add it to the queue.");
      return to?.startsWith("b_") ? shop.act({ kind: "limit", slot: k, which: to.slice(2) }) : shop.say("Drop the hut on the low board or the high board.");
    }
    if (place < 0) return shop.say(s.mode === "bst" ? "Drop the card on the free place under the skier." : "Drop the card on a hut.");
    if (s.mode === "bst") return shop.act({ kind: "plant", card: k, slot: place });
    return shop.act({ kind: "answer", slot: place, value: s.cards[k].v });
  }
  function target(from, x, y) {
    const name = Object.keys(boards).find(b => Math.abs(boards[b][0] - x) < 60 && Math.abs(boards[b][1] - y) < 90);
    if (name && from !== "me") return "b_" + name;
    if (from[0] === "n") return shop.state.mode === "level" && x < 460 && y > 100 && y < 250 ? "line" : null;
    if (from[0] === "q") return null;
    let best = null, near = 48;
    for (let i = 0; i < M.SIZE; i++) for (const p of ["n" + i, "e" + i]) if (parts[p]) { const [u, v] = A.at(i), d = Math.hypot(u - x, v - y); if (d < near) { near = d; best = p; } }
    return best;
  }
  const hands = Hands({
    svg, parts: () => parts, shop: () => shop, frozen: () => frozen, place: drop, target, stuck: () => null,
    canPick: name => name === "me" || name === "q0" || name[0] === "c" || (name[0] === "n" && ["level", "valid"].includes(shop.state.mode)),
    home(name) {
      const s = shop.state;
      hands.put(parts[name], ...(name === "me" ? stand(s) : name[0] === "n" ? A.at(num(name)) : A.rope(name[0] === "q" ? Math.max(5, s.queue.length) : s.cards.length)(num(name))));
    },
    grip: name => name === "me" ? 24 : 0,
    kind: name => name === "me" ? "skier" : name[0] === "n" ? "hut" : name[0] === "q" ? "queue" : "card",
    again: (from, name) => (from === "me" && name[0] === "n") || (from[0] === "n" && name[0] === "q"),
    picked: name => name === "me" ? "Now click a hut. The left and right arrow keys work too." : name[0] === "q" ? "Now click the node board." : name[0] === "n" ? shop.state.mode === "level" ? "Now click the rope." : "Now click the low board or the high board." : shop.state.mode === "bst" ? "Now click the free place for the new hut." : "Now click the hut that answers.",
    idle: name => /^q/.test(name) ? "Only the first card can leave the queue." : parts.me ? "Pick the skier first." : shop.state.mode === "level" ? "Pick the first card or a hut." : "Pick a card first.",
    arrow(name, by) { const s = shop.state; return name === "me" && s.at !== null ? { kind: "go", slot: by < 0 ? M.L(s.at) : M.R(s.at) } : null; }
  });

  // ---------- Words for this page ----------
  function describe(op, r, was, now) {
    const here = now.at === null ? null : now.v[now.at], v = was.v[op.slot], more = now.cards[now.call] ? " Next: " + now.cards[now.call].does + " " + now.cards[now.call].v + "." : " All the calls are finished.";
    if (op.kind === "go") return now.mode === "valid" ? "The skier is at hut " + here + ". Which limit changes?" : now.mode === "bst" ? "Compare " + now.cards[now.call].v + " with " + here + "." : now.fn ? "A new call starts at hut " + here + ". Hut " + was.v[was.at] + " waits." : "root is hut " + here + " now.";
    if (op.kind === "print") return "Hut " + here + " printed.";
    if (op.kind === "return") return now.at === null ? "The first call has returned, so the whole walk is over." : "Back at hut " + here + ". It goes on where it stopped.";
    if (op.kind === "null") return r.empty ? "true: there is no hut on the left." : "false: there is a hut on the left.";
    if (op.kind === "crash") return "x is " + (r.oops ? "never set." : now.v[M.L(now.at)] + ".");
    if (op.kind === "take") return "Hut " + now.v[now.node] + " printed. Which huts does it bring into the queue?";
    if (op.kind === "push") return "Hut " + v + " waits at the back of the queue.";
    if (op.kind === "plant") return "Hut " + r.value + " is in the tree." + more;
    if (op.kind === "tell") return (op.value ? "true: it’s here." : "false: the trail ended.") + more;
    if (op.kind === "limit") return "Is " + here + " between low and high?";
    if (op.kind === "judge") return now.returned !== null ? "The function has returned " + now.returned + "." : "That side is fine. Back at hut " + here + ".";
    return now.returned !== null ? "The root answered " + now.returned + ". That is the result." : "Hut " + v + " sends " + r.value + " up.";
  }
  function guess(op, was, now) {
    if (op.kind === "go" && now.mode === "walk") return { text: "what does the new call do first?", options: ["go left", "print", "go right"], right: { left: "go left", print: "print", right: "go right" }[M.next(now, now.at)] };
    if (op.kind === "take") return { text: "how many huts join the queue next?", options: ["0", "1", "2"], right: String(M.kids(now, now.node).length) };
    return null;
  }
  const shop = Workshop({
    topic: "trees", learnLabel: "Meet the trails", handsLabel: "1. Trails", checkLabel: "Check my trails", printHint: "Your answer will print here.",
    lead: "Move the skier and the cards by hand.", learnLead: "Try each thing once.\nNothing here can break.",
    lessons: TrailLessons, tasks: TrailTasks, build, draw, animate, release: hands.release, describe, guess, apply: M.apply,
    spot: (op, s) => op.kind === "take" ? parts.b_node : op.kind === "limit" ? parts["b_" + op.which] : parts["n" + op.slot] || parts["e" + op.slot] || parts["n" + (s.at ?? 0)],
    counts: s => [["Huts visited", s.mode === "level" ? s.ans.length : s.visits], s.mode === "level" ? ["In the queue", s.queue.length] : FALLS.includes(s.mode) ? ["Answers", Object.keys(s.answers).length] : s.fn ? ["Calls waiting", Math.max(0, M.path(s.at).length - 1)] : ["Row", s.at === null ? 1 : M.path(s.at).length]]
  });
  shop.run();
})();
