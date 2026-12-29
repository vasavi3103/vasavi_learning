// The short tutorial for the lantern page. It opens by itself once, then from the "How it works" button.
// Each picture has two states, a and b, and switches between them.
(() => {
  const $ = id => document.getElementById(id);
  const { LAMP, HEAD, PLUG, SIGN, TAGS } = window.lanternArt, SEEN = "lantern-tour-v1", K = .86;
  const dialog = $("tour"), pic = $("tourPic"), still = matchMedia("(prefers-reduced-motion: reduce)");

  const lamp = (x, y, value, a, b = a) => `<g transform="translate(${x} ${y}) scale(${K})"><g data-base="lantern" data-a="${a}" data-b="${b}">${LAMP.replace("></text>", ">" + value + "</text>")}</g></g>`;
  const head = (x, y) => `<g transform="translate(${x} ${y}) scale(${K})">${HEAD}</g>`;
  let plugs = "";   // Plugs are drawn last, so the light of a lantern never covers them.
  // A wire from the bottom of one lantern to the side of the next, or hanging loose.
  function wire(x, y, to, live = true, when = "") {
    const sy = y + 41, end = to ? { x: to[0] - 35, y: to[1], turn: 0 } : { x: x - 20, y: y + 84, turn: 140 };
    const px = end.x - (to ? 21 : -16), py = end.y - (to ? 0 : 14), d = to ? `M${x} ${sy}Q${(x + px) / 2} ${Math.max(sy, py) + 34} ${px} ${py}` : `M${x} ${sy}L${px} ${py}`;
    plugs += `<g class="${when}"><g class="plug" transform="translate(${end.x} ${end.y}) rotate(${end.turn}) scale(${K})">${PLUG}</g></g>`;
    return `<g class="${when}"><path class="wire edge" d="${d}"/><path class="wire core${live ? " is-live" : ""}" d="${d}"/>${live && to ? `<path class="wire flow is-live" d="${d}"/>` : ""}</g>`;
  }
  const words = (text, when = "") => `<text class="words ${when}" x="240" y="226">${text.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</text>`;
  const A = [160, 100], B = [285, 92], C = [410, 100], H = [48, 104];

  const STEPS = [
    { title: "See what your code does",
      text: "In code, a pointer is just a name. Here it’s a wire you can pick up and move. Build the list with your hands first, then write the C++ for it.",
      art: () => wire(48, 96, A) + wire(...A, B) + wire(...B, C) + wire(...C) + head(...H) + lamp(...A, 20, "is-lit") + lamp(...B, 30, "is-lit") + lamp(...C, 40, "is-lit") },
    { title: "A lantern is a node",
      text: "The number is its value. The wire below it is next, and it leads to the next node. A loose plug means nullptr.",
      art: () => wire(150, 96, null, true, "only-a") + wire(150, 96, [330, 96], true, "only-b") + lamp(150, 96, 20, "is-lit") + lamp(330, 96, 30, "", "is-lit") + words("next = nullptr", "only-a") + words("next leads to 30", "only-b") },
    { title: "Light starts at head",
      text: "Every lantern that head can reach is lit. If you move a wire too early, the lanterns after it go dark. Your program can’t find them any more.",
      art: () => wire(48, 96, A) + wire(...A, B, true, "only-a") + wire(...A, null, true, "only-b") + wire(...B, C, true, "only-a") + wire(...B, C, false, "only-b") + head(...H) + lamp(...A, 20, "is-lit") + lamp(...B, 30, "is-lit", "is-lost") + lamp(...C, 40, "is-lit", "is-lost") },
    { title: "Paper tags are pointers",
      text: "Names like temp, prev and curr sit on a lantern. Moving a tag to another lantern is a line of code too.",
      art: () => wire(48, 96, [160, 108]) + wire(160, 108, [285, 108]) + wire(285, 108, [410, 108]) + head(...H) + lamp(160, 108, 20, "is-lit") + lamp(285, 108, 30, "is-lit") + lamp(410, 108, 40, "is-lit") +
        `<g class="glide" style="--a:translate(165px,18px);--b:translate(290px,18px)"><path class="stroke" style="fill:#BFEBDD" d="M-24-14H24A11 11 0 0 1 35-3V3A11 11 0 0 1 24 14H7L0 22-7 14H-24A11 11 0 0 1-35 3V-3A11 11 0 0 1-24-14Z"/><text class="name" y="6">temp</text></g>` + words("temp = temp->next;") },
    { title: "Unused pointers wait here",
      text: "Some tasks give you a pointer that you haven’t used yet. It waits on the nullptr sign, because it doesn’t lead to any lantern. Move it when you need it.",
      art: () => wire(48, 96, [165, 108]) + wire(165, 108, null) + head(...H) + lamp(165, 108, 20, "is-lit") +
        `<g transform="translate(365 104) scale(${K})">${SIGN}</g><text class="words only-a" x="365" y="222">unused pointers</text>` +
        `<g class="glide" style="--a:translate(365px,46px);--b:translate(170px,18px)"><path class="stroke" style="fill:#FFC9BC" d="M-24-14H24A11 11 0 0 1 35-3V3A11 11 0 0 1 24 14H7L0 22-7 14H-24A11 11 0 0 1-35 3V-3A11 11 0 0 1-24-14Z"/><text class="name" y="6">gone</text></g>` + words("gone = head;", "only-b") },
    { title: "Names you will see",
      text: "These are the pointer names in the eight tasks. Each task uses only a few of them, and the same names are in its code.",
      names: { head: "leads to the first lantern", newnode: "holds the new lantern", temp: "walks along the list", gone: "holds the one to delete", "prev, curr": "the one before, the current one", nxt: "saves the next one", "slow, fast": "take one step, take two" } },
    { title: "Make a move",
      text: "Drag a plug or a tag onto a lantern. You can also tap it, then tap the lantern. If a move is wrong, a pop-up tells you why.",
      art: () => wire(140, 100, null, false, "only-a") + wire(140, 100, [340, 100], false, "only-b") + lamp(140, 100, 10, "") + lamp(340, 100, 20, "is-lit") +
        (plugs += `<g class="glide" style="--a:translate(122px,180px);--b:translate(290px,104px)"><path class="stroke" style="fill:#FFFDF6" d="M0 0V26L7 20 12 31 18 28 13 18H22Z"/></g>`, "") },
    { title: "Check it, then write it",
      text: "Press Check my list when you’re done. Then fill in the blanks of the real function. The task turns fully green when both parts are done.",
      art: () => { const pill = (x, w, text, cls) => `<g data-base="pill" data-a="${cls[0]}" data-b="${cls[1]}"><rect x="${x}" y="46" width="${w}" height="46" rx="23"/><text x="${x + w / 2}" y="75">${text}</text></g>`;
        return pill(62, 186, "1. Lanterns ✓", ["is-green", "is-green"]) + pill(264, 154, '2. Code<tspan class="only-b"> ✓</tspan>', ["", "is-green"]) +
          `<g class="codebit"><rect x="62" y="122" width="356" height="64" rx="20"/><text x="90" y="161">head =</text><g data-base="pill" data-a="" data-b="is-green"><rect x="172" y="135" width="126" height="38" rx="19"/><text class="only-b" x="235" y="160">newnode</text></g><text x="306" y="161">;</text></g>`; } }
  ];

  let at = 0, timer = 0;
  function flip(state) {
    pic.classList.toggle("at-a", state === "a");
    pic.classList.toggle("at-b", state === "b");
    for (const el of pic.querySelectorAll("[data-base]")) el.setAttribute("class", el.dataset.base + " " + el.dataset[state]);
  }
  function show(i) {
    at = Math.max(0, Math.min(STEPS.length - 1, i));
    clearInterval(timer);
    plugs = "";
    const list = STEPS[at].names, art = list ? "" : STEPS[at].art();
    pic.toggleAttribute("hidden", !!list);
    $("tourNames").hidden = !list;
    $("tourNames").innerHTML = Object.entries(list || {}).map(([name, use]) => `<div><dt style="background:${TAGS[name.split(",")[0]] || "#FFF1CC"}">${name}</dt><dd>${use}</dd></div>`).join("");
    pic.innerHTML = '<path class="mid" d="M0 118q110-34 230-12t250-16v170H0Z"/><path class="snow" d="M0 146q130-26 260-8t220-10v130H0Z"/>' + art + plugs;
    $("tourTitle").textContent = STEPS[at].title;
    $("tourText").textContent = STEPS[at].text;
    $("tourCount").textContent = at + 1 + " of " + STEPS.length;
    $("tourBar").style.setProperty("--done", (at + 1) / STEPS.length);
    $("tourPrev").disabled = at === 0;
    $("tourNext").textContent = at === STEPS.length - 1 ? "Start" : "Next";
    let state = still.matches ? "b" : "a";
    flip(state);
    if (!still.matches) timer = setInterval(() => flip(state = state === "a" ? "b" : "a"), 2300);
  }
  function open() {
    show(0);
    dialog.showModal();
    $("tourNext").focus();
  }
  $("tourNext").addEventListener("click", () => at === STEPS.length - 1 ? dialog.close() : show(at + 1));
  $("tourPrev").addEventListener("click", () => { show(at - 1); if (at === 0) $("tourNext").focus(); });
  $("tourClose").addEventListener("click", () => dialog.close());
  $("how").addEventListener("click", open);
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") show(at + 1);
    if (e.key === "ArrowLeft") show(at - 1);
  });
  dialog.addEventListener("close", () => {
    clearInterval(timer);
    try { localStorage.setItem(SEEN, "1"); } catch (e) { /* It will just open again next time. */ }
  });
  let seen = null;
  try { seen = localStorage.getItem(SEEN); } catch (e) { /* Private windows may refuse. */ }
  if (!seen) open();
})();
