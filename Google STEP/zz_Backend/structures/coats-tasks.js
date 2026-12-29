// The hash table tasks, in order. The fields are the same as in snowman-tasks.js.
(() => {
  const M = CoatModel;
  const flag = to => ({ kind: "flag", to }), RETURN = value => ({ kind: "return", value });
  const small = n => /^-?\d{1,2}$/.test(n), numbers = text => text.split(/[\s,]+/).filter(Boolean);
  const ok = text => ({ setup: { text } }), no = error => ({ error });
  const inc = v => `«${v}++¦++${v}¦${v} = ${v} + 1¦${v} += 1»`;
  const has = (q, k) => `${q}.count(${k})¦${q}.count(${k}) == 1¦${q}.count(${k}) > 0¦${q}.count(${k}) != 0¦${q}.find(${k}) != ${q}.end()¦${q}.count(${k}) >= 1`;

  const calls = text => text.split(",").map(part => { const [does, v] = part.trim().toLowerCase().split(/\s+/); return { does, v: +v }; });
  const words = text => text.split("/").map(w => w.trim());
  // Numbers, then one more number after a slash.
  const split = text => { const [list, last] = text.split("/"); return { list: numbers(list).map(Number), last: Number(last) }; };
  function readSplit(text, name, most = 99) {
    const [list = "", last = "", more] = text.split("/"), nums = numbers(list);
    if (more !== undefined || !small(last.trim())) return no("Write the numbers, then / and " + name + ", like 5, 3, 8 / 10");
    if (nums.length < 2 || nums.length > 7 || !nums.every(n => small(n) && Math.abs(n) <= most)) return no("Use 2 to 7 whole numbers from -" + most + " to " + most + ".");
    return ok(nums.map(Number).join(", ") + " / " + Number(last));
  }
  const anagram = ([s, t]) => [...s].sort().join() === [...t].sort().join();
  const pairs = ({ list, last }) => list.some((v, j) => list.some((w, k) => k > j && v + w === last));
  const longest = list => { const st = new Set(list); let best = 0; for (const x of st) if (!st.has(x - 1)) { let n = 1; while (st.has(x + n)) n++; best = Math.max(best, n); } return best; };
  const subarrays = ({ list, last }) => list.reduce((n, _, j) => { let sum = 0; for (let k = j; k < list.length; k++) if ((sum += list[k]) === last) n++; return n; }, 0);
  const tallies = s => Object.fromEntries(s.hooks.flat().map(c => [c.key, c.value]));

globalThis.CoatTasks = {
  build: {
    tab: "Build one", start: { text: "insert 12, insert 5, insert 7, find 7, erase 12, find 12" },
    title: "Build a hash table",
    lead: "Do the yellow call. You work out the hook.\nTwo coats may share one hook.",
    first: "A key belongs on hook key % 5, which is the remainder after dividing by 5. Hang coat 12 first. Which hook is that?",
    own: "Calls, like insert 5, find 5, erase 5",
    read(text) {
      const parts = text.split(",").map(p => p.trim().toLowerCase().replace(/\s+/g, " ")).filter(Boolean);
      if (parts.length < 2 || parts.length > 7) return no("Use 2 to 7 calls, with a comma between them.");
      const bad = parts.find(p => !/^(insert|find|erase) \d{1,2}$/.test(p));
      return bad ? no("“" + bad + "” isn’t a call here. Use insert, find or erase with a key from 0 to 99.") : ok(calls(parts.join(",")).map(c => c.does + " " + c.v).join(", "));
    },
    roll(rand) {
      const a = rand(1, 40), keys = [a, a + 5 * rand(1, 6), rand(1, 60), a + 5 * rand(7, 9)], list = keys.slice(0, 3).map(k => "insert " + k);
      for (let j = rand(2, 4); j > 0; j--) list.push(["find", "erase", "find"][rand(0, 2)] + " " + keys[rand(0, 3)]);
      return list.join(", ");
    },
    begin: ({ text }) => M.make({ mode: "set", cards: calls(text) }),
    buttons: [{ text: "return;", op: () => ({ kind: "skip" }) }],
    out: s => s.ans,
    solved: (s, { text }) => {
      const st = new Set(), want = [];
      for (const c of calls(text)) if (c.does === "insert") st.add(c.v); else if (c.does === "erase") st.delete(c.v); else want.push(st.has(c.v));
      return s.at === s.cards.length && s.ans.join() === want.join() && s.hooks.flat().length === st.size && s.hooks.every((h, j) => h.every(c => M.hookOf(c.key) === j && st.has(c.key)));
    },
    plan({ text }) {
      const room = Array.from({ length: M.HOOKS }, () => []), moves = [];
      calls(text).forEach((c, card) => {
        const hook = M.hookOf(c.v), j = room[hook].indexOf(c.v);
        if (c.does === "find") moves.push({ kind: "place", card, hook });
        else if (c.does === "insert" ? j >= 0 : j < 0) moves.push({ kind: "skip" });
        else if (c.does === "insert") { room[hook].push(c.v); moves.push({ kind: "place", card, hook }); }
        else { room[hook].splice(j, 1); moves.push({ kind: "remove", hook, j }); }
      });
      return moves;
    },
    nudge(s) {
      for (const [j, h] of s.hooks.entries()) for (const c of h) if (M.hookOf(c.key) !== j) return "Coat " + c.key + " hangs on hook " + j + ". Is " + c.key + " % 5 really " + j + "?";
      return s.at < s.cards.length ? "The yellow call is still waiting." : "One of the calls gave a different result. Look for a wrong hook or a coat that hangs there twice.";
    },
    win: "Your own hash table! Every call went straight to one hook.",
    about: "With few coats on each hook, every call is O(1) time on average. If all the coats share one hook, it is O(n). So a real table adds more hooks when it gets full.",
    code: `class MySet {
    list<int> hooks[5];
    int hookOf(int key) {
        return «key % 5»;        // keys are 0 or more
    }
public:
    bool find(int key) {
        for (int k : hooks[hookOf(key)]) {
            if («k == key¦key == k») return true;
        }
        return «false¦0»;
    }
    void insert(int key) {
        if («find(key)¦find(key) == true») return;  // no copies
        hooks[«hookOf(key)¦key % 5»].push_back(key);
    }
    void erase(int key) {
        hooks[«hookOf(key)¦key % 5»].remove(key);
    }
};`,
    tips: ["There are 5 hooks, from 0 to 4. Which sign gives the remainder?", "k is a coat on this hook. When have you found the right one?", "You looked at every coat on the hook. What is the answer now?", "When does insert have nothing to do?", "Which hook does this key belong on?", "Look on the same hook where insert put it."]
  },
  anagram: {
    tab: "Anagram", start: { text: "STAR / RATS" },
    title: "Are the words anagrams?",
    lead: "Cards of s count up, and cards of t count down.\nThe right hook lights up by itself.",
    first: "Two words are anagrams when they use the same letters. Drag the letters at i to the hooks: s adds 1, and t takes 1 away. What should every pocket say at the end?",
    own: "Two words: s / t",
    read(text) {
      const w = words(text);
      return w.length === 2 && w.every(x => /^[a-z]{1,6}$/i.test(x)) ? ok(w.map(x => x.toUpperCase()).join(" / ")) : no("Write two words with 1 to 6 letters, like STAR / RATS");
    },
    roll(rand) {
      const yes = ["NOTE / TONE", "ARM / RAM", "LEAF / FLEA", "STONE / NOTES", "TEA / EAT", "SNOW / OWNS"], wrong = ["CAT / CAR", "SLED / DEAL", "BOOT / BOTH", "SKI / SKIS", "TOO / TOT", "HAT / HATS"];
      return rand(0, 2) ? yes[rand(0, 5)] : wrong[rand(0, 5)];
    },
    begin: ({ text }) => M.make({ mode: "count", cards: words(text).flatMap((w, row) => [...w].map((v, col) => ({ v, row, col }))) }),
    buttons: [{ text: "return true;", op: () => RETURN(true) }, { text: "return false;", op: () => RETURN(false) }],
    out: s => s.returned === null ? [] : [s.returned],
    solved: (s, { text }) => s.returned === anagram(words(text)) && !CoatTasks.anagram.reason(s, text),
    // Why the answer was only a guess, or "" when the pockets prove it.
    reason(s, text) {
      const [a, b] = words(text);
      if (a.length !== b.length) return s.returned === false ? "" : "Compare the lengths of the two words first.";
      if (s.cards.some(c => !c.used)) return "Some letters haven’t been counted yet.";
      if (s.cards.some(c => c.used > 1)) return "A letter was counted more than once.";
      return s.i < a.length ? "i hasn’t passed all the letters yet." : "";
    },
    plan({ text }) {
      const [a, b] = words(text);
      if (a.length !== b.length) return [RETURN(false)];
      return [...[...a].flatMap((_, j) => [{ kind: "tally", card: j }, { kind: "tally", card: a.length + j }, flag(j + 1)]), RETURN(anagram([a, b]))];
    },
    nudge(s, { text }) {
      if (s.returned === null) return "The function hasn’t returned an answer.";
      return CoatTasks.anagram.reason(s, text) || "Look at the pockets again. What does a number other than 0 mean?";
    },
    win: "Right, and the pockets prove it! Every 0 is a letter that both words use equally often.",
    about: "Each letter is one step, so it is O(n) time. There are only 26 letters, so the table stays small: O(1) space.",
    code: `bool isAnagram(string s, string t) {
    if («s.size() != t.size()¦t.size() != s.size()») return false;
    unordered_map<char, int> count;
    for (int i = 0; i < s.size(); i++) {
        «count[s[i]]++¦++count[s[i]]¦count[s[i]] += 1»;
        «count[t[i]]--¦--count[t[i]]¦count[t[i]] -= 1»;
    }
    for (auto p : count) {       // p.second is the value
        if («p.second != 0¦0 != p.second¦p.second») return false;
    }
    return «true¦1»;
}`,
    tips: ["When can you answer without counting anything?", "The letter of s adds 1. A missing coat starts at 0.", "The letter of t takes 1 away.", "Which pockets prove that the words are different?", "Every pocket said 0. What does that mean?"]
  },
  two: {
    tab: "Two sum", start: { text: "5, 3, 8, 7 / 10" },
    title: "Two numbers that make a sum",
    first: "Return the indexes of two different cards that add up to target. The board shows what a[i] needs. Is that coat already in the room? The key is the number, and the pocket keeps its index.",
    own: "Numbers / target", read: text => readSplit(text, "the target"),
    roll(rand) { const list = Array.from({ length: rand(4, 6) }, () => rand(1, 20)), b = rand(1, list.length - 1), a = rand(0, b - 1); return list.join(", ") + " / " + (rand(0, 4) ? list[a] + list[b] : rand(30, 60)); },
    begin({ text }) { const { list, last } = split(text); return M.make({ mode: "two", cards: list.map(v => ({ v })), target: last }); },
    buttons: [{ text: "mp.count(need);", op: () => ({ kind: "ask" }) }, { text: "return {mp[need], i};", op: () => ({ kind: "pair" }) }, { text: "return {};", op: () => RETURN([]) }],
    out: s => s.returned === null ? [] : s.returned.length ? s.returned : ["{}"],
    solved(s, { text }) {
      if (!s.returned) return false;
      const { list, last } = split(text), [a, b] = s.returned;
      return s.returned.length ? a !== b && list[a] + list[b] === last : !pairs(split(text)) && s.i === list.length;
    },
    plan({ text }) {
      const { list, last } = split(text), seen = new Set(), moves = [];
      for (let i = 0; i < list.length; i++) {
        moves.push({ kind: "ask" });
        if (seen.has(last - list[i])) return [...moves, { kind: "pair" }];
        seen.add(list[i]);
        moves.push({ kind: "keep", card: i }, flag(i + 1));
      }
      return [...moves, RETURN([])];
    },
    nudge(s, { text }) {
      if (!s.returned) return "The function hasn’t returned an answer.";
      const { list, last } = split(text), [a, b] = s.returned;
      if (s.returned.length) return a === b ? "Both indexes are the same card." : "Cards " + a + " and " + b + " add up to " + (list[a] + list[b]) + ", not " + last + ".";
      return pairs(split(text)) ? "There is a pair. Look for it again." : "i hasn’t passed every card, so you can’t be sure yet.";
    },
    win: "Found in one trip! You asked the room instead of trying every pair.",
    about: "Each card needs one look and one coat, so it is O(n) time on average and O(n) space. Trying every pair would be O(n²).",
    code: `vector<int> twoSum(vector<int> a, int target) {
    unordered_map<int, int> mp;  // number, then its index
    for (int i = 0; i < a.size(); i++) {
        int need = «target - a[i]»;
        if («${has("mp", "need")}») {
            return {«mp[need]», i};
        }
        «mp[a[i]] = i»;
    }
    return {};
}`,
    tips: ["a[i] + need has to be target.", "How do you ask if a key is there without adding it?", "What does the pocket of coat need hold?", "It wasn’t there. What should later cards be able to find?"]
  },
  run: {
    tab: "Longest run", start: { text: "100, 4, 200, 1, 3, 2" },
    title: "Find the longest run",
    lead: "A run is numbers in a row, like 1, 2, 3.\nAll the coats are already in the room.",
    first: "How long is the longest run? Look at a[i]. If it starts a run, put its card on the length board, and then add the next coats. How can you see that it isn’t a start?",
    own: "Your numbers", read(text) { const n = numbers(text); return n.length >= 2 && n.length <= 7 && n.every(x => /^-?\d{1,3}$/.test(x)) ? ok(n.map(Number).join(", ")) : no("Use 2 to 7 whole numbers from -999 to 999."); },
    roll(rand) { const a = rand(1, 30), n = rand(2, 4), list = [...Array.from({ length: n }, (_, j) => a + j), ...Array.from({ length: 6 - n }, () => rand(1, 60))]; return list.map(v => [rand(0, 999), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]).join(", "); },
    begin({ text }) { const list = numbers(text).map(Number); return M.make({ mode: "run", cards: list.map(v => ({ v })), coats: [...new Set(list)].map(key => ({ key })), length: 0, best: 0 }); },
    buttons: [{ text: "best = max(best, length);", op: () => ({ kind: "best" }) }],
    out: s => s.best ? [s.best] : [],
    solved: (s, { text }) => s.i === s.cards.length && s.best === longest(numbers(text).map(Number)),
    plan({ text }) {
      const list = numbers(text).map(Number), st = new Set(list), moves = [];
      list.forEach((x, i) => {
        if (!st.has(x - 1)) {
          moves.push({ kind: "start", card: i });
          for (let n = 1; st.has(x + n); n++) moves.push({ kind: "step", key: x + n });
          moves.push({ kind: "best" });
        }
        moves.push(flag(i + 1));
      });
      return moves;
    },
    nudge: s => s.i < s.cards.length ? "Some cards are still waiting. A later one could start a longer run." : s.best ? "There is a longer run. Did you count one without saving it in best?" : "best is still 0. Did you save a length?",
    win: "Right! Each run was counted only once, from its first number.",
    about: "It looks like a loop in a loop, but every coat is counted in only one run. So it is O(n) time on average and O(n) space.",
    code: `int longestRun(vector<int> a) {
    unordered_set<int> st(a.begin(), a.end());
    int best = 0;
    for (int i = 0; i < a.size(); i++) {
        int x = a[i];
        if («${has("st", "x - 1")}») continue;   // not a start
        int length = 1;
        while («${has("st", "x + length")}») {
            ${inc("length")};
        }
        best = «max(best, length)¦max(length, best)»;
    }
    return best;
}`,
    tips: ["Which number in the room proves that x isn’t the start?", "The run has length numbers so far. Which one comes next?", "One more number belongs to the run.", "Keep the bigger one of the two."]
  },
  sums: {
    tab: "Sum k", start: { text: "2, 1, -3, 3 / 3" },
    title: "Count the parts with sum k",
    lead: "A part is one or more cards in a row.\nThe keys are running totals.",
    first: "sum is the total so far. If an older total was exactly sum - k, the cards after it add up to k. Coat 0 is there from the start, for parts that begin at card 0. Add a[i] to sum first.",
    own: "Numbers / k", read: text => readSplit(text, "k", 20),
    roll(rand) { return Array.from({ length: rand(4, 5) }, () => rand(-3, 5)).join(", ") + " / " + rand(1, 5); },
    begin({ text }) { const { list, last } = split(text); return M.make({ mode: "sum", cards: list.map(v => ({ v })), coats: [{ key: 0, value: 1 }], k: last, sum: 0, total: 0 }); },
    buttons: [{ text: "mp[sum]++;", op: () => ({ kind: "bump" }) }],
    out: s => [s.total],
    solved: (s, { text }) => s.i === s.cards.length && s.total === subarrays(split(text)) && s.sum === split(text).list.reduce((a, b) => a + b),
    plan({ text }) {
      const { list, last } = split(text), seen = new Set([0]), moves = [];
      let sum = 0;
      list.forEach((v, i) => {
        sum += v;
        moves.push({ kind: "add", card: i });
        if (seen.has(sum - last)) moves.push({ kind: "gain", key: sum - last });
        seen.add(sum);
        moves.push({ kind: "bump" }, flag(i + 1));
      });
      return moves;
    },
    nudge(s, { text }) {
      const { list } = split(text), upto = n => list.slice(0, n).reduce((a, b) => a + b, 0);
      if (s.sum !== upto(s.i) && s.sum !== upto(s.i + 1)) return "sum should be " + upto(s.i) + " after the cards that i has passed.";
      if (s.i < s.cards.length) return "Some cards are still waiting.";
      const want = { 0: 1 };
      list.forEach((_, j) => { want[upto(j + 1)] = (want[upto(j + 1)] || 0) + 1; });
      const have = tallies(s);
      if (Object.keys(want).some(key => want[key] !== have[key])) return "A pocket is wrong. Each total should be counted once for every card.";
      return "ans isn’t right. For each card, look for coat sum - k before you count the new total.";
    },
    win: "Every part is counted, and you never added one up twice!",
    about: "Each card needs one look and one coat, so it is O(n) time on average and O(n) space. Adding up every part would be O(n²).",
    code: `int countParts(vector<int> a, int k) {
    unordered_map<int, int> mp;  // total, then how often
    mp[0] = 1;
    int sum = 0, ans = 0;
    for (int i = 0; i < a.size(); i++) {
        «sum += a[i]¦sum = sum + a[i]¦sum = a[i] + sum»;
        if («${has("mp", "sum - k")}») {
            ans += «mp[sum - k]»;
        }
        «mp[sum]++¦++mp[sum]¦mp[sum] += 1»;
    }
    return ans;
}`,
    tips: ["The total grows by the card at i.", "Which older total leaves exactly k?", "That total may have come more than once. Where is that written?", "Remember this total for later cards."]
  }
};
})();
