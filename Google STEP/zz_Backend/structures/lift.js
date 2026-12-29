// The ski lift page: draws the line, the lift, the ring and the two snowmen, and says what each drop means.
(() => {
  const M = LiftModel, A = LiftArt, N = SnowArt, L = LodgeArt, svg = document.getElementById("stage");
  let P, word, parts = {}, frozen = false;
  const el = html => { const g = document.createElementNS("http://www.w3.org/2000/svg", "g"); g.innerHTML = html; return g; };
  const LINE_Y = A.FEET;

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
  const show = html => { const g = el(html); svg.append(g); return g; };
  function build(s, task) {
    P = A.plan(s);
    word = task?.chair || "pop";
    parts = {};
    svg.setAttribute("viewBox", `0 0 ${A.W} ${A.H}`);
    svg.innerHTML = "";
    if (P.chair) show(A.cable(P.chair, P.chairY));
    if (P.n) {
      const a = P.x(-1) - 6, b = P.x(P.n) + 6, y = P.cardY - 33;
      show(`<path class="ink stake" d="M${a} ${y - 8}V${y + 112}M${b} ${y - 8}V${y + 112}"/><path class="ink line" d="M${a} ${y}Q${(a + b) / 2} ${y + 9} ${b} ${y}"/>`);
      if (s.at === undefined) add("p" + P.n, "After the last card", `<rect class="hit" x="-32" y="-40" width="64" height="76"/>`, P.x(P.n), P.cardY, "post");
      s.cards.forEach((c, k) => add("c" + k, "", N.card(c.v, c.does, k), P.x(k), P.cardY, "card-part"));
      if (s.k) show(`<rect class="frame-of" id="frame" x="-34" y="-46" width="${66 * s.k + 2}" height="90" rx="20"/>`);
    }
    if (P.ring) {
      show(A.track(P.ring));
      s.ring.a.forEach((_, j) => add("r" + j, "", N.box(j, 78), P.ring.x(j), P.ring.y(j), "box"));
      show(`<text class="out" x="${P.person(0) + 44}" y="${LINE_Y - 8}" style="text-anchor:start">the line follows</text>`);
    }
    if (P.chair) add("lift", "The lift: " + word, A.chair(word), P.chair, P.chairY, "chair");
    if (P.home) add("home", "The sled: pop_back", N.sled.replace(">pop<", ">pop_back<"), P.home, 380, "sled");
    if (P.board) add("board", "", L.board(s.tally ? "count" : s.name), P.board, 300, "board");
    if (P.piles) for (const [name, x] of Object.entries(P.piles)) add(name, "", `<rect class="hit" x="-92" y="-20" width="184" height="440"/>${N.snowman}${A.plate(name)}<rect class="ring" x="-78" y="246" width="156" height="172" rx="40"/>`, x, 0, "man");
    else if (!P.ring) add("line", "", `<rect class="hit" x="${P.person(M.LIMIT - 1) - 34}" y="-106" width="${P.person(0) - P.person(M.LIMIT - 1) + 68}" height="126"/><path class="lane" d="M${P.person(M.LIMIT - 1) - 30} 9H${P.person(0) + 34}"/><rect class="ring" x="${P.person(M.LIMIT - 1) - 34}" y="-108" width="${P.person(0) - P.person(M.LIMIT - 1) + 68}" height="126" rx="24"/>`, 0, LINE_Y, "lane-part");
    const crowd = el("");
    crowd.id = "pile";
    svg.append(crowd);
    if (P.n && s.at === undefined) add("i", "", L.flag("i", "#8FDCC8"), P.x(s.i), P.flagY, "flag");
    if (P.ring) { add("front", "", A.sign("front", "#8FDCC8"), 0, 0, "flag"); add("back", "", A.sign("back", "#FFCB58"), 0, 0, "flag"); }
    const air = el("");
    air.setAttribute("class", "air");
    air.id = "air";
    svg.append(air);
  }
  function signAt(name, s) { const j = s.ring[name]; return [P.ring.x(j), P.ring.y(j) + (name === "front" ? -52 : 50)]; }
  function draw(s, code) {
    frozen = code;
    svg.classList.toggle("is-frozen", code);
    const crowd = document.getElementById("pile"), focus = document.activeElement?.dataset?.part;
    crowd.replaceChildren();
    for (const name of Object.keys(parts)) if (/^[wab]\d/.test(name)) delete parts[name];
    s.line.forEach((p, j) => {
      const where = [j === 0 && "in front", j === s.line.length - 1 && "at the back"].filter(Boolean).join(" and ") || "in the middle";
      add("w" + j, "Person " + p.v + ", " + where, A.person(p.v, p.id, !!s.k), P.person(j), LINE_Y, "person" + (j === 0 && !s.ring ? " is-first" : "") + (j && j === s.line.length - 1 && s.k ? " is-last" : "") + (p.v === "?" ? " is-junk" : ""), crowd);
    });
    if (s.line.length && !s.ring) {
      const q = s.k ? "dq" : "q", n = s.line.length - 1;
      crowd.append(el(`<text class="out" x="${P.person(0) + (n ? 0 : -4)}" y="${LINE_Y - 106}">${n > 1 || !n ? q + "." : ""}front()</text>${n ? `<text class="out" x="${P.person(n)}" y="${LINE_Y - 106}">${n > 1 ? q + "." : ""}back()</text>` : ""}`));
    }
    if (s.piles) for (const [pile, key] of [["in", "a"], ["out", "b"]]) {
      const hats = s.piles[pile];
      hats.forEach((h, k) => {
        const g = add(key + k, "Hat " + h.v + " on " + pile + (k === hats.length - 1 ? ", on top" : ", under other hats"), N.hat(h.v, h.id), P.piles[pile] + ((k * 5) % 3 - 1) * 1.6, N.HEAD - N.RISE * k, "hat" + (k === hats.length - 1 ? " is-top" : ""), crowd);
        g.querySelector(".word").textContent = h.v;
      });
      if (hats.length) crowd.append(el(`<text class="toplabel" x="${P.piles[pile] - 54}" y="${N.HEAD - N.RISE * (hats.length - 1) - 9}">${pile}.top()</text>`));
      parts[pile].setAttribute("aria-label", "Snowman " + pile + ", with " + hats.length + (hats.length === 1 ? " hat" : " hats"));
    }
    parts.line?.setAttribute("aria-label", "The line, with " + s.line.length + " waiting");
    s.cards.forEach((c, k) => {
      const down = !!s.seen && !s.seen.includes(k), g = parts["c" + k];
      g.classList.toggle("is-down", down);
      g.classList.toggle("is-now", k === (s.at ?? s.i));
      g.classList.toggle("is-past", s.at !== undefined && k < s.at);
      g.setAttribute("aria-label", "Card " + k + (down ? ", face down" : ": " + [c.does, c.v].filter(x => x !== undefined).join(" ")) + (k === s.at ? ", do this now" : ""));
    });
    if (s.k) document.getElementById("frame").style.transform = `translate(${P.x(s.i - s.k + 1)}px, ${P.cardY}px)`, document.getElementById("frame").classList.toggle("is-part", s.i < s.k - 1 || s.i >= P.n);
    if (P.ring) {
      s.ring.a.forEach((v, j) => {
        const g = parts["r" + j], live = (j - s.ring.front + s.ring.a.length) % s.ring.a.length < s.ring.count;
        g.querySelector(".word").textContent = v ?? "?";
        g.classList.toggle("is-spare", !live);
        g.setAttribute("aria-label", "a[" + j + "]: " + (v ?? "nothing written yet") + (live ? "" : ", free"));
      });
      document.getElementById("count").textContent = s.ring.count;
      for (const name of ["front", "back"]) { hands.put(parts[name], ...signAt(name, s)); parts[name].setAttribute("aria-label", "Flag " + name + ", at " + s.ring[name]); }
    }
    if (P.board) board(s.tally ? Object.entries(s.tally).map(([c, n]) => c + ":" + n) : s.ans);
    if (parts.i) { hands.put(parts.i, P.x(s.i), P.flagY); parts.i.setAttribute("aria-label", "Flag i, at " + s.i); }
    if (focus && /^[wab]\d/.test(focus)) (parts[focus] || parts.line || parts.in)?.focus({ preventScroll: true });
  }
  // One big value, or rows of small ones.
  function board(list) {
    const t = parts.board.querySelector(".is-value"), per = shop.state?.tally || list.some(v => String(v).length > 3) ? 2 : 3, rows = [];
    for (let j = 0; j < list.length; j += per) rows.push(list.slice(j, j + per).join(" "));
    const big = list.length === 1 && String(list[0]).length < 4;
    t.innerHTML = big ? list[0] : rows.map((r, j) => `<tspan x="0" y="${(rows.length > 3 ? -5 : 3) + j * 16}">${r}</tspan>`).join("");
    t.classList.toggle("is-small", !big);
    t.style.fontSize = rows.length > 3 ? "13px" : "";
    parts.board.setAttribute("aria-label", (list.length ? "Board: " + list.join(", ") : "Board: empty"));
  }

  // ---------- Motion ----------
  function fly(html, path, { cls = "", fade, land, ms = 430 } = {}) {
    if (shop.quick.matches) return;
    const g = el(html);
    g.setAttribute("class", cls);
    document.getElementById("air").append(g);
    if (land) land.style.opacity = "0";
    const run = g.animate(path.map(([x, y], j) => ({ transform: `translate(${x}px, ${y}px)`, opacity: fade && j === path.length - 1 ? 0 : 1 })), { duration: ms, easing: "ease-in-out" });
    run.onfinish = run.oncancel = () => { g.remove(); if (land) land.style.opacity = ""; };
  }
  const arc = (a, b) => [a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 46], b];
  const ride = from => [from, [P.chair, P.chairY], [P.chair + 40, P.chairY - 12], [P.chair + 330, P.chairY - 99]];
  function ghost(v, x, y) {
    const g = el(`<g class="ghost float">${L.ghost(v)}</g>`);
    g.setAttribute("transform", `translate(${x} ${y})`);
    document.getElementById("air").append(g);
    setTimeout(() => g.remove(), 2250);
  }
  function animate(op, was, now, r) {
    document.getElementById("air").replaceChildren();
    const face = v => `<text class="word is-air">${v}</text>`, card = [P.x(op.card), P.cardY + 10], hat = h => N.hat(h.v, h.id).replace('y="-12"></text>', `y="-12">${h.v}</text>`), top = (pile, s) => [P.piles[pile], N.HEAD - N.RISE * (s.piles[pile].length - 1)];
    if (op.kind === "push" && now.piles) fly(hat(now.piles.in.at(-1)), arc(card, top("in", now)), { land: parts["a" + (now.piles.in.length - 1)] });
    else if (op.kind === "push") { const j = now.line.length - 1, p = now.line[j]; fly(A.person(p.v, p.id), [[Math.min(card[0], P.person(j) - 40), LINE_Y - 60], [P.person(j), LINE_Y]], { land: parts["w" + j] }); }
    if (op.kind === "shift") fly(hat(was.piles[op.from].at(-1)), arc(top(op.from, was), top(op.to, now)), { land: parts[(op.to === "in" ? "a" : "b") + (now.piles[op.to].length - 1)] });
    if (op.kind === "leave") { if (r.lost != null) ghost(r.lost, P.piles[op.from], top(op.from, was)[1] - 40); else fly(hat(r.who), ride(top(op.from, was)), { fade: true, ms: 1000 }); }
    if (op.kind === "pop" || op.kind === "popBack") {
      const j = op.kind === "pop" ? 0 : was.line.length - 1, from = [P.person(j), LINE_Y];
      if (r.lost != null) ghost(r.lost, from[0], LINE_Y - 100);
      else fly(A.person(r.who.v, r.who.id), j === 0 && op.kind === "pop" ? ride(from) : [from, [P.home + 10, 384], [P.home - 130, 392]], { fade: true, ms: 1000 });
      // Everyone else takes one step forward.
      if (op.kind === "pop" && !shop.quick.matches) now.line.forEach((_, k) => parts["w" + k].animate([{ transform: `translate(${P.person(k + 1)}px, ${LINE_Y}px)` }, { transform: `translate(${P.person(k)}px, ${LINE_Y}px)` }], { duration: 360, delay: 60 * k, fill: "backwards", easing: "ease-in-out" }));
    }
    if (op.kind === "take") fly(face(r.value), arc([P.person(0), LINE_Y - 24], [P.board, 318]));
    if (op.kind === "write") {
      fly(face(now.ring.a[op.to]), arc(card, [P.ring.x(op.to), P.ring.y(op.to) + 13]));
      if (r.lost != null) ghost(r.lost, P.ring.x(op.to), P.ring.y(op.to) - 30);
    }
  }

  // ---------- What a pick and a drop mean ----------
  const topOf = name => { const pile = name[0] === "a" ? "in" : "out"; return [pile, shop.state.piles[pile].length - 1]; };
  const isHat = name => /^[ab]\d/.test(name), isPerson = name => /^w\d/.test(name);
  function place(from, to) {
    const s = shop.state, k = Number(from.slice(1)), at = Number(to?.slice(1));
    if (to && isPerson(to) && from[0] === "c") to = "line";
    if (to && isHat(to) && from !== to) to = to[0] === "a" ? "in" : "out";
    if (from[0] === "c") {
      if (s.ring) return to?.[0] === "r" ? shop.act({ kind: "write", card: k, to: at }) : shop.say("Drop the card on a place in the ring. The line only follows it.");
      if (s.piles) return to === "in" ? shop.act({ kind: "push", card: k }) : shop.say(to === "out" ? "New hats go on the snowman called in. out is only for turning the pile over." : "Drop the card on the snowman called in.");
      return to === "line" || to === "w" ? shop.act({ kind: "push", card: k }) : shop.say("Drop the card on the line to push it.");
    }
    if (isPerson(from)) {
      if (to === "lift") return k ? shop.act({ kind: "skip", at: k }) : shop.act({ kind: "pop" });
      if (to === "home") return k === s.line.length - 1 ? shop.act({ kind: "popBack" }) : shop.act({ kind: "skip", at: k });
      if (to === "board" && !s.tally) return k ? shop.act({ kind: "skip", at: k }) : shop.act({ kind: "take" });
      return shop.say(to === "line" || (to && isPerson(to)) ? "Back in the same place. Nobody can change places in a queue." : "Drop the person on the chair to pop" + (s.k ? ", on the sled to pop from the back, or on the board to copy the value." : s.tally ? "." : ", or on the board to copy the value."));
    }
    if (isHat(from)) {
      const pile = from[0] === "a" ? "in" : "out";
      if (to === "lift") return shop.act({ kind: "leave", from: pile });
      if ((to === "in" || to === "out") && to !== pile) return shop.act({ kind: "shift", from: pile, to });
      return shop.say(to === pile ? "You put it back." : "Drop the hat on the other snowman, or on the chair to send it away.");
    }
    if (from === "i" && /^[cp]\d/.test(to)) return shop.act({ kind: "flag", to: at });
    if ((from === "front" || from === "back") && /^r\d/.test(to)) return shop.act({ kind: "turn", name: from, to: at });
    shop.say("Drop " + (from === "i" ? "flag i under a card." : from + " on a place in the ring."));
  }
  function target(from, x, y) {
    const s = shop.state, near = (list, far) => { const [d, j] = list.map(([a, b], j) => [Math.hypot(a - x, b - y), j]).reduce((a, b) => b[0] < a[0] ? b : a); return d < far ? j : -1; };
    if (from === "i") { const k = Math.max(0, Math.min(P.n, Math.round((x - P.x(0)) / 66))); return Math.abs(y - P.flagY) < 150 ? (k === P.n ? "p" : "c") + k : null; }
    if (P.ring) { const j = near(s.ring.a.map((_, j) => [P.ring.x(j), P.ring.y(j)]), 88); return j < 0 ? null : "r" + j; }
    if (Math.abs(x - P.chair) < 66 && y > 180) return "lift";
    if (P.board && Math.abs(x - P.board) < 86 && y > 180) return "board";
    if (P.home && x < P.home + 86 && y > 290) return "home";
    if (P.piles) return Object.keys(P.piles).find(name => Math.abs(P.piles[name] - x) < 94) || null;
    return y > 270 && x > P.person(M.LIMIT - 1) - 60 && x < P.person(0) + 50 ? "line" : null;
  }
  const hands = Hands({
    svg, parts: () => parts, shop: () => shop, frozen: () => frozen, place, target,
    canPick: name => /^[cwab]\d|^i$|^front$|^back$/.test(name),
    stuck(name) {
      const s = shop.state, k = Number(name.slice(1));
      if (isHat(name)) { const [pile, top] = topOf(name); return k < top ? { kind: "under", pile, at: k } : null; }
      return isPerson(name) && !s.ring && k && !(s.k && k === s.line.length - 1) ? { kind: "skip", at: k } : null;
    },
    home(name) {
      const s = shop.state, k = Number(name.slice(1));
      if (name === "i") hands.put(parts.i, P.x(s.i), P.flagY);
      else if (name === "front" || name === "back") hands.put(parts[name], ...signAt(name, s));
      else if (name[0] === "c") hands.put(parts[name], P.x(k), P.cardY);
      else if (isPerson(name)) hands.put(parts[name], P.person(k), LINE_Y);
      else hands.put(parts[name], P.piles[topOf(name)[0]], N.HEAD - N.RISE * k);
    },
    grip: name => isPerson(name) ? 46 : isHat(name) ? 18 : name === "i" ? 24 : 0,
    kind: name => name[0] === "c" ? "card" : isPerson(name) ? "person" : isHat(name) ? name[0] === "a" ? "in" : "out" : name,
    again: (from, name) => (from === "i" && name[0] === "c") || (from[0] === "c" && (isPerson(name) || isHat(name))) || (isHat(from) && isHat(name) && from[0] !== name[0]),
    picked(name) {
      const s = shop.state;
      if (name[0] === "c") return s.ring ? "Now click a place in the ring." : s.piles ? "Now click the snowman called in." : "Now click the line.";
      if (isPerson(name)) return s.ring ? "Here the line only follows the ring. Move front, back and count." : "Now click the chair" + (s.k ? ", the sled or the board." : s.tally ? "." : " or the board.");
      if (isHat(name)) return "Now click the other snowman, or the chair.";
      return "Now click where " + name + " should go. The arrow keys work too.";
    },
    idle: name => name === "lift" ? shop.state.piles ? "Click a top hat first, and then the chair." : "Click the front person first, and then the chair." : name === "line" || name === "in" ? "Pick a card first, and then click here." : "Pick something to move first.",
    arrow(name, step) {
      const s = shop.state;
      if (name === "i") return { kind: "flag", to: s.i + step };
      return name === "front" || name === "back" ? { kind: "turn", name, to: (s.ring[name] + step + s.ring.a.length) % s.ring.a.length } : null;
    }
  });

  // ---------- Words for this page ----------
  function describe(op, r, was, now) {
    const first = now.line[0], jumped = now.at !== undefined && now.at - was.at > 1 ? " The next call did nothing, because the queue was " + (was.cards[was.at + 1].does === "pop" ? "empty." : "full.") : "", done = now.at > was.at ? now.at === now.cards.length ? " All the calls are finished." : " That call is finished." : "";
    if (op.kind === "push" && now.piles) return op.card === was.at && now.cards[now.at]?.does === "pop" ? "It’s on in. The next call is pop. Where is the oldest hat?" : "It’s on in now." + (now.at === now.cards.length ? " All the calls are finished." : "");
    if (op.kind === "push") { const v = now.line.at(-1).v; return v + " joined at the back" + (now.tally ? ". The board says it has come " + (now.tally[v] === 1 ? "once." : now.tally[v] + " times.") : was.line.length ? "." : ", and is also in front, because nobody else is waiting."); }
    if (op.kind === "pop" || op.kind === "popBack") return first ? r.who.v + " left. " + first.v + " is in front now." : r.who.v + " left. The line is empty.";
    if (op.kind === "take") return "Copied " + r.value + ". The person is still in line, because front() only looks.";
    if (op.kind === "shift") return now.piles[op.from].length ? "One hat moved. " + now.piles[op.from].at(-1).v + " is on top of " + op.from + " now." : op.from + " is empty now, and " + op.to + " has the opposite order.";
    if (op.kind === "leave") return r.who.v + " left." + done;
    if (op.kind === "flag") return now.i >= now.cards.length ? "i has passed the last card." : "i is on card " + now.i + " now.";
    if (op.kind === "write") return "Written in place " + op.to + "." + (done || " What else changes in a push?") + jumped;
    if (op.kind === "turn") return op.name + " is on place " + op.to + " now." + done + jumped;
    if (op.kind === "count") return "count is " + now.ring.count + "." + done + jumped;
    return "The function has returned " + now.returned + ".";
  }
  function guess(op, was, now) {
    if (!["push", "pop", "popBack"].includes(op.kind) || now.piles) return null;
    const right = now.line[0]?.v, options = [...new Set([right, was.line[0]?.v, now.line.at(-1)?.v])].filter(v => v !== undefined).map(String);
    return right === undefined || options.length < 2 ? null : { text: "who is in front?", options: options.sort(), right: String(right) };
  }
  const shop = Workshop({
    topic: "queues", learnLabel: "Meet the lift", handsLabel: "1. Lift", checkLabel: "Check my line", printHint: "Your answer will print here.",
    lead: "Move the people and flag i by hand.\nEvery move is a line or two of C++.", learnLead: "Try each thing once.\nNothing here can break.",
    lessons: LiftLessons, tasks: LiftTasks, build, draw, animate, release: hands.release, describe, guess,
    apply(s, op, task) {
      if (op.kind === "skip") return { refuse: ["No skipping the line", s.k ? "Only the person in front or at the back can move." : op.at === 1 ? "One person came earlier. Only the front can leave." : op.at + " people came earlier. Only the front can leave."] };
      if (op.kind === "under") return { refuse: ["That hat is stuck", "There are hats on top of it. A stack only lets you touch the top one."] };
      return M.apply(s, op, task?.lost);
    },
    refused(op) {
      if (shop.quick.matches || (op.kind !== "skip" && op.kind !== "under")) return;
      const names = op.kind === "skip" ? shop.state.line.map((_, k) => "w" + k).filter((_, k) => k !== op.at) : [op.pile === "in" ? "a" + op.at : "b" + op.at];
      for (const name of names) parts[name].firstElementChild.nextElementSibling.animate([0, 5, -5, 3, 0].map(a => ({ transform: `rotate(${a}deg)` })), 420);
    },
    spot: (op, s) => parts[op.kind === "skip" ? "w" + op.at : op.kind === "under" ? (op.pile === "in" ? "a" : "b") + op.at : op.kind === "flag" ? "i" : op.kind === "turn" ? op.name : op.kind === "write" ? "r" + op.to : op.kind === "push" ? "c" + op.card :
      op.kind === "popBack" ? "w" + (s.line.length - 1) : op.kind === "pop" || op.kind === "take" || op.kind === "return" ? "w0" : op.from ? op.from : "none"] || (parts.lift || document.getElementById("count")),
    counts: s => s.piles ? [["Pushes", s.counts.push], ["Pops", s.counts.pop], ["Hats turned over", s.counts.shift]] : [["Pushes", s.counts.push], ["Pops", s.counts.pop], ["Size", s.line.length]]
  });
  shop.run();
})();
