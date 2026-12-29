// The rules of the hat stack, with no drawing. apply() never changes the old state.
//   cards: the input. Each is { v } or a command { v, does: "push" | "pop" | "min" }.   i: the flag under them, from -1 to cards.length.
//   seen:  only when cards start face down: the ones i has reached.
//   hats:  the stack, bottom first. Each is { v, used, min }. used means top() has copied it.
//   slots, top: only for "Build a stack": the array behind the hats, and the index of its top. The hats follow them.
//   free:  slots that a pop has given up. Their old value is still there, but writing on it loses nothing.
//   ans:   what the function has collected.   cells: true when ans has one place per card.   returned: true or false once it has returned.
globalThis.SnowModel = (() => {
  const LIMIT = 7;   // How many hats fit on the page.
  function make({ cards = [], i = 0, src = "a", hidden = false, hats = [], slots = null, ans = [], cells = false, name = "ans", mins = false }) {
    const s = { cards, i, src, hats: hats.map(v => ({ v })), ans: [...ans], cells, name, mins, returned: null, counts: { push: 0, pop: 0 } };
    if (hidden) s.seen = [i];
    if (slots) Object.assign(s, { slots: Array(slots).fill(null), top: -1, free: Array(slots).fill(true) });
    return s;
  }
  const copy = s => JSON.parse(JSON.stringify(s));
  const last = s => s.hats[s.hats.length - 1];
  const step = (name, from, to) => name + (to === from + 1 ? "++;" : to === from - 1 ? "--;" : " = " + to + ";");
  const card = (s, k) => s.cards[k].does ? String(s.cards[k].v) : s.src + "[" + (k === s.i ? "i" : k) + "]";
  const EMPTY = what => ({ refuse: ["The stack is empty", "C++ won’t stop you, but " + what + " on an empty stack is a bug and can crash your program. Check empty() first."], empty: true });
  const follow = s => { s.hats = s.slots.slice(0, s.top + 1).map(v => ({ v: v === null ? "?" : v })); };

  // lost(state, hat): a sentence when popping this hat loses something the answer needs, or "".
  function apply(old, op, lost = () => "") {
    const s = copy(old), top = last(s);
    if (old.returned !== null) return { refuse: ["The function has returned", "Nothing after return runs. Press Undo if you returned too early."] };
    if (op.kind === "push" || op.kind === "write") {
      if (s.seen && !s.seen.includes(op.card)) return { refuse: ["That card is face down", "A program reads one card at a time. Move i there first."] };
      if (s.cards[op.card].does && s.cards[op.card].does !== "push") return { refuse: ["This card has no value", "It asks for something else. Read what is written on it."] };
    }
    if (op.kind === "push") {
      if (s.hats.length >= LIMIT) return { refuse: ["The pile is too high", "A real stack could keep growing, but this page has room for only " + LIMIT + " hats."] };
      const v = s.cards[op.card].v, text = "st.push(" + card(old, op.card) + ");" + (s.mins ? " mins.push(" + op.min + ");" : "");
      s.hats.push(s.mins ? { v, min: op.min } : { v });
      s.counts.push++;
      return { state: s, text };
    }
    if (op.kind === "pop") {
      if (!top) return EMPTY("pop()");
      const why = lost(old, top);
      s.hats.pop();
      s.counts.pop++;
      return { state: s, text: "st.pop();" + (s.mins ? " mins.pop();" : ""), lost: why ? top.v : null, why };
    }
    if (op.kind === "take") {   // Copies the top. The hat stays.
      if (!top) return EMPTY(op.min ? "mins.top()" : "top()");
      const v = op.min ? top.min : top.v, from = op.min ? "mins.top()" : "st.top()";
      top.used = true;
      if (s.cells) {
        s.ans[op.to] = v;
        return { state: s, text: s.name + "[" + (op.to === s.i ? "i" : op.to) + "] = " + from + ";", value: v };
      }
      if (s.name === "x") { s.ans = [v]; return { state: s, text: "x = " + from + ";", value: v }; }
      s.ans.push(v);
      return { state: s, text: s.src === "s" ? "ans += " + from + ";" : "ans.push_back(" + from + ");", value: v };
    }
    if (op.kind === "flag") {
      const to = Math.max(-1, Math.min(s.cards.length, op.to));
      if (to === s.i) return { refuse: to === op.to ? ["Nothing changed", "i is already there."] : ["That’s as far as it goes", "i has already passed the last card."] };
      s.i = to;
      if (s.seen && s.cards[to] && !s.seen.includes(to)) s.seen.push(to);
      return { state: s, text: step("i", old.i, to) };
    }
    if (op.kind === "top") {
      const to = Math.max(-1, Math.min(s.slots.length - 1, op.to));
      if (to === s.top) return { refuse: to === op.to ? ["Nothing changed", "top is already there."] : op.to < 0 ? ["The stack is already empty", "top is -1, so there is nothing to remove. A safe pop() does nothing here."] : ["The stack is full", "There are only " + s.slots.length + " slots. A safe push() does nothing here."] };
      s.top = to;
      for (let k = to + 1; k <= old.top; k++) s.free[k] = true;
      s.counts[to > old.top ? "push" : "pop"]++;
      follow(s);
      return { state: s, text: step("top", old.top, to), junk: s.hats.some(h => h.v === "?") };
    }
    if (op.kind === "write") {
      if (op.to < 0 || op.to >= s.slots.length) return { refuse: ["That’s outside the array", "There is no a[" + op.to + "]. C++ won’t stop you, but this memory isn’t yours."] };
      const was = s.slots[op.to], v = s.cards[op.card].v, at = op.to === s.top ? "top" : op.to === s.top + 1 ? "top + 1" : op.to;
      s.slots[op.to] = v;
      s.free[op.to] = false;
      follow(s);
      const gone = op.to <= old.top && !old.free[op.to] && was !== v;
      return { state: s, text: "a[" + at + "] = " + v + ";", lost: gone ? was : null, why: gone ? "That slot was still in use. What should move before you write?" : "" };
    }
    if (op.kind === "return") { s.returned = op.value; return { state: s, text: "return " + op.value + ";" }; }
    throw new Error("Unknown move: " + op.kind);
  }
  return { make, apply, last, LIMIT };
})();
