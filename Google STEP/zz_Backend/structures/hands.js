// Turns a drag, two clicks, or Enter and the arrow keys into one move. A page says what its parts mean.
//   svg, parts(): the drawing, and its parts by name.          shop(): the workshop.          frozen(): true while she writes code.
//   canPick(name)          can this part be moved?              stuck(name): the refused move for a part that can't come loose, or null.
//   place(from, to)        she dropped `from` on `to` (or null).
//   target(from, x, y)     the part under the pointer that can take it, or null.
//   home(name)             puts a dragged part back.            grip(name): how far below the pointer to hold it.
//   kind(name)             the word for CSS (data-from).        again(from, name): true when the second click is a place, not a new pick.
//   picked(name), idle(name): the sentence after the first click, or after a click that can't start a move.
//   arrow(name, step)      the move for an arrow key, or null.
window.Hands = page => {
  const { svg, parts } = page;
  let from = null, held = null, drag = null, skip = false;
  const put = (node, x, y) => { node.style.transform = `translate(${x}px, ${y}px)`; };
  function pick(name) {
    release();
    from = name;
    parts()[name].classList.add("is-picked");
    svg.classList.add("is-picking");
    svg.dataset.from = page.kind(name);
  }
  // Lets go of everything. True when something was picked.
  function release() {
    const had = !!from;
    held?.classList.remove("is-held");
    svg.querySelectorAll(".is-picked, .is-near").forEach(p => p.classList.remove("is-picked", "is-near"));
    svg.classList.remove("is-picking");
    delete svg.dataset.from;
    from = held = drag = null;
    return had;
  }
  function use(name) {
    const shop = page.shop();
    if (from) {
      const first = from;
      release();
      if (first === name) return shop.say("You put it back.");
      if (page.canPick(name) && !page.again(first, name)) return use(name);
      return page.place(first, name);
    }
    if (!page.canPick(name)) return shop.say(page.idle(name));
    const stuck = page.stuck(name);
    if (stuck) return shop.act(stuck);
    pick(name);
    shop.say(page.picked(name));
  }
  const point = e => { const m = svg.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d]; };
  svg.addEventListener("pointerdown", e => {
    const name = e.target.closest(".part")?.dataset.part;
    skip = false;
    if (!name || e.button || page.frozen() || from || !page.canPick(name)) return;
    drag = { name, x: e.clientX, y: e.clientY, moved: false };
  });
  window.addEventListener("pointermove", e => {
    if (!drag) return;
    const { name } = drag;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      page.shop().halt();
      skip = true;
      const stuck = parts()[name] && page.stuck(name);
      if (stuck || !parts()[name]) { drag = null; if (stuck) page.shop().act(stuck); return; }
      pick(name);
      drag = { name, moved: true };
      held = parts()[name];
      held.classList.add("is-held");
    }
    const [x, y] = point(e), to = page.target(name, x, y);
    put(held, x, y + page.grip(name));
    svg.querySelectorAll(".is-near").forEach(p => p.classList.remove("is-near"));
    if (to) parts()[to]?.classList.add("is-near");
  });
  function drop(e) {
    if (!drag) return;
    const { name, moved } = drag;
    if (!moved) { drag = null; return; }
    const to = e.type === "pointerup" ? page.target(name, ...point(e)) : null;
    release();
    page.home(name);
    page.place(name, to);
  }
  window.addEventListener("pointerup", drop);
  window.addEventListener("pointercancel", drop);
  svg.addEventListener("click", e => {
    const name = e.target.closest(".part")?.dataset.part;
    if (skip) { skip = false; return; }
    if (!name) { if (release()) page.shop().say("You put it back."); return; }
    if (page.shop().locked()) return;
    if (!from) page.shop().halt();
    if (parts()[name]) use(name);
  });
  svg.addEventListener("keydown", e => {
    const name = e.target.dataset?.part, step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!name || (!step && e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    if (page.shop().locked()) return;
    if (!step) { if (!from) page.shop().halt(); if (parts()[name]) use(name); return; }
    const op = page.arrow(name, step);
    if (!op) return;
    page.shop().halt();
    release();
    page.shop().act(op);
  });
  return { release, put };
};
