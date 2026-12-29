// The queue tasks, in order. The fields are the same as in snowman-tasks.js.
//   chair: the word on the lift.   calls: true when the cards are calls to a class, so there is no flag i.
(() => {
  const M = LiftModel, CAP = 4;
  const flag = to => ({ kind: "flag", to }), push = card => ({ kind: "push", card }), POP = { kind: "pop" }, BACK = { kind: "popBack" }, TAKE = { kind: "take" };
  const small = n => /^-?\d{1,2}$/.test(n), numbers = text => text.split(/[\s,]+/).filter(Boolean);
  const ok = text => ({ setup: { text } }), no = error => ({ error });
  const inc = v => `«${v}++¦++${v}¦${v} = ${v} + 1¦${v} += 1»`, dec = v => `«${v}--¦--${v}¦${v} = ${v} - 1¦${v} -= 1»`;
  const EMPTY = q => `${q}.empty()¦${q}.size() == 0¦0 == ${q}.size()¦${q}.empty() == true`, FILLED = q => `!${q}.empty()¦${q}.size() > 0¦${q}.size() != 0¦0 < ${q}.size()¦${q}.empty() == false`;

  // Calls such as "push 5, pop"
  const calls = text => text.split(",").map(part => {
    const [does, v] = part.trim().toLowerCase().split(/\s+/);
    return does === "push" ? { does, v: +v } : { does };
  });
  function readCalls(text) {
    const parts = text.split(",").map(p => p.trim().toLowerCase().replace(/\s+/g, " ")).filter(Boolean);
    if (parts.length < 2 || parts.length > 7) return no("Use 2 to 7 calls, with a comma between them.");
    const bad = parts.find(p => p !== "pop" && !(p.startsWith("push ") && small(p.slice(5))));
    return bad ? no("“" + bad + "” isn’t a call here. Use push 5 or pop.") : ok(parts.join(", "));
  }
  // Letters
  const first = word => [...word].find(c => word.indexOf(c) === word.lastIndexOf(c)) || "-";
  const tally = word => { const t = {}; for (const c of word) t[c] = (t[c] || 0) + 1; return t; };
  const sameTally = (a, b) => Object.keys({ ...a, ...b }).every(c => a[c] === b[c]);
  // Windows
  const split = text => { const [list, k] = text.split("/"); return { list: numbers(list).map(Number), k: Number(k) }; };
  const largest = ({ list, k }) => list.slice(k - 1).map((_, j) => Math.max(...list.slice(j, j + k)));

globalThis.LiftTasks = {
  build: {
    tab: "Build one", calls: true, start: { text: "push 5, push 8, pop, push 2, push 7, push 4" },
    title: "Build a queue from an array",
    lead: "Write into the ring, move the flags and change count.\nThe line follows the ring.",
    first: "Do the yellow call. front marks who leaves next, and back marks the next free place. What are the three steps of a push?",
    own: "Calls, like push 5, pop", read: readCalls,
    roll: rand => Array.from({ length: rand(5, 7) }, (_, i) => i < 2 || rand(0, 2) ? "push " + rand(1, 99) : "pop").join(", "),
    begin: ({ text }) => M.make({ cards: calls(text), ring: CAP }),
    buttons: [{ text: "count++;", op: () => ({ kind: "count", by: 1 }) }, { text: "count--;", op: () => ({ kind: "count", by: -1 }) }],
    out: s => s.line.map(p => p.v),
    solved: s => s.at === s.cards.length,
    plan({ text }) {
      const moves = [];
      let f = 0, b = 0, n = 0;
      calls(text).forEach((c, card) => {
        if (c.does === "push" && n < CAP) { moves.push({ kind: "write", card, to: b }, { kind: "turn", name: "back", to: b = (b + 1) % CAP }, { kind: "count", by: 1 }); n++; }
        if (c.does === "pop" && n) { moves.push({ kind: "turn", name: "front", to: f = (f + 1) % CAP }, { kind: "count", by: -1 }); n--; }
      });
      return moves;
    },
    nudge(s) {
      const c = s.cards[s.at], r = s.ring, e = M.expected(s, s.at + 1), was = M.expected(s, s.at), name = c.does === "push" ? "push " + c.v : "pop";
      if (c.does === "push" && r.a[was.back] !== c.v) return "The call " + name + " isn’t written in the right place yet.";
      if (r.back !== e.back) return "Look at back. After " + name + ", does it mark the next free place?";
      if (r.front !== e.front) return "Look at front. After " + name + ", does it mark who leaves next?";
      return "Look at count. How many people are waiting after " + name + "?";
    },
    win: "You built a real queue! The flags go round and round, so no place is wasted.",
    about: "Nobody in the array has to move, so push and pop are O(1) time. When the ring is empty or full, front and back are on the same place. That is why you need count.",
    code: `class MyQueue {
    int a[4];
    int front = 0, back = 0, count = 0;
public:
    void push(int x) {
        if («count == 4¦4 == count¦count >= 4¦count > 3») return;   // full
        «a[back]» = x;
        back = «(back + 1) % 4¦(1 + back) % 4»;
        ${inc("count")};
    }
    void pop() {
        if («count == 0¦0 == count¦count <= 0¦count < 1») return;   // empty
        front = «(front + 1) % 4¦(1 + front) % 4»;
        ${dec("count")};
    }
    int getFront() {
        return «a[front]»;
    }
};`,
    tips: ["The ring has 4 places. When is there no room?", "Which place is free next?", "One step further, but after 3 comes 0. Which sign gives the remainder?", "One more person is waiting.", "When is there nobody to send away?", "It is the same trick as with back.", "One person fewer is waiting.", "Who has waited the longest?"]
  },
  stacks: {
    tab: "Two stacks", calls: true, start: { text: "push 5, push 8, push 2, pop, push 7, pop" }, chair: "pop",
    title: "Make a queue from two stacks",
    lead: "Move the hats between two snowmen.\nEvery move is a line or two of C++.",
    first: "Do the calls in order. New hats go on the snowman called in. pop must send away the oldest hat, but it’s at the bottom. How can the second snowman help?",
    own: "Calls, like push 5, pop",
    read(text) {
      const got = readCalls(text);
      if (got.error) return got;
      let size = 0;
      for (const c of calls(got.setup.text)) if ((size += c.does === "push" ? 1 : -1) < 0) return no("pop needs at least one hat.");
      return /pop/.test(text) ? got : no("Add at least one pop.");
    },
    roll(rand) {
      const list = ["push " + rand(1, 30), "push " + rand(1, 30)];
      let size = 2;
      for (let j = rand(2, 4); j > 0; j--) { const add = !size || !rand(0, 1); size += add ? 1 : -1; list.push(add ? "push " + rand(1, 30) : "pop"); }
      return [...list, size ? "pop" : "push " + rand(1, 30)].join(", ");
    },
    begin: ({ text }) => M.make({ cards: calls(text), piles: true }),
    out: s => s.ans,
    lost(s, who) {
      if (s.cards[s.at]?.does !== "pop") return s.at < s.cards.length ? "The yellow call is a push. It doesn’t send anybody away." : "All the calls are finished. Nobody had to leave.";
      const oldest = [...s.piles.in, ...s.piles.out].reduce((a, b) => b.id < a.id ? b : a);
      return oldest.id === who.id ? "" : oldest.v + " came before " + who.v + ". A queue sends away the oldest one.";
    },
    solved: s => s.at === s.cards.length,
    plan({ text }) {
      const moves = [];
      let a = 0, b = 0;
      calls(text).forEach((c, card) => {
        if (c.does === "push") { moves.push(push(card)); a++; return; }
        if (!b) for (; a; a--, b++) moves.push({ kind: "shift", from: "in", to: "out" });
        moves.push({ kind: "leave", from: "out" });
        b--;
      });
      return moves;
    },
    nudge: s => s.cards[s.at].does === "push" ? "The yellow call is still waiting. Where do new hats go?" : "The yellow call is a pop. Is the oldest hat on top of a pile yet?",
    win: "Two stacks make a queue! Turning the pile over once puts the oldest hat on top.",
    about: "One pop may move many hats, but each hat moves only once. So on average, push and pop are O(1) time.",
    code: `class MyQueue {
    stack<int> in, out;
public:
    void push(int x) {
        «in.push(x)»;
    }
    int pop() {
        if («${EMPTY("out")}») {
            while («${FILLED("in")}») {
                out.push(«in.top()»);
                «in.pop()»;
            }
        }
        int x = out.top();
        «out.pop()»;
        return x;
    }
};`,
    tips: ["Which snowman gets the new hats?", "Hats already on out are older than the ones on in. So when may you move more?", "Move every hat. When do you stop?", "Which hat of in can you reach?", "The hat is on out now. What about in?", "The value is saved in x. What is left to do?"]
  },
  unique: {
    tab: "First unique", start: { text: "SNOWS" }, chair: "pop",
    title: "Find the first unique letter",
    first: "Which letter comes first and never repeats? Put each card in line, one at a time. The board counts the letters for you. When can the person in front not be the answer any more?",
    own: "Your word", read: text => /^[a-z]{1,7}$/i.test(text.trim()) ? ok(text.trim().toUpperCase()) : no("Use one word with 1 to 7 letters."),
    roll: rand => ["LEVEL", "TEETH", "NOON", "SLEDS", "GOGGLE", "ADDED", "SISTER", "PEPPER", "ERASER", "ROTOR", "ABBA"][rand(0, 10)],
    begin: ({ text }) => M.make({ cards: [...text].map(v => ({ v })), src: "s", hidden: true, tally: true }),
    buttons: [{ text: "q.pop();", op: () => POP }, { text: "return q.front();", op: () => ({ kind: "return", front: true }) }, { text: "return '-';", op: () => ({ kind: "return", value: "-" }) }],
    out: s => s.returned === null ? [] : [s.returned],
    lost: (s, who) => s.tally[who.v] > 1 ? "" : who.v + " has come only once so far, so it could still be the answer.",
    solved: (s, { text }) => s.returned === first(text) && s.i === text.length && sameTally(s.tally, tally(text)) && (s.returned !== "-" || !s.line.length),
    plan({ text }) {
      const moves = [], line = [], seen = {};
      [...text].forEach((c, i) => {
        moves.push(push(i));
        line.push(c);
        seen[c] = (seen[c] || 0) + 1;
        while (line.length && seen[line[0]] > 1) { line.shift(); moves.push(POP); }
        moves.push(flag(i + 1));
      });
      return [...moves, line.length ? { kind: "return", front: true } : { kind: "return", value: "-" }];
    },
    nudge(s, { text }) {
      if (s.returned === null) return "The function hasn’t returned an answer.";
      if (s.i < text.length) return "i hasn’t passed every letter. A later one could still change the answer.";
      if (!sameTally(s.tally, tally(text))) return "The counts don’t fit the word. Did every letter join the line once?";
      return s.returned === "-" ? "Somebody is still waiting. What does the board say about them?" : "Look at the board. How often did " + s.returned + " come?";
    },
    win: "Right! The line keeps the letters in order, so the first one that stays is the answer.",
    about: "Every letter joins once and leaves at most once, so it is O(n) time. The line may hold all the letters, so it is O(n) space.",
    code: `char firstUnique(string s) {
    int count[256] = {};         // every count starts at 0
    queue<char> q;
    for (int i = 0; i < s.size(); i++) {
        count[s[i]]++;
        «q.push(s[i])»;
        while (!q.empty() && «count[q.front()] > 1¦count[q.front()] >= 2¦count[q.front()] != 1¦1 < count[q.front()]») {
            «q.pop()»;
        }
    }
    if («${EMPTY("q")}») return '-';
    return «q.front()»;
}`,
    tips: ["What happens to every new letter?", "When can’t the front letter be the answer?", "What happens to a front letter that repeats?", "When does no letter fit?", "Which letter came first and never repeated?"]
  },
  window: {
    tab: "Largest in window", start: { text: "5, 3, 1, 2, 4 / 3" }, chair: "pop_front",
    title: "Largest in every window",
    lead: "This line is a deque, so people can leave\nfrom the front and from the back.",
    first: "Keep the largest value of the window in front. Who has left the window? And who can never be the largest again once a bigger value joins?",
    own: "Numbers / window size",
    read(text) {
      const [list = "", k = "", more] = text.split("/"), nums = numbers(list);
      if (more !== undefined || !/^\s*\d+\s*$/.test(k)) return no("Write the numbers, then / and the window size, like 5, 3, 1, 2 / 3");
      if (nums.length < 2 || nums.length > 7 || !nums.every(small)) return no("Use 2 to 7 whole numbers from -99 to 99.");
      return +k >= 1 && +k <= nums.length ? ok(nums.map(Number).join(", ") + " / " + +k) : no("The window size must be from 1 to " + nums.length + ".");
    },
    roll(rand) { const n = rand(5, 7); return Array.from({ length: n }, () => rand(1, 20)).join(", ") + " / " + rand(2, 4); },
    begin({ text }) { const { list, k } = split(text); return M.make({ cards: list.map(v => ({ v })), k }); },
    buttons: [{ text: "dq.pop_front();", op: () => POP }, { text: "dq.pop_back();", op: () => BACK }],
    out: s => s.ans,
    lost(s, who, op) {
      if (who.id <= s.i - s.k) return "";
      if (op.kind === "popBack" && s.cards[s.i] && s.cards[s.i].v >= who.v && who.id !== s.i) return "";
      if (who.id === s.i) return who.v + " has only just joined, and nobody in line is newer.";
      return who.v + " is still in the window" + (s.cards[s.i] ? ", and the new value " + s.cards[s.i].v + " doesn’t hide it." : ".");
    },
    solved: (s, { text }) => s.i === s.cards.length && s.ans.join() === largest(split(text)).join(),
    plan({ text }) {
      const { list, k } = split(text), dq = [], moves = [];
      list.forEach((v, i) => {
        if (dq.length && dq[0] === i - k) { dq.shift(); moves.push(POP); }
        while (dq.length && list[dq.at(-1)] <= v) { dq.pop(); moves.push(BACK); }
        dq.push(i);
        moves.push(push(i));
        if (i >= k - 1) moves.push(TAKE);
        moves.push(flag(i + 1));
      });
      return moves;
    },
    nudge(s, { text }) {
      const want = largest(split(text)), bad = s.ans.findIndex((v, j) => v !== want[j]);
      if (bad >= 0) return bad < want.length ? "Answer " + (bad + 1) + " isn’t right. Look at cards " + bad + " to " + (bad + s.k - 1) + " again." : "There are too many answers. There are only " + want.length + " windows.";
      if (s.ans.length < Math.min(want.length, s.i - s.k + 1)) return "A window has no answer yet. Who is the largest in it?";
      return "It’s right so far. Some cards are still waiting.";
    },
    win: "Every window is right, and you never searched one!",
    about: "Each value joins once and leaves at most once, so it is O(n) time. The line never holds more than k people, so it is O(k) space.",
    code: `vector<int> maxWindow(vector<int> a, int k) {
    deque<int> dq;               // indexes, not values
    vector<int> ans;
    for (int i = 0; i < a.size(); i++) {
        if (!dq.empty() && «dq.front() == i - k¦dq.front() <= i - k¦i - k == dq.front()¦i - dq.front() == k¦i - dq.front() >= k¦dq.front() < i - k + 1»)
            «dq.pop_front()»;
        while (!dq.empty() && «a[dq.back()] <= a[i]¦a[dq.back()] < a[i]¦a[i] >= a[dq.back()]¦a[i] > a[dq.back()]»)
            «dq.pop_back()»;
        «dq.push_back(i)»;
        if («i >= k - 1¦i + 1 >= k¦i > k - 2¦k - 1 <= i»)
            ans.push_back(«a[dq.front()]»);
    }
    return ans;
}`,
    tips: ["The window ends at i. Which index has just left it?", "From which end does that person leave?", "dq holds indexes. When can the last person never be the largest again?", "From which end does this person leave?", "Every card joins the line. Remember to store the index.", "When has i passed enough cards for a full window?", "The largest is in front. How do you turn its index into a value?"]
  }
};
})();
