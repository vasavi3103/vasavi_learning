// The Frosted Lodge: draws an array, and lets her copy values and move flags by dragging, clicking or with the keyboard.
// lodge-model.js decides what a move does, lodge-tasks.js holds the tasks, and lodge-art.js draws the parts.
(() => {
  const $ = id => document.getElementById(id);
  const M = LodgeModel, Art = LodgeArt, TASKS = LodgeTasks, LESSONS = LodgeLessons, LEARN = "learn", TOPIC = "arrays";
  const svg = $("lodge"), night = $("night"), still = matchMedia("(prefers-reduced-motion: reduce)");
  const COLORS = { i: "#BFEBDD", j: "#FFC9BC", k: "#D9CCFF", low: "#BFEBDD", mid: "#FFE08A", high: "#FFC9BC", n: "#FFCB58" };
  const names = [LEARN, ...Object.keys(TASKS)];

  let task = LEARN, lesson = 0, setup, values = [], state, moves = [], at = 0;   // moves[0..at) have happened; the rest can be redone.
  let mode = "hands", checked = false, solved = false, codeRight = false, replaying = false, choosing = null, picked = null, toldFixed = false;
  let event = {}, lessonDone = false, turn = 0, place, parts = {}, layers = {};
  const typed = {}, own = {};
  const T = () => TASKS[task], L = () => LESSONS[lesson], learning = () => task === LEARN;
  const sized = () => learning() ? !!L().sized : !!T().sized;
  const isSolved = () => !learning() && at > 0 && (T().solved ? T().solved(state, setup) : M.values(state).join() === T().answer(values, setup).join());
  // swap() is three lines she has already written herself, so it opens once she has reversed an array by hand.
  const swapOpen = () => Progress.get(TOPIC).hands.includes("reverse");
  const pause = ms => new Promise(done => setTimeout(done, still.matches ? ms / 3 : ms));

  // ---------- Starting ----------
  function begin() {
    if (learning()) return M.make({ values: L().values, cap: L().cap, flags: L().flags, vars: L().vars });
    return M.make({ values, frosted: T().frosted, ...T().begin(setup) });
  }
  function start() {
    turn++;
    closeNotice();
    release();
    choose(null);
    if (!learning()) {
      setup = own[task] ||= { k: 0, x: 0, full: false, ...T().start, values: [...T().start.values] };
      setup.k = Math.min(setup.k, setup.values.length - 1);
      values = setup.values;
    }
    state = begin();
    moves = [];
    at = 0;
    mode = "hands";
    checked = solved = codeRight = replaying = lessonDone = toldFixed = false;
    event = {};
    build();
    $("title").textContent = learning() ? L().title : T().title;
    $("lead").textContent = learning() ? "Learn the lodge, one small thing at a time." : "Copy values and move the flags.\nEvery move is one line of C++.";
    say(learning() ? L().ask : T().first);
    clearOutput();
    if (!learning()) {
      $("whole").open = false;
      $("wholeText").textContent = T().about;
      $("fn").innerHTML = Blanks.whole(T().code);
    }
    draw();
  }
  function open(name, at = 0) {
    task = name;
    lesson = at;
    openPanel(false);
    start();
    for (const tab of $("tabs").children) tab.setAttribute("aria-pressed", tab.dataset.task === name);
    Progress.visit(TOPIC, name, name === LEARN ? "Learn the lodge" : T().tab);
    try { history.replaceState(null, "", "#" + name); } catch (e) { /* Not needed to work. */ }
  }

  // ---------- Doing a move ----------
  const needed = (id, after) => learning() || !T().needed || T().needed(id, setup, after);
  const spot = p => "cell" in p ? "c" + p.cell : "v:" + p.name;
  const placeOf = op => op.kind === "set" ? spot([op.from, op.to].find(p => "cell" in p && !M.inside(state, p.cell)) || [op.from, op.to].find(p => state.seen && "cell" in p && !state.seen.includes(p.cell)) || op.to) :
    op.kind === "compare" ? spot([op.left, op.right].find(p => state.seen && "cell" in p && !state.seen.includes(p.cell)) || op.left) : op.kind === "swap" ? "c" + op.a :
    op.kind === "flag" ? "f:" + op.name : op.kind === "size" ? "f:n" : "c0";
  function doMove(op, quick) {
    const r = op.kind === "flag" && !learning() && T().given?.includes(op.name) ? { refuse: [op.name + " stays where it is", op.name + " is given to the function. It says which window this task is about."] } : M.apply(state, op, needed);
    if (r.refuse) {
      say("That move didn’t happen. Try another one.");
      warn(...r.refuse, placeOf(op), false);
      return;
    }
    if (op.kind === "set" && $("guess").checked && !quick && !learning()) return ask(op, r);
    commit(op, r, quick);
  }
  function commit(op, r, quick) {
    const mine = ++turn, before = state;
    moves.length = at;
    moves.push({ op, text: r.text, before, after: r.state, lost: r.lost ?? null, bad: r.lost != null || !!r.unknown });
    at++;
    state = r.state;
    checked = false;
    solved = isSolved();
    clearOutput();
    animate(op, before, state, r.lost);
    draw();
    if (quick) return;
    say(tell(op, r), r.lost != null || r.unknown ? "wrong" : "");
    if (r.lost != null) event.ghost = true;
    const later = (title, text) => setTimeout(() => { if (mine === turn) warn(title, text, op.kind === "swap" ? "c" + op.a : spot(op.to), true); }, still.matches ? 0 : 1150);
    if (r.lost != null) later("You just erased " + r.lost, learning() ? "Nothing else holds it. Undo brings it back here, but not in C++." : T().lost || "Where have you stored it?");
    else if (r.unknown) later((op.from.name || M.name(before, op.from.cell).text) + " has no value yet", "You copied whatever was left in that memory, so it could be any number. Give it a value first.");
    else if (r.fixed && !learning() && !toldFixed) { toldFixed = true; later("That window has a fixed number", "This line says " + r.fixed + ", so it only suits this one array. A loop needs a flag there."); }
    learned(op, r);
  }
  function tell(op, r) {
    if (op.kind === "compare") return r.says;
    if (op.kind === "return") return "The function has returned. Nothing after this line runs.";
    if (op.kind === "swap") return "Windows " + op.a + " and " + op.b + " traded values. Inside, swap uses its own temp.";
    if (op.kind === "size") return "n is " + state.n + " now, so the array has " + state.n + (state.n === 1 ? " value." : " values.");
    if (op.kind === "flag") return r.at < 0 || r.at >= state.cells.length ? op.name + " is " + r.at + ". It’s outside the lodge, so don’t use a[" + op.name + "] here." : op.name + " is on window " + r.at + " now.";
    if (r.lost != null) return r.lost + " is gone. Press Undo to try another way.";
    if (r.unknown) return "That wrote an unknown value. Press Undo to try another way.";
    const to = "cell" in op.to ? "Window " + op.to.cell : op.to.name, from = "cell" in op.from ? "window " + op.from.cell : op.from.name;
    return to + " holds " + r.value + " now, and " + from + " still has it too." + ("cell" in op.to && op.to.cell >= state.n ? " That window is spare until n moves." : "");
  }
  function learned(op, r) {
    if (!learning() || lessonDone) return;
    if (op) Object.assign(event, { op, result: r });
    if (!L().done(state, event)) return;
    lessonDone = true;
    say(L().win, "good");
    if (lesson === LESSONS.length - 1) { Progress.mark(TOPIC, "hands", LEARN); Progress.mark(TOPIC, "code", LEARN); drawTicks(); }
    draw();
  }
  function go(to) {
    if (to < 0 || to > moves.length || to === at) return;
    turn++;
    closeNotice();
    release();
    const back = to < at;
    at = to;
    state = at ? moves[at - 1].after : moves[0].before;
    checked = false;
    solved = isSolved();
    clearOutput();
    if (!lessonDone) say(back ? "Back one step. What will you do now?" : "That move is back: " + moves[at - 1].text);
    if (back) { event.undone = !!event.ghost; learned(); }
    draw();
  }

  // ---------- Guess first ----------
  function ask(op, r) {
    const to = "cell" in op.to ? M.name(state, op.to.cell).text : op.to.name;
    const was = "cell" in op.to ? state.cells[op.to.cell] : state.vars[op.to.name];
    const options = [...new Set([r.value, was ? was.v : "nothing", 0])].slice(0, 3);
    if (options.length < 2) return commit(op, r);
    options.sort((a, b) => String(a).localeCompare(String(b), "en", { numeric: true }));
    warn("Guess first", "After " + r.text + " what does " + to + " hold?", spot(op.to), false, options.map(v => ({
      text: v === M.JUNK ? "Anything" : String(v),
      run() {
        commit(op, r);
        if (r.lost == null && !r.unknown) say((v === r.value ? "Yes. " : "Not quite. = copies from right to left. ") + tell(op, r));
      }
    })));
  }

  // ---------- Pop-ups ----------
  let from = null;
  function warn(title, text, part, canUndo, options) {
    const box = $("notice"), rect = night.getBoundingClientRect(), el = parts[part]?.el || parts.c0.el, r = el.querySelector(".ring, .halo").getBoundingClientRect();
    $("noticeTitle").textContent = title;
    $("noticeText").textContent = text;
    $("noticeUndo").hidden = !canUndo;
    $("noticeOk").hidden = !!options;
    for (const b of $("noticeActs").querySelectorAll(".choice")) b.remove();
    for (const o of options || []) {
      const b = Object.assign(document.createElement("button"), { type: "button", className: "choice", textContent: o.text });
      b.addEventListener("click", () => { closeNotice(); o.run(); });
      $("noticeActs").append(b);
    }
    box.hidden = false;
    const w = box.offsetWidth, h = box.offsetHeight, x = r.left + r.width / 2 - rect.left, left = Math.max(12, Math.min(rect.width - w - 12, x - w / 2));
    box.style.left = left + "px";
    box.style.top = Math.max(8, r.top - rect.top - h - 14) + "px";
    box.style.setProperty("--tip", Math.max(28, Math.min(w - 28, x - left)) + "px");
    from = svg.contains(document.activeElement) && document.activeElement.matches(":focus-visible") ? document.activeElement.dataset.part : null;
    if (from || options) box.querySelector("button:not([hidden])").focus({ preventScroll: true });
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
  }
  function closeNotice() {
    $("notice").hidden = true;
    if (from) parts[from]?.el.focus({ preventScroll: true });
    from = null;
  }

  // ---------- Checking ----------
  function check() {
    if (!at) return say("Nothing has changed yet. Copy a value or move a flag first.");
    print();
    if (solved) {
      checked = true;
      Progress.mark(TOPIC, "hands", task);
      drawTicks();
      const fixed = moves.slice(0, at).some(m => /a\[\d+\]/.test(m.text.replace(/a\[0\]/g, "")));
      say((typeof T().win === "function" ? T().win(setup) : T().win) + (fixed ? " Some of your lines use a fixed window number. The code will need flags there." : ""), "good");
      return draw();
    }
    say("Not yet. " + (state.cells.slice(0, state.n).some(c => !c || c.v === M.JUNK) ? "One window holds an unknown value. Which copy put it there?" : T().nudge(state, values, setup) || "Look at the output. Which value is in the wrong window?"), "wrong");
  }
  let printing = 0;
  function clearOutput() {
    printing++;
    $("screen").textContent = mode === "code" ? "Your code will print here." : !learning() && T().prints ? "Your answer will print here." : "Your array will print here.";
  }
  async function print() {
    const mine = ++printing, box = $("screen");
    box.textContent = "";
    const out = T().prints ? T().prints(state) : M.values(state);
    for (const v of out) {
      box.append(Object.assign(document.createElement("span"), { textContent: v, className: "lit" }));
      await pause(240);
      if (mine !== printing) return;
    }
    if (!out.length) box.textContent = T().prints ? "There is nothing to print yet." : "The array is empty.";
  }
  async function replay() {
    const mine = ++turn, end = at, last = state;
    replaying = true;
    state = moves[0].before;
    at = 0;
    $("moves").open = true;
    say("These are your own moves, one line at a time.");
    draw();
    for (let i = 0; i < end; i++) {
      await pause(850);
      if (mine !== turn) { if (replaying) { replaying = false; } return; }
      state = moves[i].after;
      at = i + 1;
      animate(moves[i].op, moves[i].before, state, moves[i].lost);
      draw();
    }
    replaying = false;
    state = last;
    say("That’s your whole solution. Can you write it with a loop now?");
    draw();
  }
  // Any new action ends a replay and puts her last state back.
  function halt() {
    turn++;
    closeNotice();
    if (!replaying) return;
    replaying = false;
    at = moves.length;
    state = moves[at - 1].after;
    draw();
  }

  // ---------- Writing the code ----------
  function setMode(to) {
    if (to === mode) return;
    if (to === "hands") return start();
    halt();
    start();
    mode = "code";
    clearOutput();
    Blanks.draw($("blanks"), T().code, typed[task] ||= [], () => { if (codeRight) { codeRight = false; turn++; draw(); } });
    say("Fill in the blanks. The names are already there, so use the same ones.");
    draw();
    $("blanks").querySelector("input").focus({ preventScroll: true });
  }
  async function checkCode() {
    const wrong = Blanks.check($("blanks"), T().code, T().tips);
    if (wrong) return say(wrong, "wrong");
    Progress.mark(TOPIC, "code", task);
    codeRight = true;
    drawTicks();
    const mine = ++turn;
    state = begin();
    moves = [];
    at = 0;
    clearOutput();
    say("Every blank is right! Watch your code run.", "good");
    draw();
    for (const op of T().plan(values, setup)) {
      await pause(op.kind === "set" || op.kind === "swap" ? 780 : 420);
      if (turn !== mine) return;
      const r = M.apply(state, op, needed), before = state;
      state = r.state;
      moves.push({ op, text: r.text, before, after: state, bad: false });
      at++;
      animate(op, before, state, null);
      draw();
    }
    await pause(600);
    if (turn !== mine) return;
    say("Your code works. " + T().about, "good");
    print();
  }

  // ---------- Drawing ----------
  const make = (cls, parent, html = "", attrs = {}) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "g");
    el.setAttribute("class", cls);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    el.innerHTML = html;
    parent.append(el);
    return el;
  };
  const put = (el, x, y) => { el.style.transform = "translate(" + x + "px," + y + "px)"; };
  function build() {
    const cap = state.cells.length, boards = Object.keys(state.vars);
    place = Art.plan(cap, boards.length);
    svg.setAttribute("viewBox", "0 0 " + Art.W + " " + Art.H);
    svg.innerHTML = "<defs>" + Art.DEFS + "</defs>";
    parts = {};
    make("house", svg, Art.lodge(place), { "aria-hidden": "true" });
    const part = (key, cls, x, y, html) => {
      const el = make("part " + cls, svg, html, { tabindex: 0, role: "button", "data-part": key });
      put(el, x, y);
      parts[key] = { el, x, y };
      listen(el, key);
    };
    for (const i of [-1, cap]) part("c" + i, "fence", place.x(i), Art.Y.mid, Art.fence(i));
    for (let i = 0; i < cap; i++) part("c" + i, "window", place.x(i), Art.Y.mid, Art.pane(i));
    boards.forEach(name => part("v:" + name, "board", place.board, 196, Art.board(name)));
    for (const name of [...(sized() ? ["n"] : []), ...Object.keys(state.flags)]) part("f:" + name, "flag", 0, 0, Art.flag(name, COLORS[name] || "#FFF1CC"));
    layers.air = make("air", svg, "", { "aria-hidden": "true" });
  }
  function draw() {
    const cap = state.cells.length;
    state.cells.forEach((c, i) => {
      const { el } = parts["c" + i], used = i < state.n, frosted = !!state.seen && !state.seen.includes(i), text = el.querySelector(".hand");
      text.textContent = c && !frosted ? c.v : "";
      el.classList.toggle("is-frosted", frosted);
      el.classList.toggle("is-long", !!c && String(c.v).length > 2);
      el.classList.toggle("is-lit", used);
      el.classList.toggle("is-junk", !!c && c.v === M.JUNK);
      el.setAttribute("aria-label", "Window " + i + ", " + (frosted ? "frosted over" : c ? c.v === M.JUNK ? "unknown value" : "value " + c.v : "never written") + (used ? "" : ", spare"));
    });
    for (const i of [-1, cap]) parts["c" + i].el.setAttribute("aria-label", "Outside the lodge, index " + i);
    for (const name in state.vars) {
      const x = state.vars[name], { el } = parts["v:" + name];
      el.querySelector(".is-value").textContent = x ? x.v : "";
      el.classList.toggle("is-empty", !x);
      el.setAttribute("aria-label", name + ", " + (x ? "value " + x.v : "no value yet"));
    }
    // Flags on the same window stand side by side, or in a second row when there are more than two.
    const all = Object.entries(state.flags).concat(sized() ? [["n", state.n]] : []);
    for (const [name, to] of all) {
      const here = all.filter(f => f[1] === to).map(f => f[0]), k = here.indexOf(name), row = Math.floor(k / 2), beside = here[row * 2 + (k % 2 ? 0 : 1)];
      const f = parts["f:" + name];
      f.x = place.x(to) + (beside ? (Art.flagWidth(beside) + 5) / 2 * (k % 2 ? 1 : -1) : 0);
      f.y = Art.Y.flag + 4 + row * 41;
      if (!f.held) put(f.el, f.x, f.y);
      f.el.setAttribute("aria-label", "Flag " + name + ", on " + (M.inside(state, to) ? "window " + to : "index " + to + ", outside the lodge") + ". Use the left and right arrow keys to move it.");
    }
    drawCards();
  }
  function drawCards() {
    const code = mode === "code", learn = learning(), i = names.indexOf(task), after = names[i + 1];
    document.querySelector(".modes").hidden = learn;
    $("lessonAt").hidden = !learn;
    $("lessonAt").textContent = lesson + 1 + " of " + LESSONS.length;
    const got = Progress.get(TOPIC), hands = got.hands.includes(task), wrote = got.code.includes(task);
    for (const [id, text, done, on] of [["modeHands", "1. Lodge", hands, !code], ["modeCode", "2. Code", wrote, code]]) {
      $(id).textContent = text + (done ? " ✓" : "");
      $(id).classList.toggle("is-done", done);
      $(id).setAttribute("aria-pressed", on);
    }
    $("modeCode").disabled = !hands && !wrote && !code;
    $("undo").hidden = $("redo").hidden = $("again").hidden = code;
    $("undo").disabled = !at || replaying;
    $("redo").disabled = at === moves.length || replaying;
    $("again").disabled = !moves.length;
    $("undo").classList.toggle("is-wanted", !!at && moves[at - 1].bad && !replaying);
    $("check").hidden = learn || (!code && checked) || (code && codeRight);
    $("check").textContent = code ? "Check my code" : "Check my lodge";
    $("compare").hidden = code || checked || (learn && lesson < 4);
    $("swap").hidden = learn || code || checked || !T().swaps;
    $("swap").disabled = !swapOpen();
    $("swap").textContent = swapOpen() ? "Swap two values" : "Swap opens after Reverse";
    $("return").hidden = learn || code || checked || !T().returns;
    $("return").disabled = state.returned;
    $("write").hidden = code || !checked;
    $("steps").hidden = code || !checked;
    $("steps").disabled = replaying;
    $("back").hidden = !learn || !lesson;
    $("next").hidden = learn ? false : !(code && codeRight);
    $("next").textContent = learn ? lesson < LESSONS.length - 1 ? lessonDone ? "Next" : "Skip" : "Start with " + TASKS[after].tab : after ? "Next: " + TASKS[after].tab : "Try a random array";
    $("next").className = !learn || lessonDone ? "go" : "";
    $("blanks").hidden = !code;
    $("extras").hidden = code;
    document.querySelector(".switch").hidden = learn;
    $("movesCount").textContent = at ? "(" + at + ")" : "";
    $("code").replaceChildren(...(at ? moves.slice(0, at).map((m, k) => {
      const li = document.createElement("li");
      li.textContent = m.text;
      li.className = (m.bad ? "is-bad" : "") + (k === at - 1 ? " is-new" : "");
      return li;
    }) : [Object.assign(document.createElement("li"), { textContent: "Your first move will show up here.", className: "is-given" })]));
    $("code").scrollTop = 1e6;
    const c = state.counts;
    $("counts").innerHTML = [["Reads", c.read], ["Writes", c.write], ["Comparisons", c.compare]].concat(sized() ? [["Size", state.n], ["Capacity", state.cells.length]] : []).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    const open = !learn && (hands || wrote);
    $("locked").hidden = learn || open || code;
    $("whole").hidden = !open || (code && !codeRight);
    for (const id of ["random", "edit"]) $(id).hidden = learn;
  }
  function drawTicks() {
    const got = Progress.get(TOPIC);
    for (const tab of $("tabs").children) {
      const name = tab.dataset.task, hands = got.hands.includes(name), code = got.code.includes(name), both = hands && code;
      const text = name === LEARN ? both ? "done" : "" : both ? "lodge and code done" : hands ? "lodge done" : code ? "code done" : "";
      tab.classList.toggle("is-done", both);
      tab.classList.toggle("is-half", hands !== code);
      tab.innerHTML = (name === LEARN ? "Learn the lodge" : TASKS[name].tab) + (text ? `<span class="tick" role="img" aria-label="${text}">${both && name !== LEARN ? "✓✓" : "✓"}</span>` : "");
    }
  }
  function say(text, tone = "") {
    $("say").textContent = text;
    $("say").className = tone && "is-" + tone;
  }

  // ---------- A copy travels, and a lost value leaves as a ghost ----------
  function animate(op, before, after, lost) {
    const at = (s, p) => "cell" in p ? s.cells[p.cell] : s.vars[p.name];
    if (op.kind === "set") travel(op.from, op.to, at(after, op.to), at(before, op.to), op.dropped, lost);
    if (op.kind === "swap") for (const [x, y] of [[op.a, op.b], [op.b, op.a]]) travel({ cell: x }, { cell: y }, after.cells[y], null, false, null);
  }
  function travel(from, to, value, was, dropped, lost) {
    const a = parts[spot(from)], b = parts[spot(to)], text = b.el.querySelector(".hand, .is-value");
    const quick = still.matches || dropped;
    if (!quick) {
      const fly = make("flyer", layers.air, `<text class="hand" y="14">${value.v}</text>`);
      const lift = (a.x < b.x ? 26 : 52) + Math.min(44, Math.abs(a.x - b.x) * .1), mid = `translate(${(a.x + b.x) / 2}px,${Math.min(a.y, b.y) - lift}px) scale(1.15)`;
      text.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 430 });
      if (was) { const old = make("flyer is-old", layers.air, `<text class="hand" y="14">${was.v}</text>`); put(old, b.x, b.y); setTimeout(() => old.remove(), 400); }
      fly.animate([{ transform: `translate(${a.x}px,${a.y}px)` }, { transform: mid }, { transform: `translate(${b.x}px,${b.y}px)` }], { duration: 440, easing: "ease-in-out", fill: "forwards" }).finished.then(() => fly.remove(), () => fly.remove());
    }
    if (lost != null) setTimeout(() => {
      const g = make("ghost", layers.air, `<g class="float">${Art.ghost(lost)}</g>`);
      put(g, b.x, b.y - 58);
      setTimeout(() => g.remove(), 2300);
    }, quick ? 0 : 380);
  }

  // ---------- Dragging, clicking and the keyboard ----------
  const cellOf = key => key[0] === "c" ? { cell: +key.slice(1) } : { name: key.slice(2) };
  const valueIn = key => key[0] === "c" ? state.cells[+key.slice(1)] : state.vars[key.slice(2)];
  function release() {
    if (picked) parts[picked]?.el.classList.remove("is-picked");
    picked = null;
    svg.classList.remove("is-picking", "is-flag");
  }
  function pick(key) {
    release();
    picked = key;
    parts[key].el.classList.add("is-picked");
    svg.classList.add("is-picking");
    svg.classList.toggle("is-flag", key[0] === "f");
  }
  // Compare and swap both need two places, chosen one after the other.
  function choose(kind) {
    choosing = kind ? { kind, keys: [] } : null;
    for (const id of ["compare", "swap"]) $(id).setAttribute("aria-pressed", kind === id);
    svg.classList.toggle("is-comparing", !!kind);
    for (const p of Object.values(parts)) p.el.classList.remove("is-chosen");
  }
  const locked = () => {
    if (mode !== "code") return false;
    say("You’re writing the code now. Press 1. Lodge to move things by hand.");
    return true;
  };
  function land(key, to, dropped) {
    if (key[0] !== "f") return to[0] === "f" ? undefined : doMove({ kind: "set", from: cellOf(key), to: cellOf(to), dropped });
    const name = key.slice(2), index = to[0] === "c" ? +to.slice(1) : to[0] === "f" ? to === "f:n" ? state.n : state.flags[to.slice(2)] : null;
    if (index === null) return say("A flag stands under a window. It holds an index, not a value.");
    doMove(name === "n" ? { kind: "size", to: index } : { kind: "flag", name, to: index });
  }
  function tap(key) {
    if (locked()) return;
    halt();
    if (choosing) {
      const { kind, keys } = choosing;
      if (key[0] === "f") return say("Choose a window or a board. A flag only holds an index.");
      if (kind === "swap" && key[0] !== "c") return say("Choose two windows to swap.");
      if (keys.includes(key)) return choose(kind);
      keys.push(key);
      parts[key].el.classList.add("is-chosen");
      if (keys.length < 2) return say("Now choose the second value.");
      const [l, r] = keys;
      choose(null);
      if (kind === "swap") return doMove({ kind: "swap", a: +l.slice(1), b: +r.slice(1) });
      return doMove({ kind: "compare", left: cellOf(l), right: cellOf(r) });
    }
    if (picked === key) { release(); return say("You put it back."); }
    if (picked && !(picked[0] !== "f" && key[0] === "f")) { const p = picked; release(); return land(p, key); }
    if (key[0] === "c" && !M.inside(state, +key.slice(1))) return warn("There is no window here", "Index " + key.slice(1) + " is outside the array. A flag may stand here, but reading or writing a[" + key.slice(1) + "] is a bug.", key, false);
    if (key[0] === "c" && state.seen && !state.seen.includes(+key.slice(1))) return warn("That window is frosted over", "A program can only look at one window at a time. Move i there first.", key, false);
    pick(key);
    say(key[0] === "f" ? "You’re holding flag " + key.slice(2) + ". Choose a window, or use the arrow keys." :
      "You’re copying " + (valueIn(key) ? valueIn(key).v === M.JUNK ? "an unknown value" : valueIn(key).v : "a place with no value yet") + ". Choose where to write it.");
  }
  const spotAt = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  function under(x, y, flag) {
    for (let i = -1; i <= state.cells.length; i++) if (Math.abs(place.x(i) - x) <= Art.STEP / 2 && (flag || (y > 90 && y < 262))) return "c" + i;
    if (flag) return null;
    return Object.keys(state.vars).map(n => "v:" + n).find(k => Math.abs(parts[k].x - x) < 70 && Math.abs(parts[k].y - y) < 90) || null;
  }
  function listen(el, key) {
    el.addEventListener("pointerdown", e => {
      if (e.button) return;
      const [sx, sy] = spotAt(e), flag = key[0] === "f", p = parts[key];
      let drag = null, over = null;
      const mark = to => { if (over !== to) { parts[over]?.el.classList.remove("is-near"); parts[to]?.el.classList.add("is-near"); over = to; } };
      const move = m => {
        const [x, y] = spotAt(m);
        if (!drag) {
          if (Math.hypot(x - sx, y - sy) < 7 || choosing || mode === "code" || (!flag && (!valueIn(key) || (state.seen && key[0] === "c" && !state.seen.includes(+key.slice(1)))))) return;
          halt();
          pick(key);
          if (flag) { drag = el; p.held = true; el.classList.add("is-held"); }
          else drag = make("flyer is-held", layers.air, `<text class="hand" y="14">${valueIn(key).v}</text>`);
        }
        put(drag, flag ? p.x + x - sx : x, flag ? p.y + (y - sy) * .4 : y);
        const to = under(x, y, flag);
        mark(to === key ? null : to);
      };
      const stop = m => {
        for (const [t, f] of [["pointermove", move], ["pointerup", stop], ["pointercancel", stop]]) removeEventListener(t, f);
        const to = over;
        mark(null);
        if (!drag) { if (m.type === "pointerup") tap(key); return; }
        if (flag) { p.held = false; el.classList.remove("is-held"); } else drag.remove();
        release();
        draw();
        if (to && m.type === "pointerup") land(key, to, true);
        else say("You put it back. Let go when a window lights up.");
      };
      for (const [t, f] of [["pointermove", move], ["pointerup", stop], ["pointercancel", stop]]) addEventListener(t, f);
    });
    el.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); return tap(key); }
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!by) return;
      e.preventDefault();
      const mover = picked?.[0] === "f" ? picked : key[0] === "f" ? key : null;
      if (mover) {
        if (locked()) return;
        halt();
        release();
        const name = mover.slice(2), now = name === "n" ? state.n : state.flags[name];
        doMove(name === "n" ? { kind: "size", to: now + by } : { kind: "flag", name, to: now + by });
        return;
      }
      const all = [...svg.querySelectorAll(".window, .board")];
      all[all.indexOf(el) + by]?.focus();
    });
  }

  // ---------- Making her own array ----------
  const roll = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  function random() {
    let next;
    do next = T().roll ? T().roll(roll) : Array.from({ length: roll(4, 7) }, () => roll(0, 9) ? roll(1, 99) : 0);
    while (T().dull?.(next));
    // Now and then the lodge is already full.
    own[task] = { values: next, k: roll(0, next.length - 1), x: roll(1, 99), full: !!T().returns && !roll(0, 3) };
    $("random").classList.remove("is-rolling");
    $("random").getBoundingClientRect();
    $("random").classList.add("is-rolling");
    start();
    if (!$("panel").hidden) fillPanel();
  }
  const number = text => /^\s*-?\d+\s*$/.test(text) && +text >= -99 && +text <= 999 ? +text : null;
  function fillPanel() {
    $("count").textContent = values.length;
    $("fewer").disabled = values.length <= T().min;
    $("more").disabled = values.length >= (T().max || 8);
    $("vals").replaceChildren(...values.map((x, i) => {
      const box = Object.assign(document.createElement("input"), { value: x, inputMode: "numeric", maxLength: 3, autocomplete: "off" });
      box.setAttribute("aria-label", "Value of window " + i);
      return box;
    }));
    $("oops").textContent = "";
    $("placeRow").hidden = !T().given;
    $("place").replaceChildren(...values.map((x, i) => new Option("Window " + i, i)));
    $("place").value = setup.k;
    $("newRow").hidden = $("fullRow").hidden = !T().returns;
    $("newVal").value = setup.x;
    $("full").checked = setup.full;
  }
  function readPanel() {
    const boxes = [...$("vals").children, ...(T().returns ? [$("newVal")] : [])], got = boxes.map(b => number(b.value));
    boxes.forEach((b, i) => b.setAttribute("aria-invalid", got[i] === null));
    const x = T().returns ? got.pop() : setup.x, wrong = got.includes(null) || x === null ? "Use whole numbers from -99 to 999." : T().wrong?.(got) || "";
    $("oops").textContent = wrong;
    if (wrong) return false;
    const next = { values: got, x, k: T().given ? +$("place").value : setup.k, full: T().returns ? $("full").checked : false };
    if (JSON.stringify([next.values, next.x, next.k, next.full]) !== JSON.stringify([values, setup.x, setup.k, setup.full])) { own[task] = next; start(); }
    return true;
  }
  function resize(by) {
    if (!readPanel()) return;
    own[task] = { ...setup, values: by < 0 ? values.slice(0, -1) : [...values, T().grow ? T().grow(values) : roll(1, 99)] };
    start();
    fillPanel();
  }
  function openPanel(show) {
    $("panel").hidden = !show;
    $("edit").setAttribute("aria-expanded", show);
    if (show) fillPanel();
  }

  // ---------- Buttons ----------
  const on = (id, run) => $(id).addEventListener("click", run);
  on("undo", () => { halt(); go(at - 1); });
  on("redo", () => { halt(); go(at + 1); });
  on("again", () => start());
  on("noticeOk", closeNotice);
  on("noticeUndo", () => { halt(); go(at - 1); });
  on("check", () => { if (mode === "code") checkCode(); else { halt(); release(); choose(null); check(); } });
  for (const id of ["compare", "swap"]) on(id, () => {
    halt();
    release();
    choose(choosing?.kind === id ? null : id);
    say(choosing ? "Choose the first value." : "You put it back.");
  });
  on("return", () => { halt(); release(); choose(null); doMove({ kind: "return" }); });
  on("write", () => setMode("code"));
  on("modeCode", () => setMode("code"));
  on("modeHands", () => setMode("hands"));
  on("steps", () => { halt(); replay(); });
  on("back", () => open(LEARN, lesson - 1));
  on("next", () => {
    const after = names[names.indexOf(task) + 1];
    if (learning() && lesson < LESSONS.length - 1) open(LEARN, lesson + 1);
    else if (after) open(after);
    else random();
    night.scrollIntoView({ block: "nearest", behavior: still.matches ? "auto" : "smooth" });
  });
  on("random", random);
  on("edit", () => openPanel($("panel").hidden));
  on("fewer", () => resize(-1));
  on("more", () => resize(1));
  $("panel").addEventListener("change", () => { if (readPanel()) fillPanel(); });
  $("panel").addEventListener("submit", e => { e.preventDefault(); if (readPanel()) { openPanel(false); $("edit").focus(); } });
  $("blanks").addEventListener("submit", e => { e.preventDefault(); checkCode(); });
  $("blanks").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); checkCode(); } });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (!$("notice").hidden) closeNotice();
      else if (choosing) { choose(null); say("You put it back."); }
      else if (picked) { release(); say("You put it back."); }
      else if (!$("panel").hidden) { openPanel(false); $("edit").focus(); }
    }
    if ((e.ctrlKey || e.metaKey) && mode === "hands" && !e.target.closest("input")) {
      const key = e.key.toLowerCase(), redo = key === "y" || (key === "z" && e.shiftKey);
      if (!redo && key !== "z") return;
      e.preventDefault();
      halt();
      go(at + (redo ? 1 : -1));
    }
  });
  window.addEventListener("hashchange", () => { const name = location.hash.slice(1); if (names.includes(name) && name !== task) open(name); });

  night.querySelector(".flakes").innerHTML = Array.from({ length: 20 }, (_, i) =>
    `<i style="--x:${(i * 37 + 11) % 100}%;--d:${2 + i % 3}px;--t:${11 + i * 7 % 9}s;--w:-${i * 5 % 17}s;--drift-x:${i % 2 ? 46 : -34}px"></i>`).join("");
  $("tabs").append(...names.map(name => {
    const tab = Object.assign(document.createElement("button"), { type: "button" });
    tab.dataset.task = name;
    tab.addEventListener("click", () => open(name));
    return tab;
  }));
  drawTicks();
  const wanted = location.hash.slice(1), last = Progress.last();
  open(names.includes(wanted) ? wanted : last?.topic === TOPIC && names.includes(last.task) ? last.task : LEARN);
})();
