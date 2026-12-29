// The array tasks, in order. To add one, add an entry here. Nothing else needs to change.
//   A setup is { values, k, x, full }. k is a place and x a new value, for the tasks that use them.
//   begin(setup): the starting flags, variables, size and capacity.   given: flags she can't move.
//   answer(values, setup): what the first n windows must hold in the end.   solved(state, setup): only when that is not enough.
//   needed(id, setup, state): which values must not be lost. Without it, all of them.
//   plan(values, setup): the moves of a correct solution. It plays after she finishes the code.
//   nudge(state, values, setup): one sentence when the check fails, or "". Never give the answer.
//   code: the C++ function, with «answer¦another answer» for each blank. tips has one hint per blank.
//   prints(state): what Output shows, when it is not the first n windows.
//   Optional: sized (shows n), swaps (offers swap), returns (offers return), roll (random values), wrong (refuses her own values), max.
(() => {
  const read = (state, n = state.n) => state.cells.slice(0, n).map(c => c ? c.v : "?");
  const copy = (to, from) => ({ kind: "set", to: typeof to === "number" ? { cell: to } : { name: to }, from: typeof from === "number" ? { cell: from } : { name: from } });
  const flag = (name, to) => ({ kind: "flag", name, to }), size = to => ({ kind: "size", to }), swap = (a, b) => ({ kind: "swap", a, b });
  const compare = (left, right) => ({ kind: "compare", left: { cell: left }, right });
  const up = v => `«${v}++¦++${v}¦${v} = ${v} + 1¦${v} += 1¦${v} = 1 + ${v}»`, down = v => `«${v}--¦--${v}¦${v} = ${v} - 1¦${v} -= 1»`;
  const right = (state, want) => { const got = read(state, want.length); return got.filter((v, i) => v === want[i]).length; };
  const some = (roll, least = 4, most = 7) => Array.from({ length: roll(least, most) }, () => roll(1, 99));

globalThis.LodgeTasks = {
  largest: {
    tab: "Largest", min: 2, start: { values: [3, 8, -2, 9, 5] }, frosted: true,
    title: "Find the largest value",
    first: "The windows are frosted over, because a program sees one value at a time. Move i to clear them. What should best remember on the way?",
    begin: () => ({ flags: { i: 0 }, vars: { best: null } }),
    answer: values => values,
    prints: state => state.vars.best ? [state.vars.best.v] : [],
    solved: (state, { values }) => state.vars.best?.v === Math.max(...values) && state.seen.length === values.length && read(state).join() === values.join(),
    roll: roll => { const cold = roll(0, 2) === 0; return some(roll).map(v => cold ? -v : roll(0, 3) ? v : -v); },
    plan(values) {
      const moves = [copy("best", 0)];
      let best = values[0];
      for (let i = 1; i < values.length; i++) {
        moves.push(flag("i", i), compare(i, { name: "best" }));
        if (values[i] > best) { best = values[i]; moves.push(copy("best", i)); }
      }
      return moves;
    },
    nudge(state, values) {
      if (read(state).join() !== values.join()) return "Finding the largest value should not change any window.";
      if (!state.vars.best) return "best is still empty. Which value could it start with?";
      if (state.seen.length < values.length) return "Some windows are still frosted. The largest value could be behind one of them.";
      return "best holds " + state.vars.best.v + ". Is any window bigger than that?";
    },
    win: "That’s the largest! best only ever needed to remember one value.",
    about: "It looks at each window once, so it is O(n) time. It keeps one extra value, so it is O(1) space.",
    code: `int largest(int a[], int n) {
    int best = «a[0]»;
    for (int i = «1¦0»; i < n; i++) {
        if («a[i] > best¦best < a[i]¦a[i] >= best¦best <= a[i]») {
            best = «a[i]»;
        }
    }
    return «best»;
}`,
    tips: ["Starting with 0 goes wrong when every value is negative. Which value is surely in the array?", "best already holds window 0. Which window comes next?", "When should best change?", "Which value is the new best?", "Which variable holds the answer?"]
  },
  reverse: {
    tab: "Reverse", min: 2, start: { values: [8, 3, 0, 5, 9] },
    title: "Reverse the array",
    first: "The last value should come first, and the first value last. Two windows change in every round. Which two do you start with?",
    begin: ({ values }) => ({ flags: { i: 0, j: values.length - 1 }, vars: { temp: null } }),
    dull: values => [...values].reverse().join() === values.join(),
    answer: values => [...values].reverse(),
    plan(values) {
      const moves = [];
      for (let i = 0, j = values.length - 1; i < j; i++, j--) moves.push(
        { kind: "set", to: { name: "temp" }, from: { cell: i } }, { kind: "set", to: { cell: i }, from: { cell: j } }, { kind: "set", to: { cell: j }, from: { name: "temp" } },
        { kind: "flag", name: "i", to: i + 1 }, { kind: "flag", name: "j", to: j - 1 });
      return moves;
    },
    nudge(state, values) {
      const now = LodgeModel.values(state), { i, j } = state.flags;
      if (i > j + 1 && now.join() !== [...values].reverse().join()) return "i and j have crossed and kept going. What happens to a pair that is swapped twice?";
      const ready = now.filter((v, k) => v === values[values.length - 1 - k]).length;
      return ready ? ready + " of " + now.length + " windows are right. Look at the ones in between." : "";
    },
    win: "Reversed! You met in the middle, so each pair was swapped only once.",
    about: "Each value moves once, so it is O(n) time. temp is the only extra space, so it is O(1) space.",
    code: `void reverseArray(int a[], int n) {
    int i = 0;
    int j = «n - 1»;
    while («i < j¦j > i¦i <= j¦j >= i») {
        int temp = «a[i]»;   // save it before it is erased
        a[i] = «a[j]»;
        a[j] = «temp»;
        «i++¦++i¦i = i + 1¦i += 1¦i = 1 + i»;
        «j--¦--j¦j = j - 1¦j -= 1»;
    }
}`,
    tips: ["Windows start at 0. What is the number of the last one?", "Stop when the two flags meet.", "The next line writes on window i. What has to be saved first?", "Which window has the value that belongs here?", "a[i] has already changed. Where is its old value?", "i moves towards the middle.", "j moves towards the middle too."]
  },
  rotate: {
    tab: "Rotate", min: 2, start: { values: [8, 3, 0, 5, 9] },
    title: "Rotate left by one",
    first: "Every value moves one window to the left, and the first value goes to the end. Which value is in danger first?",
    begin: () => ({ flags: { i: 0 }, vars: { temp: null } }),
    dull: values => new Set(values).size < 2,
    answer: values => [...values.slice(1), values[0]],
    lost: "Another window still needs it. What could have held it?",
    plan(values) {
      const moves = [copy("temp", 0)], n = values.length;
      for (let i = 0; i < n - 1; i++) moves.push(copy(i, i + 1), flag("i", i + 1));
      return [...moves, copy(n - 1, "temp")];
    },
    nudge(state, values) {
      const want = [...values.slice(1), values[0]];
      return right(state, want) === want.length - 1 && read(state).at(-1) !== want.at(-1) ? "Almost. What belongs in the last window?" : right(state, want) + " of " + want.length + " windows are right.";
    },
    win: "Rotated! One value waited in temp while all the others moved.",
    about: "Every value moves once, so it is O(n) time. Only temp is extra, so it is O(1) space.",
    code: `void rotateLeft(int a[], int n) {
    int temp = «a[0]»;   // save it before it is erased
    for (int i = 0; «i < n - 1¦n - 1 > i¦i <= n - 2¦i + 1 < n¦i != n - 1»; i++) {
        a[i] = «a[i + 1]¦a[1 + i]»;
    }
    «a[n - 1]» = «temp»;
}`,
    tips: ["Which value is erased by the first copy?", "The loop reads window i + 1. What is the last i that is still safe?", "Which window has the value that belongs in window i?", "Where should the first value end up?", "Where has the first value been waiting?"]
  },
  insert: {
    tab: "Insert", min: 1, max: 7, start: { values: [8, 3, 5, 9], k: 1, x: 4, full: false }, sized: true, returns: true, given: ["k"],
    title: "Insert a value at k",
    first: "Put x into window k without losing anything. The values from k onwards have to make room. Which one can move first?",
    begin: ({ values, k, x, full }) => ({ cap: full ? values.length : Math.min(8, values.length + 2), flags: { i: k, k }, vars: { x: { v: x, id: "x" } } }),
    answer: (values, { k, x, full }) => full ? values : [...values.slice(0, k), x, ...values.slice(k)],
    solved: (state, { values, k, x, full }) => read(state).join() === (full ? values : [...values.slice(0, k), x, ...values.slice(k)]).join() && (!full || state.returned),
    lost: "Nothing else holds it. From which end is it safe to start?",
    plan(values, { k, full }) {
      if (full) return [{ kind: "return" }];
      const moves = [flag("i", values.length)];
      for (let i = values.length; i > k; i--) moves.push(copy(i, i - 1), flag("i", i - 1));
      return [...moves, copy(k, "x"), size(values.length + 1)];
    },
    nudge(state, values, { k, x, full }) {
      if (full) return "Look at Size and Capacity. There is no spare window. What can the function do now?";
      if (state.returned) return "The function returned too early. There was still room for x.";
      const want = [...values.slice(0, k), x, ...values.slice(k)];
      return right(state, want) === want.length ? "Every value is in place, but n still says " + state.n + "." : right(state, want) + " of " + want.length + " windows are right.";
    },
    win: ({ full }) => full ? "Right. The lodge is full, so a safe function changes nothing and returns." : "Inserted! Starting from the end kept every value safe.",
    about: "In the worst case every value moves, so it is O(n) time. It needs no second array, so it is O(1) space.",
    code: `int insertAt(int a[], int n, int capacity, int k, int x) {
    if («n == capacity¦capacity == n¦n >= capacity¦capacity <= n») return n;   // no room
    for (int i = «n»; «i > k¦k < i¦i >= k + 1¦i != k»; i--) {
        a[i] = «a[i - 1]»;
    }
    a[k] = «x»;
    ${up("n")};
    return n;
}`,
    tips: ["When is there no spare window left?", "Start at the first spare window. What is its number?", "Stop when window k is free.", "Each value moves one window to the right. Where does it come from?", "What belongs in window k?", "The array has one more value now."]
  },
  remove: {
    tab: "Delete", min: 2, start: { values: [8, 3, 0, 5, 9], k: 1 }, sized: true, given: ["k"],
    title: "Delete the value at k",
    first: "Close the gap at window k and keep the order. An array can’t remove a window, so what has to change at the end?",
    begin: ({ values, k }) => ({ flags: { i: k, k } }),
    answer: (values, { k }) => values.filter((_, i) => i !== k),
    needed: (id, { k }) => id !== "s" + k,
    lost: "Nothing else holds it. From which end is it safe to start?",
    plan(values, { k }) {
      const moves = [], n = values.length;
      for (let i = k; i < n - 1; i++) moves.push(copy(i, i + 1), flag("i", i + 1));
      return [...moves, size(n - 1)];
    },
    nudge(state, values, { k }) {
      const want = values.filter((_, i) => i !== k), ok = right(state, want);
      return ok === want.length ? "The values are right, but n still says " + state.n + ". How many are left?" : ok + " of " + want.length + " windows are right.";
    },
    win: "Deleted! The old value is still in the last window, but n no longer counts it.",
    about: "Every value after k moves once, so it is O(n) time. It needs no extra space, so it is O(1) space.",
    code: `int deleteAt(int a[], int n, int k) {
    for (int i = «k»; «i < n - 1¦n - 1 > i¦i <= n - 2¦i + 1 < n¦i != n - 1»; i++) {
        a[i] = «a[i + 1]¦a[1 + i]»;
    }
    ${down("n")};
    return n;
}`,
    tips: ["Which window is the first to change?", "The loop reads window i + 1. What is the last i that is still safe?", "Each value moves one window to the left. Where does it come from?", "The array has one value less now."]
  },
  zeros: {
    tab: "Move zeros", min: 2, start: { values: [0, 3, 0, 5, 9] }, swaps: true,
    title: "Move the zeros to the end",
    first: "The other values must keep their order. Let i look at every window. What should j remember?",
    begin: () => ({ flags: { i: 0, j: 0 }, vars: { temp: null } }),
    dull: values => LodgeTasks.zeros.answer(values).join() === values.join(),
    answer: values => [...values.filter(v => v !== 0), ...values.filter(v => v === 0)],
    needed: (id, { values }) => values[+id.slice(1)] !== 0,
    roll: roll => some(roll).map(v => roll(0, 2) ? v : 0),
    plan(values) {
      const moves = [], now = [...values];
      let j = 0;
      now.forEach((_, i) => {
        if (i) moves.push(flag("i", i));
        moves.push(compare(i, { value: 0 }));
        if (now[i] === 0) return;
        if (i !== j) { moves.push(swap(i, j)); [now[i], now[j]] = [now[j], now[i]]; }
        moves.push(flag("j", ++j));
      });
      return moves;
    },
    nudge(state, values) {
      const got = read(state), kept = values.filter(v => v !== 0);
      if (got.filter(v => v !== 0).join() !== kept.join()) return "The values that aren’t zero should stay in their old order: " + kept.join(", ") + ".";
      return "A zero still has another value after it.";
    },
    win: "All the zeros are at the end, and the rest kept their order!",
    about: "i passes each window once, so it is O(n) time. The swaps happen in the same array, so it is O(1) space.",
    code: `void moveZeros(int a[], int n) {
    int j = 0;                      // the next place for a value
    for (int i = 0; i < n; i++) {
        if («a[i] != 0¦0 != a[i]¦a[i]») {
            swap(a[i], «a[j]»);   // your three temp lines in one
            ${up("j")};
        }
    }
}`,
    tips: ["Which values should move to the front?", "Which flag marks the next free place?", "That place is filled now."]
  },
  unique: {
    tab: "Duplicates", min: 2, start: { values: [3, 3, 5, 8, 8] }, sized: true,
    title: "Remove the duplicates",
    first: "The array is sorted, so equal values stand together. Keep one of each at the front. j marks the last one you kept.",
    begin: () => ({ flags: { i: 1, j: 0 } }),
    dull: values => new Set(values).size === values.length,
    answer: values => [...new Set(values)],
    // Losing one of two equal values is the point here. Losing the last one is a mistake.
    needed: (id, { values }, state) => ![...state.cells, ...Object.values(state.vars)].some(c => c && c.v === values[+id.slice(1)]),
    roll: roll => { const pool = [...new Set(some(roll, 3, 4))]; return Array.from({ length: roll(5, 7) }, () => pool[roll(0, pool.length - 1)]).sort((a, b) => a - b); },
    wrong: values => values.some((v, i) => i && v < values[i - 1]) ? "This task needs a sorted array, smallest first." : "",
    grow: values => values.at(-1),
    plan(values) {
      const moves = [], now = [...values];
      let j = 0;
      for (let i = 1; i < now.length; i++) {
        if (i > 1) moves.push(flag("i", i));
        moves.push(compare(i, { cell: j }));
        if (now[i] === now[j]) continue;
        moves.push(flag("j", ++j));
        if (i !== j) { moves.push(copy(j, i)); now[j] = now[i]; }
      }
      return j + 1 === now.length ? moves : [...moves, size(j + 1)];
    },
    nudge(state, values) {
      const want = [...new Set(values)], ok = right(state, want);
      return ok === want.length ? "The front is right, but n still says " + state.n + ". How many different values are there?" : ok + " of " + want.length + " different values are in place.";
    },
    win: "One of each! The rest is still in memory, but n no longer counts it.",
    about: "i passes each window once, so it is O(n) time. It works in the same array, so it is O(1) space.",
    code: `int removeDuplicates(int a[], int n) {
    if (n == 0) return 0;
    int j = 0;                      // the last value we kept
    for (int i = 1; i < n; i++) {
        if («a[i] != a[j]¦a[j] != a[i]¦a[i] > a[j]¦a[j] < a[i]») {
            ${up("j")};
            a[j] = «a[i]»;
        }
    }
    n = «j + 1¦1 + j»;
    return n;
}`,
    tips: ["i has found something new when it differs from the last value you kept. Which window holds that one?", "Make room for one more value.", "Which value did i just find?", "j is an index and starts at 0. How many values is that?"]
  },
  flags3: {
    tab: "0s 1s 2s", min: 2, start: { values: [2, 0, 1, 2, 0, 1] }, swaps: true,
    title: "Sort the 0s, 1s and 2s",
    first: "0s go to the front and 2s to the end. mid looks at a value, low waits for the next 0, and high waits for the next 2.",
    begin: ({ values }) => ({ flags: { low: 0, mid: 0, high: values.length - 1 }, vars: { temp: null } }),
    dull: values => [...values].sort().join() === values.join(),
    answer: values => [...values].sort((a, b) => a - b),
    roll: roll => Array.from({ length: roll(5, 8) }, () => roll(0, 2)),
    wrong: values => values.some(v => v < 0 || v > 2) ? "Use only 0, 1 and 2 in this task." : "",
    grow: () => 1,
    plan(values) {
      const moves = [], now = [...values];
      let low = 0, mid = 0, high = now.length - 1;
      const trade = (a, b) => { if (a !== b) moves.push(swap(a, b)); [now[a], now[b]] = [now[b], now[a]]; };
      while (mid <= high) {
        moves.push(compare(mid, { value: 1 }));
        if (now[mid] === 0) { trade(mid, low); moves.push(flag("low", ++low), flag("mid", ++mid)); }
        else if (now[mid] === 1) moves.push(flag("mid", ++mid));
        else { trade(mid, high); moves.push(flag("high", --high)); }
      }
      return moves;
    },
    nudge(state, values) {
      const got = read(state), count = list => [0, 1, 2].map(v => list.filter(x => x === v).length).join();
      if (count(got) !== count(values)) return "The number of 0s, 1s and 2s has changed. Which copy replaced one of them?";
      const { mid, high } = state.flags;
      return mid <= high ? "mid hasn’t passed high yet, so some values were never looked at." : "One value slipped past. After a swap with high, did mid look at the value that arrived?";
    },
    win: "Sorted with three flags and one pass!",
    about: "Every step moves mid or high, so it is O(n) time. It only swaps inside the array, so it is O(1) space.",
    code: `void sortColors(int a[], int n) {
    int low = 0, mid = 0;
    int high = n - 1;
    while («mid <= high¦high >= mid») {
        if (a[mid] == 0) {
            swap(a[mid], «a[low]»);
            low++;
            ${up("mid")};
        } else if (a[mid] == «1») {
            ${up("mid")};
        } else {
            swap(a[mid], «a[high]»);
            ${down("high")};   // mid stays where it is
        }
    }
}`,
    tips: ["The value under high still has to be looked at.", "Which flag waits for the next 0?", "Window mid is finished here. What moves?", "Which value is already in the right part?", "Nothing to swap here. What moves?", "Which flag waits for the next 2?", "That 2 is in its final place. Which flag moves, and in which direction?"]
  }
};
})();
