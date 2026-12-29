// The rules of the ski lift line, with no drawing. apply() never changes the old state.
//   cards: the input, { v } or a call { v, does: "push" | "pop" }.   i: the flag under them.   at: the call that is waiting, when the cards are calls.
//   seen:  only when cards start face down: the ones i has reached.
//   line:  the queue, front first. Each is { v, id, used }. id is the card it came from. used means front() has copied it.
//   ring:  only for "Build a queue": { a, free, front, back, count }. The line follows it. free: slots whose old value nobody needs.
//   piles: only for "Two stacks": { in, out }, bottom first.
//   tally: how often each letter was counted.   k: the window size, when people may also leave from the back.
//   ans:   what the function has collected or given back.   returned: the value after return.
globalThis.LiftModel = (() => {
  const LIMIT = 7;   // How many people fit on the page.
  const EMPTY = what => ({ refuse: ["Nobody is waiting", "C++ won’t stop you, but " + what + " on an empty queue is a bug and can crash your program. Check empty() first."], empty: true });
  const LATER = { refuse: ["That call comes later", "Calls run in order. The yellow card is the one to do now."] };
  const copy = s => JSON.parse(JSON.stringify(s));

  function make({ cards = [], src = "a", hidden = false, line = [], ring = 0, piles = false, tally = false, k = 0, name = "ans" }) {
    const calls = cards.some(c => c.does);
    const s = { cards, src, name, line: line.map((v, id) => ({ v, id })), ans: [], returned: null, counts: { push: 0, pop: 0, shift: 0 } };
    if (calls) s.at = 0; else s.i = 0;
    if (hidden) s.seen = [0];
    if (tally) s.tally = {};
    if (k) s.k = k;
    if (piles) s.piles = { in: [], out: [] };
    if (ring) { s.ring = { a: Array(ring).fill(null), free: Array(ring).fill(true), front: 0, back: 0, count: 0 }; advance(s); }
    return s;
  }
  // The ring after a safe queue has done the first n calls.
  function expected(s, n) {
    const cap = s.ring.a.length, r = { a: Array(cap).fill(null), front: 0, back: 0, count: 0 };
    for (const c of s.cards.slice(0, n)) {
      if (c.does === "push" && r.count < cap) { r.a[r.back] = c.v; r.back = (r.back + 1) % cap; r.count++; }
      if (c.does === "pop" && r.count) { r.front = (r.front + 1) % cap; r.count--; }
    }
    return r;
  }
  const waiting = r => Array.from({ length: r.count }, (_, j) => r.a[(r.front + j) % r.a.length]);
  function advance(s) {
    const r = s.ring, same = e => e.front === r.front && e.back === r.back && e.count === r.count && waiting(e).join() === waiting(r).join();
    while (s.at < s.cards.length && same(expected(s, s.at + 1))) s.at++;
    s.line = waiting(r).map((v, j) => ({ v: v === null ? "?" : v, id: (r.front + j) % r.a.length }));
  }

  // lost(state, person, op): a sentence when sending this person away loses something the answer needs, or "".
  function apply(old, op, lost = () => "") {
    const s = copy(old), first = s.line[0], last = s.line[s.line.length - 1], q = s.k ? "dq" : "q";
    if (old.returned !== null) return { refuse: ["The function has returned", "Nothing after return runs. Press Undo if you returned too early."] };
    if (op.kind === "push" || op.kind === "write") {
      const c = s.cards[op.card];
      if (s.seen && !s.seen.includes(op.card)) return { refuse: ["That card is face down", "A program reads one card at a time. Move i there first."] };
      if (s.at !== undefined && op.card !== s.at) return op.card < s.at ? { refuse: ["That call is finished", "The yellow card is the one to do now."] } : LATER;
      if (c.does === "pop") return { refuse: ["pop() brings nobody", "This call sends someone away. Who has waited the longest?"] };
    }
    if (op.kind === "push") {
      const v = s.cards[op.card].v, at = op.card === s.i ? "i" : op.card;
      s.counts.push++;
      if (s.piles) { s.piles.in.push({ v, id: op.card }); s.at++; return { state: s, text: "in.push(" + v + ");" }; }
      if (s.line.length >= LIMIT) return { refuse: ["The line is too long", "A real queue could keep growing, but this page has room for only " + LIMIT + " people."] };
      s.line.push({ v, id: op.card });
      if (s.tally) s.tally[v] = (s.tally[v] || 0) + 1;
      const what = s.src + "[" + at + "]";
      return { state: s, text: s.k ? "dq.push_back(" + at + ");" : (s.tally ? "count[" + what + "]++; " : "") + "q.push(" + what + ");" };
    }
    if (op.kind === "pop" || op.kind === "popBack") {
      const back = op.kind === "popBack", who = back ? last : first;
      if (!who) return EMPTY(s.k ? back ? "pop_back()" : "pop_front()" : "pop()");
      if (back && !s.k) return { refuse: ["No leaving from the back", "In a queue, only the person in front can leave."] };
      const why = lost(old, who, op);
      if (back) s.line.pop(); else s.line.shift();
      s.counts.pop++;
      return { state: s, text: q + (s.k ? back ? ".pop_back();" : ".pop_front();" : ".pop();"), lost: why ? who.v : null, why, who };
    }
    if (op.kind === "take") {
      if (!first) return EMPTY(q + ".front()");
      first.used = true;
      if (s.name === "x") s.ans = [first.v]; else s.ans.push(first.v);
      return { state: s, text: s.name === "x" ? "x = q.front();" : "ans.push_back(a[dq.front()]);", value: first.v };
    }
    if (op.kind === "shift") {   // The top hat of one pile goes on the other.
      const from = s.piles[op.from], to = s.piles[op.to];
      if (!from.length) return { refuse: ["No hats there", op.from + " is empty, and top() on an empty stack is a bug. Check empty() first."], empty: true };
      to.push(from.pop());
      s.counts.shift++;
      return { state: s, text: op.to + ".push(" + op.from + ".top()); " + op.from + ".pop();" };
    }
    if (op.kind === "leave") {   // A hat leaves for good.
      const who = s.piles[op.from].at(-1);
      if (!who) return { refuse: ["No hats there", op.from + " is empty, and pop() on an empty stack is a bug. Check empty() first."], empty: true };
      const why = lost(old, who, op);
      s.piles[op.from].pop();
      s.ans.push(who.v);
      s.counts.pop++;
      if (!why) s.at++;
      return { state: s, text: op.from + ".pop();", lost: why ? who.v : null, why, who };
    }
    if (op.kind === "flag") {
      const to = Math.max(0, Math.min(s.cards.length, op.to));
      if (to === s.i) return { refuse: to === op.to ? ["Nothing changed", "i is already there."] : ["That’s as far as it goes", "i can’t go further on this side."] };
      s.i = to;
      if (s.seen && s.cards[to] && !s.seen.includes(to)) s.seen.push(to);
      return { state: s, text: to === old.i + 1 ? "i++;" : to === old.i - 1 ? "i--;" : "i = " + to + ";" };
    }
    if (op.kind === "write") {
      const r = s.ring, was = r.a[op.to], v = s.cards[op.card].v, gone = !r.free[op.to] && was !== v;
      if (r.count === r.a.length) return { refuse: ["The ring is full", "Every place is taken. A safe push() does nothing here."] };
      r.a[op.to] = v;
      r.free[op.to] = false;
      advance(s);
      return { state: s, text: "a[" + (op.to === r.back ? "back" : op.to) + "] = " + v + ";", lost: gone ? was : null, why: gone ? "Somebody was still in that place. Which flag shows the next free one?" : "" };
    }
    if (op.kind === "turn") {   // The flag front or back goes to another place.
      const r = s.ring, cap = r.a.length, from = r[op.name];
      if (op.to === from) return { refuse: ["Nothing changed", op.name + " is already there."] };
      r[op.name] = op.to;
      const next = op.to === (from + 1) % cap;
      if (op.name === "front" && next) r.free[from] = true;
      advance(s);
      return { state: s, text: op.name + " = " + (next ? "(" + op.name + " + 1) % " + cap : op.to) + ";" };
    }
    if (op.kind === "count") {
      const r = s.ring, to = r.count + op.by;
      if (to < 0) return { refuse: ["Nobody is waiting", "count is already 0. A safe pop() does nothing here."] };
      if (to > r.a.length) return { refuse: ["The ring is full", "There are only " + r.a.length + " places. A safe push() does nothing here."] };
      r.count = to;
      s.counts[op.by > 0 ? "push" : "pop"]++;
      advance(s);
      return { state: s, text: op.by > 0 ? "count++;" : "count--;" };
    }
    if (op.kind === "return") {
      if (op.front && !first) return EMPTY("q.front()");
      s.returned = op.front ? first.v : op.value;
      return { state: s, text: op.front ? "return q.front();" : "return '" + op.value + "';" };
    }
    throw new Error("Unknown move: " + op.kind);
  }
  return { make, apply, expected, waiting, LIMIT };
})();
