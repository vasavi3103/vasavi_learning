// The rules of the ski trails, with no drawing. apply() never changes the old state.
//   v:    15 places, 4 rows. The children of place i are 2i + 1 (left) and 2i + 2 (right). null means no hut.
//   mode: "look" (lessons), "walk", "level", "height", "bst", "valid" or "lca".
//   at:   the place of the skier, or null when the first call has returned.   fn: the name of the function, when calls wait for each other.
//   done, printed: places that are finished or printed.   queue, node, seen: for level order.   answers: { place: answer }, for height and lca.
//   cards: calls { does, v } or answers { v }.   call: the call that is waiting.   range: { place: [low, high] }, where null is no limit.
//   bad:  true after a mistake that a lucky result could hide.
globalThis.TrailModel = (() => {
  const SIZE = 15, L = i => 2 * i + 1, R = i => 2 * i + 2, up = i => (i - 1) >> 1, isLeft = i => i % 2 === 1;
  const copy = s => JSON.parse(JSON.stringify(s));
  const hut = (s, i) => i < SIZE && s.v[i] !== null, kids = (s, i) => [L(i), R(i)].filter(k => hut(s, k));
  const make = ({ mode, v, ...rest }) => ({ mode, v, at: ["level", "height", "lca"].includes(mode) ? null : 0, cards: [], done: [], printed: [], ans: [], answers: {}, returned: null, bad: false, visits: 1, ...rest });
  // The places from the root down to i. In a recursive function, all but the last one are waiting.
  const path = i => i === null ? [] : i === 0 ? [0] : [...path(up(i)), i];
  const ORDER = { preorder: ["print", "left", "right"], inorder: ["left", "print", "right"], postorder: ["left", "right", "print"] };
  // What the walk has to do next at place i: "left", "print", "right" or "return".
  function next(s, i) {
    const open = { left: hut(s, L(i)) && !s.done.includes(L(i)), right: hut(s, R(i)) && !s.done.includes(R(i)), print: !s.printed.includes(i) };
    return ORDER[s.fn].find(step => open[step]) || "return";
  }
  const inside = (n, [low, high]) => (low === null || n > low) && (high === null || n < high);

  // Read and write a tree row by row, with - where a hut is missing.
  function parse(text) {
    const bits = text.split(/[\s,]+/).filter(Boolean).map(b => /^(null|nullptr)$/i.test(b) ? "-" : b), v = Array(SIZE).fill(null), wait = [0];
    if (!bits.length || bits[0] === "-") return { error: "Start with the root, like 4, 2, 6" };
    const wrong = bits.find(b => b !== "-" && !/^-?\d{1,2}$/.test(b));
    if (wrong) return { error: "“" + wrong + "” isn’t a whole number from -99 to 99. Use - where a hut is missing." };
    for (const b of bits) {
      if (!wait.length) return { error: "There are too many places. A missing hut can’t have children." };
      const i = wait.shift();
      if (b === "-") continue;
      if (i >= SIZE) return { error: "Only 4 rows fit on this mountain." };
      v[i] = Number(b);
      wait.push(L(i), R(i));
    }
    return { v };
  }
  function write(v) {
    const out = [], wait = [0];
    while (wait.length) { const i = wait.shift(); if (i < SIZE && v[i] !== null) { out.push(v[i]); wait.push(L(i), R(i)); } else out.push("-"); }
    while (out.at(-1) === "-") out.pop();
    return out.join(", ");
  }

  const no = (title, text) => ({ refuse: [title, text] });
  function apply(old, op) {
    const s = copy(old), at = s.at, here = at === null ? null : s.v[at], side = op.slot !== undefined && isLeft(op.slot) ? "left" : "right", other = side === "left" ? "right" : "left";
    if (old.returned !== null) return no("The function has returned", "Nothing after return runs. Press Undo if you returned too early.");
    const good = (text, more = {}) => { if (more.oops) s.bad = true; return { state: s, text, ...more }; };

    if (op.kind === "go") {
      const to = op.slot;
      if (!hut(s, to)) return no("There is no hut", "This side is nullptr, so there is nowhere to go.");
      if (to === at) return no("You’re here already", "Choose the hut on the left or on the right.");
      if (at && to === up(at)) return s.mode === "bst" ? no("Only down", "This call can’t go back up. Press Undo if you took the wrong side.") : s.mode === "valid" ? no("What is your answer?", "The skier goes up when this call returns true or false.") : apply(old, { kind: "return" });
      if (up(to) !== at) return no("No trail goes there", "From hut " + here + " you can only see its own left and right.");
      if (s.done.includes(to)) return no("That side is finished", "The call for hut " + s.v[to] + " has already returned.");
      let oops = null;
      if (s.mode === "bst") {
        const c = s.cards[s.call];
        if (!c) return no("No calls are left", "Every card is finished.");
        if (c.v === here) return no("You found it", "Hut " + here + " is the one you’re looking for.");
        if ((c.v < here) !== isLeft(to)) oops = ["The wrong side", c.v + " is " + (c.v < here ? "smaller" : "bigger") + " than " + here + ". On which side are the " + (c.v < here ? "smaller" : "bigger") + " huts?"];
      }
      if (s.mode === "walk") {
        const step = next(s, at);
        if (step !== side) oops = step === "print" ? ["Too early", "In " + s.fn + ", hut " + here + " prints before you go " + side + "."] : ["The other side first", s.fn[0].toUpperCase() + s.fn.slice(1) + " finishes the whole left side before the right side."];
      }
      if (s.mode === "valid") {
        if (!s.set) return no("The range is still old", "Update low or high for this hut first.");
        if (!inside(here, s.range[at])) oops = ["Look at this hut first", "Is " + here + " between low and high?"];
        s.range[to] = [...s.range[at]];
        s.set = false;
      }
      s.at = to;
      s.visits++;
      return good(s.mode === "valid" ? "valid(root->" + side + ", low, high);" : s.fn ? s.fn + "(root->" + side + ");" : "root = root->" + side + ";", { oops });
    }

    // Walks and lessons
    if (op.kind === "print") {
      if (s.printed.includes(at)) return no("Already printed", "Each hut prints once.");
      const step = next(s, at), oops = step === "print" ? null : ["Too early", "In " + s.fn + ", the whole " + step + " side of hut " + here + " comes first."];
      s.printed.push(at);
      s.ans.push(here);
      return good("cout << root->val;   // " + here, { oops });
    }
    if (op.kind === "return") {
      const step = s.mode === "walk" ? next(s, at) : "return";
      s.done.push(at);
      if (at === 0) { s.at = null; s.returned = true; } else s.at = up(at);
      return good("return;", { oops: step === "return" ? null : ["You left something behind", step === "print" ? "Hut " + here + " hasn’t printed yet." : "Nobody has visited the " + step + " side of hut " + here + "."] });
    }
    if (op.kind === "null") return good("root->left == nullptr;   // " + !hut(s, L(at)), { empty: !hut(s, L(at)) });
    if (op.kind === "crash") return good("x = root->left->val;", { oops: hut(s, L(at)) ? null : ["The program crashes", "root->left is nullptr, so there is no hut and no val. Check for nullptr before you use ->."] });

    // Level order
    if (op.kind === "take") {
      if (!s.queue.length) return no("The queue is empty", "Nobody is waiting, so the loop stops.");
      const left = s.node === null ? [] : kids(s, s.node).filter(k => !s.seen.includes(k));
      s.node = s.queue.shift();
      s.ans.push(s.v[s.node]);
      return good("node = q.front(); q.pop(); cout << node->val;", { oops: left.length ? ["You left a hut behind", "Hut " + s.v[left[0]] + " isn’t in the queue. Only its parent can add it, and the parent is gone now."] : null });
    }
    if (op.kind === "push") {
      if (s.seen.includes(op.slot)) return no("It was in the queue already", "Each hut joins the queue once.");
      if (s.node === null) return no("Take the first one out", "The queue already has the root. Drag its card to the node board.");
      if (up(op.slot) !== s.node) return no("The program can’t see it", "From node " + s.v[s.node] + ", it sees only the left and the right hut.");
      const skipped = side === "right" && hut(s, op.slot - 1) && !s.seen.includes(op.slot - 1);
      s.queue.push(op.slot);
      s.seen.push(op.slot);
      return good("q.push(node->" + side + ");", { oops: skipped ? ["Left goes first", "Each row prints from left to right. Which hut has to join first?"] : null });
    }

    // Search tree
    if (op.kind === "plant") {
      const c = s.cards[s.call];
      if (op.card !== s.call) return op.card < s.call || !c ? no("That call is finished", c ? "The yellow card is the one to do now." : "Every card is finished.") : no("That call comes later", "Calls run in order. The yellow card is the one to do now.");
      if (c.does === "find") return no("find builds nothing", "Move the skier, and then press return true; or return false;");
      if (hut(s, op.slot)) return no("A hut stands there", "A new hut needs a free place at the end of a trail.");
      if (up(op.slot) !== at) return no("The skier isn’t there", "Move the skier down first. The new hut goes right under it.");
      const lost = (c.v < here) !== isLeft(op.slot);
      s.v[op.slot] = c.v;
      s.call++;
      s.at = 0;
      return good("root->" + side + " = new Node(" + c.v + ");", { value: c.v, oops: lost ? ["find will never see it", c.v + " is " + (c.v < here ? "smaller" : "bigger") + " than " + here + ", so find looks on the " + other + " side."] : null });
    }
    if (op.kind === "tell") {
      const c = s.cards[s.call];
      if (!c) return no("No calls are left", "Every card is finished.");
      if (c.does !== "find") return no("insert builds a hut", "Move the skier down, and drag the yellow card to the free place.");
      if (op.value !== (c.v === here)) {
        if (op.value) return no("This isn’t " + c.v, "The skier is at hut " + here + ".");
        return no("It’s right here", "The skier is at hut " + c.v + ".");
      }
      if (!op.value && hut(s, c.v < here ? L(at) : R(at))) return no("You can still go on", "Compare " + c.v + " with " + here + ". There is a hut on that side.");
      s.ans.push(op.value);
      s.call++;
      s.at = 0;
      return good("return " + op.value + ";   // find " + c.v, { oops: !op.value && s.v.includes(c.v) ? [c.v + " is in the tree", "You took a wrong side on the way down."] : null });
    }

    // Valid search tree
    if (op.kind === "limit") {
      if (s.set) return no("The range is up to date", at === 0 ? "The root has no limits." : "It changes when the skier goes down to another hut.");
      if (op.slot !== up(at)) return no("Not that hut", "The hut that you just came from sets the new limit.");
      const which = isLeft(at) ? "high" : "low", v = s.v[op.slot];
      s.range[at][op.which === "low" ? 0 : 1] = v;
      s.set = true;
      return good(op.which + " = " + v + ";", { value: v, oops: op.which === which ? null : ["The other limit", "You went " + (isLeft(at) ? "left" : "right") + " from " + v + ". Must every hut here be smaller or bigger than " + v + "?"] });
    }
    if (op.kind === "judge") {
      if (!s.set) return no("The range is still old", "Update low or high for this hut first.");
      const fits = inside(here, s.range[at]), left = kids(s, at).find(k => !s.done.includes(k));
      let oops = null;
      if (op.value && !fits) oops = ["Look again", "Is " + here + " really between low and high? Its parent isn’t the only limit."];
      else if (op.value && left !== undefined) oops = ["You left a hut behind", "Hut " + s.v[left] + " hasn’t been checked."];
      else if (!op.value && fits) oops = ["This hut is fine", here + " is between low and high. Why return false?"];
      if (!op.value) s.returned = false;
      else { s.done.push(at); if (at === 0) { s.returned = true; s.at = null; } else s.at = up(at); }
      return good("return " + op.value + ";   // hut " + here, { oops });
    }

    // Answers that go up: height and lowest common ancestor
    if (op.kind === "answer") {
      const i = op.slot, v = s.v[i], [a, b] = [L(i), R(i)].map(k => hut(s, k) ? s.answers[k] : s.mode === "height" ? 0 : null), target = s.mode === "lca" && (v === s.p || v === s.q);
      if (s.answers[i] !== undefined) return no("Hut " + v + " has answered", "Each call returns once. Press Undo to change it.");
      const quiet = target ? undefined : kids(s, i).find(k => s.answers[k] === undefined);
      if (quiet !== undefined) return no("Hut " + v + " has to wait", "Hut " + s.v[quiet] + " below it hasn’t answered yet.");
      s.visits++;
      if (s.mode === "height") {
        s.answers[i] = op.value;
        if (i === 0) s.returned = op.value;
        return good("return " + op.value + ";   // hut " + v, { value: op.value, oops: op.value === 1 + Math.max(a, b) ? null : ["Count again", "The left side answered " + a + ", and the right side answered " + b + ". Hut " + v + " adds its own row to the longer one."] });
      }
      const want = target ? v : a !== null && b !== null ? v : a ?? b, value = { root: v, l: a ?? null, r: b ?? null }[op.value];
      s.answers[i] = value;
      if (i === 0) s.returned = value === null ? "nullptr" : value;
      const oops = value === want ? null : target ? ["You found " + (v === s.p ? "p" : "q"), "Hut " + v + " is one of the two. What should it send up?"] : want === null ? ["Nothing was found here", "Both sides answered null, so this hut has nothing to send up but null."] :
        a !== null && b !== null ? ["Both sides found something", "One came from the left and one from the right. Where do they meet?"] : ["Only one side found something", "Send up what that side found, so it doesn’t get lost."];
      return good("return " + op.value + ";   // hut " + v, { value: value === null ? "null" : value, oops });
    }
    throw new Error("Unknown move: " + op.kind);
  }
  return { SIZE, L, R, up, isLeft, hut, kids, make, path, next, inside, parse, write, apply };
})();
