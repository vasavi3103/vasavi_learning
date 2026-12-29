// The parts every structure page shares: tabs, undo and redo, my moves, pop-ups, guess first, checking, replay and the code with blanks.
// A page gives its rules and drawing; see snowman.js for an example. (arrays.html is older and has its own copy in lodge.js.)
//   topic, learnLabel, handsLabel, checkLabel, printHint: names for this page.
//   lessons: { title, ask, win, begin(), done(state, event) }.   event: { op, refused, ghost, undone }.
//   tasks:   see snowman-tasks.js.
//   apply(state, op, task): { state, text, lost, why, junk, oops } or { refuse: [title, text] }.
//            oops: [title, text] is a move that worked but was a mistake. It opens a pop-up with Undo.
//   build(state), draw(state, frozen), animate(op, before, after, result), release(), spot(op, state): the part a pop-up points at.
//   describe(op, result, before, after): one sentence after a good move.   guess(op, before, after): { text, options, right } or null.
//   counts(state): [[name, number], ...].
window.Workshop = page => {
  const $ = id => document.getElementById(id), LEARN = "learn";
  const { topic, lessons, tasks } = page, night = $("night"), svg = $("stage"), still = matchMedia("(prefers-reduced-motion: reduce)");
  const names = [LEARN, ...Object.keys(tasks)], typed = {}, own = {};
  let task = LEARN, lesson = 0, setup, state, moves = [], at = 0;   // moves[0..at) have happened; the rest can be redone.
  let mode = "hands", checked = false, solved = false, codeRight = false, replaying = false, lessonDone = false, event = {}, turn = 0, printing = 0, from = null;
  const T = () => tasks[task], L = () => lessons[lesson], learning = () => task === LEARN;
  const pause = ms => new Promise(done => setTimeout(done, still.matches ? ms / 3 : ms));
  const isSolved = () => !learning() && at > 0 && T().solved(state, setup);

  // ---------- Starting ----------
  const begin = () => learning() ? L().begin() : T().begin(setup);
  function start() {
    turn++;
    closeNotice();
    page.release();
    if (!learning()) setup = own[task] ||= { ...T().start };
    state = begin();
    moves = [];
    at = 0;
    mode = "hands";
    checked = solved = codeRight = replaying = lessonDone = false;
    event = {};
    page.build(state, learning() ? null : T());
    $("title").textContent = learning() ? L().title : T().title;
    $("lead").textContent = learning() ? page.learnLead : T().lead || page.lead;
    say(learning() ? L().ask : T().first);
    clearOutput();
    $("tools").replaceChildren(...((learning() ? L() : T()).buttons || []).map(b => {
      const el = Object.assign(document.createElement("button"), { type: "button", className: "mono", textContent: b.text });
      el.addEventListener("click", () => { halt(); page.release(); act(b.op(state)); });
      return el;
    }));
    if (!learning()) {
      $("whole").open = false;
      $("wholeText").textContent = T().about;
      $("fn").innerHTML = Blanks.whole(T().code);
    }
    draw();
  }
  function open(name, step = 0) {
    task = name;
    lesson = step;
    openPanel(false);
    start();
    for (const tab of $("tabs").children) tab.setAttribute("aria-pressed", tab.dataset.task === name);
    Progress.visit(topic, name, name === LEARN ? page.learnLabel : T().tab);
    try { history.replaceState(null, "", "#" + name); } catch (e) { /* Not needed to work. */ }
  }

  // ---------- Doing a move ----------
  function act(op) {
    const r = page.apply(state, op, learning() ? L() : T());
    if (r.refuse) {
      say("That move didn’t happen. Try another one.");
      warn(...r.refuse, page.spot(op, state), false);
      page.refused?.(op);
      event.refused = r;
      learned(op);
      return;
    }
    const q = $("guess").checked && !learning() ? page.guess?.(op, state, r.state) : null;
    if (!q) return commit(op, r);
    warn("Guess first", "After " + r.text + " " + q.text, page.spot(op, state), false, q.options.map(o => ({ text: o, run() { commit(op, r, o === q.right ? "Yes. " : "Not quite. It’s " + q.right + ". "); } })));
  }
  function commit(op, r, opening = "") {
    const mine = ++turn, before = state;
    moves.length = at;
    moves.push({ op, text: r.text, before, after: r.state, r, bad: r.lost != null || !!r.oops });
    at++;
    state = r.state;
    checked = false;
    solved = isSolved();
    clearOutput();
    draw();
    page.animate(op, before, state, r);
    say(r.lost != null ? r.lost + " is gone. Press Undo to try another way." : opening + page.describe(op, r, before, state), r.lost != null ? "wrong" : "");
    if (r.lost != null) {
      event.ghost = true;
      setTimeout(() => { if (mine === turn) warn("You just lost " + r.lost, r.why, page.spot(op, before), true); }, still.matches ? 0 : 1150);
    }
    if (r.oops) {
      event.ghost = true;
      setTimeout(() => { if (mine === turn) warn(...r.oops, page.spot(op, before), true); }, still.matches ? 0 : 750);
    }
    learned(op, r);
  }
  function learned(op, r) {
    if (!learning() || lessonDone) return;
    if (op) Object.assign(event, { op, result: r });
    if (!L().done(state, event)) return;
    lessonDone = true;
    say(L().win, "good");
    if (lesson === lessons.length - 1) { Progress.mark(topic, "hands", LEARN); Progress.mark(topic, "code", LEARN); drawTicks(); }
    draw();
  }
  function go(to) {
    if (to < 0 || to > moves.length || to === at) return;
    turn++;
    closeNotice();
    page.release();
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

  // ---------- Pop-ups ----------
  function warn(title, text, anchor, canUndo, options) {
    const box = $("notice"), rect = night.getBoundingClientRect(), r = (anchor || svg).getBoundingClientRect();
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
    // Above the part, or beside it when there is no room above.
    const w = box.offsetWidth, h = box.offsetHeight, x = r.left + r.width / 2 - rect.left, above = r.top - rect.top - h - 14, side = above < 8;
    const left = side ? r.right - rect.left + 16 + w < rect.width - 12 ? r.right - rect.left + 16 : r.left - rect.left - w - 16 : x - w / 2, kept = Math.max(12, Math.min(rect.width - w - 12, left));
    box.classList.toggle("is-side", side);
    box.style.left = kept + "px";
    box.style.top = (side ? Math.max(8, Math.min(rect.height - h - 50, r.top - rect.top + r.height / 2 - h / 2)) : above) + "px";
    box.style.setProperty("--tip", Math.max(28, Math.min(w - 28, x - kept)) + "px");
    from = svg.contains(document.activeElement) && document.activeElement.matches(":focus-visible") ? document.activeElement.dataset.part : null;
    if (from || options) box.querySelector("button:not([hidden])").focus({ preventScroll: true });
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
  }
  function closeNotice() {
    $("notice").hidden = true;
    if (from) svg.querySelector(`[data-part="${from}"]`)?.focus({ preventScroll: true });
    from = null;
  }

  // ---------- Checking ----------
  function check() {
    if (!at) return say("Nothing has changed yet. Make a move first.");
    print();
    if (!solved) return say("Not yet. " + T().nudge(state, setup), "wrong");
    checked = true;
    Progress.mark(topic, "hands", task);
    drawTicks();
    say(T().win, "good");
    draw();
  }
  function clearOutput() {
    printing++;
    $("screen").textContent = mode === "code" ? "Your code will print here." : page.printHint;
  }
  async function print() {
    const mine = ++printing, box = $("screen"), out = T().out(state);
    box.textContent = out.length ? "" : "There is nothing to print yet.";
    for (const v of out) {
      box.append(Object.assign(document.createElement("span"), { textContent: v, className: "lit" }));
      await pause(240);
      if (mine !== printing) return;
    }
  }
  async function replay() {
    const mine = ++turn, end = at;
    replaying = true;
    state = moves[0].before;
    at = 0;
    $("moves").open = true;
    say("These are your own moves, one line at a time.");
    draw();
    for (let i = 0; i < end; i++) {
      await pause(850);
      if (mine !== turn) return;
      state = moves[i].after;
      at = i + 1;
      draw();
      page.animate(moves[i].op, moves[i].before, state, moves[i].r);
    }
    replaying = false;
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
    Progress.mark(topic, "code", task);
    codeRight = true;
    drawTicks();
    const mine = ++turn;
    state = begin();
    moves = [];
    at = 0;
    clearOutput();
    say("Every blank is right! Watch your code run.", "good");
    draw();
    for (const op of T().plan(setup)) {
      await pause(op.kind === "flag" ? 420 : 760);
      if (turn !== mine) return;
      const before = state, r = page.apply(state, op, T());
      state = r.state;
      moves.push({ op, text: r.text, before, after: state, r, bad: false });
      at++;
      draw();
      page.animate(op, before, state, r);
    }
    await pause(600);
    if (turn !== mine) return;
    say("Your code works. " + T().about, "good");
    print();
  }

  // ---------- Cards and tabs ----------
  function draw() {
    page.draw(state, mode === "code");
    const code = mode === "code", learn = learning(), after = names[names.indexOf(task) + 1];
    document.querySelector(".modes").hidden = learn;
    $("lessonAt").hidden = !learn;
    $("lessonAt").textContent = lesson + 1 + " of " + lessons.length;
    const got = Progress.get(topic), hands = got.hands.includes(task), wrote = got.code.includes(task);
    for (const [id, text, done, on] of [["modeHands", page.handsLabel, hands, !code], ["modeCode", "2. Code", wrote, code]]) {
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
    $("check").textContent = code ? "Check my code" : page.checkLabel;
    $("tools").hidden = code || checked;
    $("write").hidden = $("steps").hidden = code || !checked;
    $("steps").disabled = replaying;
    $("back").hidden = !learn || !lesson;
    $("next").hidden = !learn && !(code && codeRight);
    $("next").textContent = learn ? lesson < lessons.length - 1 ? lessonDone ? "Next" : "Skip" : "Start with " + tasks[after].tab : after ? "Next: " + tasks[after].tab : "Try a random one";
    $("next").className = !learn || lessonDone ? "go" : "";
    $("blanks").hidden = !code;
    $("extras").hidden = code;
    document.querySelector(".switch").hidden = learn;
    $("movesCount").textContent = at ? "(" + at + ")" : "";
    $("code").replaceChildren(...(at ? moves.slice(0, at).map((m, k) => Object.assign(document.createElement("li"), { textContent: m.text, className: (m.bad ? "is-bad" : "") + (k === at - 1 ? " is-new" : "") })) :
      [Object.assign(document.createElement("li"), { textContent: "Your first move will show up here.", className: "is-given" })]));
    $("code").scrollTop = 1e6;
    $("counts").innerHTML = page.counts(state).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    const unlocked = !learn && (hands || wrote);
    $("locked").hidden = learn || unlocked || code;
    $("whole").hidden = !unlocked || (code && !codeRight);
    $("random").hidden = $("edit").hidden = learn;
  }
  function drawTicks() {
    const got = Progress.get(topic);
    for (const tab of $("tabs").children) {
      const name = tab.dataset.task, hands = got.hands.includes(name), code = got.code.includes(name), both = hands && code;
      const text = name === LEARN ? both ? "done" : "" : both ? "both parts done" : hands ? "moved by hand" : code ? "code done" : "";
      tab.classList.toggle("is-done", both);
      tab.classList.toggle("is-half", hands !== code);
      tab.innerHTML = (name === LEARN ? page.learnLabel : tasks[name].tab) + (text ? `<span class="tick" role="img" aria-label="${text}">${both && name !== LEARN ? "✓✓" : "✓"}</span>` : "");
    }
  }
  function say(text, tone = "") {
    $("say").textContent = text;
    $("say").className = tone && "is-" + tone;
  }

  // ---------- Her own input ----------
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  function random() {
    let text;
    do text = T().roll(rand); while (text === setup.text);
    own[task] = { text };
    $("random").classList.remove("is-rolling");
    $("random").getBoundingClientRect();
    $("random").classList.add("is-rolling");
    start();
    if (!$("panel").hidden) fillPanel();
  }
  function fillPanel() {
    $("ownLabel").textContent = T().own;
    $("ownText").value = setup.text;
    $("ownText").removeAttribute("aria-invalid");
    $("oops").textContent = "";
  }
  function openPanel(show) {
    $("panel").hidden = !show;
    $("edit").setAttribute("aria-expanded", show);
    if (show) { fillPanel(); $("ownText").focus(); }
  }

  // ---------- Buttons ----------
  const on = (id, run) => $(id).addEventListener("click", run);
  on("undo", () => { halt(); go(at - 1); });
  on("redo", () => { halt(); go(at + 1); });
  on("again", () => start());
  on("noticeOk", closeNotice);
  on("noticeUndo", () => { halt(); go(at - 1); });
  on("check", () => { if (mode === "code") checkCode(); else { halt(); page.release(); check(); } });
  on("write", () => setMode("code"));
  on("modeCode", () => setMode("code"));
  on("modeHands", () => setMode("hands"));
  on("steps", () => { halt(); replay(); });
  on("back", () => open(LEARN, lesson - 1));
  on("next", () => {
    const after = names[names.indexOf(task) + 1];
    if (learning() && lesson < lessons.length - 1) open(LEARN, lesson + 1); else if (after) open(after); else random();
    night.scrollIntoView({ block: "nearest", behavior: still.matches ? "auto" : "smooth" });
  });
  on("random", random);
  on("edit", () => openPanel($("panel").hidden));
  $("panel").addEventListener("submit", e => {
    e.preventDefault();
    const got = T().read($("ownText").value);
    $("oops").textContent = got.error || "";
    $("ownText").setAttribute("aria-invalid", !!got.error);
    if (got.error) return;
    own[task] = got.setup;
    start();
    openPanel(false);
    $("edit").focus();
  });
  $("blanks").addEventListener("submit", e => { e.preventDefault(); checkCode(); });
  $("blanks").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); checkCode(); } });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (!$("notice").hidden) closeNotice();
      else if (page.release()) say("You put it back.");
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
  const shop = {
    act, say, warn, halt, quick: still,
    get state() { return state; },
    // True, with a reminder, while she writes the code and the scene can't be used.
    locked() { if (mode === "code") say("You’re writing the code now. Press " + page.handsLabel + " to move things by hand."); return mode === "code"; },
    run() {
      drawTicks();
      const wanted = location.hash.slice(1), last = Progress.last();
      open(names.includes(wanted) ? wanted : last?.topic === topic && names.includes(last.task) ? last.task : LEARN);
    }
  };
  return shop;
};
