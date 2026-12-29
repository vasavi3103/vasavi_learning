// The rules of the lodge, with no drawing. Every move goes through apply(), which never changes the old state.
//   cells: one entry per window. null means nothing was ever written there. { v, id } is a value.
//   id:    every starting value has its own id, and copies keep it. That is how a lost value is found.
//   n:     the logical size. cells.length is the capacity.
//   flags: index variables such as i and j. They may stand at -1 or at the capacity, because loops end there.
//   vars:  temp and other variables. null means no value yet.
//   seen:  only for tasks with frosted windows: the windows that flag i has reached.
//   returned: true after return, when nothing more can happen.
globalThis.LodgeModel = (() => {
  const JUNK = "?";   // What an unwritten variable or window gives you. It could be anything.
  function make({ values, cap = values.length, n = values.length, flags = {}, vars = {}, frosted = false }) {
    return {
      cells: Array.from({ length: cap }, (_, i) => i < values.length ? { v: values[i], id: "s" + i } : null),
      n, flags: { ...flags }, vars: { ...vars }, counts: { compare: 0, read: 0, write: 0 }, returned: false,
      ...(frosted ? { seen: [flags.i] } : {})
    };
  }
  const copy = s => JSON.parse(JSON.stringify(s));
  const inside = (s, i) => i >= 0 && i < s.cells.length;
  const values = s => s.cells.slice(0, s.n).map(c => c ? c.v : JUNK);

  // How code would name a window: a flag on it, a flag beside it, the first or last, or a fixed number.
  function name(s, i) {
    const flags = Object.entries(s.flags), on = flags.find(([, at]) => at === i);
    if (on) return { text: "a[" + on[0] + "]" };
    const after = flags.find(([, at]) => at + 1 === i), before = flags.find(([, at]) => at - 1 === i);
    if (after) return { text: "a[" + after[0] + " + 1]" };
    if (before) return { text: "a[" + before[0] + " - 1]" };
    if (i === 0) return { text: "a[0]" };
    if (i === s.n - 1) return { text: "a[n - 1]" };
    if (i === s.n) return { text: "a[n]" };
    return { text: "a[" + i + "]", fixed: true };
  }
  // A place is { cell: 2 }, { name: "temp" } or { value: 0 } for a number written in the code.
  const call = (s, place) => "value" in place ? { text: String(place.value) } : "cell" in place ? name(s, place.cell) : { text: place.name };
  const read = (s, place) => "value" in place ? { v: place.value, id: null } : "cell" in place ? s.cells[place.cell] : s.vars[place.name];
  const same = (a, b) => a.cell === b.cell && a.name === b.name;
  const outside = i => ({ refuse: ["That’s outside the lodge", "There is no window " + i + ". C++ won’t stop you, but this memory isn’t yours. Your program could crash or print rubbish."] });
  const hidden = (s, place) => s.seen && "cell" in place && !s.seen.includes(place.cell);
  const FROSTED = { refuse: ["That window is frosted over", "A program can only look at one window at a time. Move i there first."] };
  // Is there still a copy of this value in a window, in temp or in another variable?
  const kept = (s, id) => [...s.cells, ...Object.values(s.vars)].some(x => x && x.id === id);

  // needed(id, state): does the answer of this task still need this value?
  function apply(old, op, needed = () => true) {
    const s = copy(old), gone = was => was && was.id && !kept(s, was.id) && needed(was.id, s) ? was.v : null;
    if (old.returned) return { refuse: ["The function has returned", "Nothing after return runs. Press Undo if you returned too early."] };
    if (op.kind === "return") { s.returned = true; return { state: s, text: "return n;" }; }
    if (op.kind === "set") {
      const { from, to } = op;
      for (const p of [from, to]) if ("cell" in p && !inside(s, p.cell)) return outside(p.cell);
      if (same(from, to)) return { refuse: ["Nothing changed", "That copies a value onto itself."] };
      if (hidden(s, from) || hidden(s, to)) return FROSTED;
      const got = read(s, from), was = read(s, to), unknown = !got || got.v === JUNK;
      const put = unknown ? { v: JUNK, id: null } : { ...got };
      if ("cell" in to) { s.cells[to.cell] = put; s.counts.write++; } else s.vars[to.name] = put;
      if ("cell" in from) s.counts.read++;
      const left = call(old, to), right = call(old, from);
      const lost = was && was.v !== put.v ? gone(was) : null;
      return { state: s, text: left.text + " = " + right.text + ";", fixed: left.fixed || right.fixed ? (left.fixed ? left : right).text : null, lost, unknown, value: put.v };
    }
    if (op.kind === "swap") {
      const [x, y] = [op.a, op.b];
      for (const i of [x, y]) if (!inside(s, i)) return outside(i);
      if (x === y) return { refuse: ["Same window twice", "Choose two different windows to swap."] };
      if (!s.cells[x] || !s.cells[y]) return { refuse: ["One window has no value", "Nothing was ever written there, so swapping would spread an unknown value."] };
      [s.cells[x], s.cells[y]] = [s.cells[y], s.cells[x]];
      s.counts.read += 2;
      s.counts.write += 2;
      const l = name(old, x), r = name(old, y);
      return { state: s, text: "swap(" + l.text + ", " + r.text + ");", fixed: l.fixed ? l.text : r.fixed ? r.text : null, lost: null };
    }
    if (op.kind === "flag" || op.kind === "size") {
      const size = op.kind === "size", name = size ? "n" : op.name, at = size ? s.n : s.flags[name];
      const low = size ? 0 : -1, to = Math.max(low, Math.min(s.cells.length, op.to));
      if (to === at) return { refuse: op.to !== to ? ["That’s as far as it goes", size ? "n can’t be bigger than the capacity. The lodge has only " + s.cells.length + " windows." : name + " is already outside the lodge."] : ["Nothing changed", name + " is already there."] };
      if (size) s.n = to; else s.flags[name] = to;
      if (s.seen && name === "i" && inside(s, to) && !s.seen.includes(to)) s.seen.push(to);
      const others = Object.entries(old.flags).filter(f => f[0] !== name), on = others.find(f => f[1] === to), after = others.find(f => f[1] + 1 === to);
      const right = to === at + 1 ? "++" : to === at - 1 ? "--" : " = " + (on ? on[0] : !size && to === s.n ? "n" : !size && to === s.n - 1 && to > 0 ? "n - 1" : after ? after[0] + " + 1" : to);
      return { state: s, text: name + right + ";", at: to };
    }
    if (op.kind === "compare") {
      const sides = [op.left, op.right];
      for (const p of sides) if ("cell" in p && !inside(s, p.cell)) return outside(p.cell);
      if (sides.some(p => hidden(s, p))) return FROSTED;
      if (same(...sides) && !("value" in op.left)) return { refuse: ["Same place twice", "Choose two different places to compare."] };
      const [x, y] = sides.map(p => read(s, p));
      for (const [i, z] of [x, y].entries()) if (!z || z.v === JUNK) return { refuse: ["Nothing to compare yet", call(s, sides[i]).text + " has no known value, so the answer could be anything."] };
      s.counts.compare++;
      s.counts.read += sides.filter(p => "cell" in p).length;
      const sign = x.v > y.v ? ">" : x.v < y.v ? "<" : "==", [l, r] = sides.map(p => call(old, p).text);
      return { state: s, text: "if (" + l + " " + sign + " " + r + ")", says: l + " " + sign + " " + r + " is true, because " + x.v + (sign === ">" ? " is bigger than " : sign === "<" ? " is smaller than " : " equals ") + y.v + "." };
    }
    throw new Error("Unknown move: " + op.kind);
  }
  return { make, apply, values, name, inside, JUNK };
})();
