// The stack tasks, in order. To add one, add an entry here.
//   A setup is { text }: a word, brackets, numbers or commands. read(text) returns { setup } or { error } for her own input.
//   begin(setup): the starting state.          roll(rand): a random text.
//   solved(state, setup), nudge(state, setup): is it right, and one sentence when it is not. Never give the answer.
//   lost(state, hat): why popping this hat is a mistake, or "".     out(state): what Output shows.
//   plan(setup): the moves of a correct solution.                   buttons: the extra buttons under the message.
//   code: the C++ function, with «answer¦another answer» for each blank. tips has one hint per blank.
(() => {
  const M = SnowModel, PAIR = { ")": "(", "]": "[", "}": "{" }, CAP = 4;
  const flag = to => ({ kind: "flag", to }), push = card => ({ kind: "push", card }), POP = { kind: "pop" }, take = to => ({ kind: "take", to });
  const letters = text => [...text].map(v => ({ v })), numbers = text => text.split(/[\s,]+/).filter(Boolean);
  const popButton = { text: "st.pop();", op: () => POP };
  const inc = v => `«${v}++¦++${v}¦${v} = ${v} + 1¦${v} += 1»`, dec = v => `«${v}--¦--${v}¦${v} = ${v} - 1¦${v} -= 1»`;
  const EMPTY = "st.empty()¦st.size() == 0¦0 == st.size()¦st.empty() == true", FILLED = "!st.empty()¦st.size() > 0¦st.size() != 0¦0 < st.size()¦st.empty() == false";
  const ok = value => ({ setup: { text: value } }), no = error => ({ error });
  const small = n => /^-?\d{1,2}$/.test(n);

  // Commands such as "push 5, pop, min"
  const commands = text => text.split(",").map(part => {
    const [does, v] = part.trim().toLowerCase().split(/\s+/);
    return does === "push" ? { does, v: +v } : { does };
  });
  function readCommands(text, words) {
    const parts = text.split(",").map(p => p.trim().toLowerCase().replace(/\s+/g, " ")).filter(Boolean);
    if (parts.length < 2 || parts.length > 7) return no("Use 2 to 7 commands, with a comma between them.");
    const bad = parts.find(p => !words.includes(p) && !(p.startsWith("push ") && small(p.slice(5))));
    return bad ? no("“" + bad + "” isn’t a command here. Use push 5" + words.map(w => " or " + w).join("") + ".") : ok(parts.join(", "));
  }
  // What a safe stack with CAP slots looks like after the first k commands.
  const built = (cards, k = cards.length) => cards.slice(0, k).reduce((st, c) => c.does === "push" ? st.length < CAP ? [...st, c.v] : st : st.slice(0, -1), []);
  const live = s => s.slots.slice(0, s.top + 1);
  // Brackets: the stack after k cards, or null when a closing bracket has already failed.
  function opened(text, k) {
    const st = [];
    for (const c of text.slice(0, k)) if (!PAIR[c]) st.push(c); else if (st.pop() !== PAIR[c]) return null;
    return st;
  }
  const valid = text => opened(text, text.length)?.length === 0;
  function minimums(cards) {
    const st = [], out = [];
    for (const c of cards) if (c.does === "push") st.push({ v: c.v, min: Math.min(c.v, st.at(-1)?.min ?? c.v) }); else if (c.does === "pop") st.pop(); else out.push(st.at(-1).min);
    return { st, out };
  }
  const greater = list => list.map((v, i) => list.slice(i + 1).find(x => x > v) ?? -1);

globalThis.SnowTasks = {
  build: {
    tab: "Build one", start: { text: "push 5, push 8, pop, push 2, push 7" },
    title: "Build a stack from an array",
    lead: "Write values into the array and move top.\nThe hats follow the array.",
    first: "A stack can be a plain array with one index. Do each card in turn: push or pop, and then move i. top is -1 now. Why not 0?",
    own: "Commands, like push 5, pop", read: text => readCommands(text, ["pop"]),
    roll(rand) {
      const list = Array.from({ length: rand(5, 7) }, () => rand(0, 3) ? "push " + rand(1, 99) : "pop");
      return list.join(", ");
    },
    begin: ({ text }) => M.make({ cards: commands(text), slots: CAP }),
    out: s => live(s).map(v => v ?? "?"),
    solved: (s, { text }) => s.i === s.cards.length && live(s).join() === built(commands(text)).join(),
    plan({ text }) {
      const moves = [];
      let top = -1;
      commands(text).forEach((c, k) => {
        if (c.does === "push" && top < CAP - 1) moves.push({ kind: "top", to: ++top }, { kind: "write", card: k, to: top });
        if (c.does === "pop" && top >= 0) moves.push({ kind: "top", to: --top });
        moves.push(flag(k + 1));
      });
      return moves;
    },
    nudge(s, { text }) {
      const want = built(commands(text), Math.min(s.i, s.cards.length));
      if (s.i < s.cards.length && live(s).join() === want.join()) return "It’s right so far. Some cards are still waiting.";
      if (live(s).includes(null)) return "One hat has no value. top moved there, but nothing was written.";
      return "The pile should have " + want.length + (want.length === 1 ? " hat" : " hats") + " after the cards that i has passed. You have " + live(s).length + ".";
    },
    win: "You built a real stack! It is only an array and one index.",
    about: "push and pop change one slot and one index, so each is O(1) time, however big the stack is.",
    code: `class MyStack {
    int a[4];
    int top = -1;                // no hats yet
public:
    void push(int x) {
        if («top == 3¦3 == top¦top >= 3¦top + 1 == 4¦top == 4 - 1») return;   // full
        ${inc("top")};
        a[top] = «x»;
    }
    void pop() {
        if («top == -1¦-1 == top¦top < 0») return;   // empty
        ${dec("top")};
    }
    int peek() {
        return «a[top]»;
    }
};`,
    tips: ["The array has 4 slots. What is top when the last one is used?", "Make room before you write.", "Which value goes on top?", "What is top when there are no hats?", "The value may stay in the array. What has to move?", "Which slot holds the top hat?"]
  },
  reverse: {
    tab: "Reverse a word", start: { text: "SNOW" },
    title: "Reverse a word",
    first: "Put every letter on the snowman, and then take the hats off again. In which order do they come back?",
    own: "Your word", read: text => /^[a-z]{2,7}$/i.test(text.trim()) ? ok(text.trim().toUpperCase()) : no("Use one word with 2 to 7 letters."),
    roll: rand => ["FROST", "LODGE", "SLED", "CODE", "WINTER", "STACK", "GOOGLE", "ARRAY"][rand(0, 7)],
    begin: ({ text }) => M.make({ cards: letters(text), src: "s" }),
    buttons: [popButton],
    out: s => s.ans,
    lost: (s, hat) => hat.used ? "" : "pop() only throws the hat away. Which call reads the value first?",
    solved: (s, { text }) => s.ans.join("") === [...text].reverse().join(""),
    plan: ({ text }) => [...[...text].flatMap((_, i) => [push(i), flag(i + 1)]), ...[...text].flatMap(() => [take(), POP])],
    nudge(s, { text }) {
      const want = [...text].reverse().join(""), got = s.ans.join("");
      if (!got) return "ans is still empty. How do you read the top hat?";
      return want.startsWith(got) ? "The first letters are right. Is anything still in the pile?" : "ans says " + got + ". The first letter should be the last one of the word.";
    },
    win: "Reversed! The last letter in was the first one out.",
    about: "Every letter is pushed once and popped once, so it is O(n) time. The stack holds all the letters, so it is O(n) space.",
    code: `string reverseWord(string s) {
    stack<char> st;
    for (int i = 0; i < s.size(); i++) {
        st.push(«s[i]»);
    }
    string ans = "";
    while («${FILLED}») {
        ans += «st.top()»;
        «st.pop()»;
    }
    return ans;
}`,
    tips: ["Which letter is under flag i?", "When is there still a hat to take?", "Which call reads the top hat without removing it?", "Which call removes the top hat?"]
  },
  brackets: {
    tab: "Brackets", start: { text: "([])" },
    title: "Do the brackets match?",
    first: "The cards are face down, because a program reads one at a time. Put opening brackets on the snowman. When a closing one comes, which hat should it match?",
    own: "Your brackets", read: text => /^[()[\]{}]{1,7}$/.test(text.replace(/\s/g, "")) ? ok(text.replace(/\s/g, "")) : no("Use 1 to 7 brackets: ( ) [ ] { }"),
    roll(rand) {
      const fine = ["()[]", "{[]}", "([]{})", "((()))".slice(0, 6), "{}([])"], wrong = ["(]", "([)]", "(()", "())", "{[}", "]", "((]"];
      return rand(0, 1) ? fine[rand(0, fine.length - 1)] : wrong[rand(0, wrong.length - 1)];
    },
    begin: ({ text }) => M.make({ cards: letters(text), src: "s", hidden: true }),
    buttons: [popButton, { text: "return true;", op: () => ({ kind: "return", value: true }) }, { text: "return false;", op: () => ({ kind: "return", value: false }) }],
    out: s => s.returned === null ? [] : [s.returned],
    lost(s, hat) {
      const c = s.cards[s.i]?.v;
      return PAIR[c] === hat.v ? "" : PAIR[c] ? hat.v + " and " + c + " don’t match. What does that tell you about the brackets?" : "No closing bracket asked for it. " + (c ? "The card at i opens a new pair." : "There are no cards left.");
    },
    solved: (s, { text }) => s.returned === valid(text) && !SnowTasks.brackets.reason(s, text),
    // Why the returned answer was only a guess, or "" when the cards and the pile prove it.
    reason(s, text) {
      const st = opened(text, s.i), pile = s.hats.map(h => h.v).join("");
      if (st === null) return "i has passed a closing bracket that didn’t match.";
      if (pile !== st.join("")) return "The pile doesn’t fit the cards that i has passed.";
      const c = text[s.i];
      if (s.i >= text.length) return "";
      if (PAIR[c] && st.at(-1) !== PAIR[c]) return "";
      return "The cards so far don’t prove it yet.";
    },
    plan({ text }) {
      const moves = [], st = [];
      for (let i = 0; i < text.length; i++) {
        if (!PAIR[text[i]]) { st.push(text[i]); moves.push(push(i)); }
        else if (st.at(-1) === PAIR[text[i]]) { st.pop(); moves.push(POP); }
        else return [...moves, { kind: "return", value: false }];
        moves.push(flag(i + 1));
      }
      return [...moves, { kind: "return", value: st.length === 0 }];
    },
    nudge(s, { text }) {
      if (s.returned === null) return "The function hasn’t returned an answer.";
      return SnowTasks.brackets.reason(s, text) || (s.hats.length ? "There is still a hat on the snowman. What does that mean?" : "Look at the pile and the last card again.");
    },
    win: "Right, and your pile proves it! The last bracket opened is always the first one to close.",
    about: "Each bracket is pushed and popped at most once, so it is O(n) time. The stack may hold all of them, so it is O(n) space.",
    code: `bool isValid(string s) {
    stack<char> st;
    for (int i = 0; i < s.size(); i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            «st.push(c)¦st.push(s[i])»;
        } else {
            if («${EMPTY}») return false;
            char open = «st.top()»;
            if (c == ')' && open != '(') return false;
            if (c == ']' && open != '[') return false;
            if (c == '}' && open != '{') return false;
            «st.pop()»;
        }
    }
    return «${EMPTY}»;
}`,
    tips: ["What do you do with an opening bracket?", "When is there nothing that this bracket could close?", "Which bracket was opened last?", "This pair is finished. What happens to its hat?", "No cards are left. When is the answer true?"]
  },
  greater: {
    tab: "Next greater", start: { text: "4, 5, 2, 10, 8" },
    title: "Find the next greater value",
    first: "For each card, find the first bigger value on its right. Start from the last card. Which hats can never be an answer again?",
    own: "Your numbers", read: text => numbers(text).length >= 2 && numbers(text).length <= 7 && numbers(text).every(small) ? ok(numbers(text).map(Number).join(", ")) : no("Use 2 to 7 whole numbers from -99 to 99."),
    roll: rand => Array.from({ length: rand(4, 7) }, () => rand(1, 30)).join(", "),
    begin: ({ text }) => { const list = numbers(text).map(Number); return M.make({ cards: list.map(v => ({ v })), i: list.length - 1, ans: list.map(() => -1), cells: true }); },
    buttons: [popButton],
    out: s => s.ans,
    lost(s, hat) { const now = s.cards[s.i]?.v; return now === undefined || hat.v > now ? hat.v + (now === undefined ? " didn’t have to go." : " is bigger than " + now + ". It could still be an answer.") : ""; },
    solved: (s, { text }) => s.i < 0 && s.ans.join() === greater(numbers(text).map(Number)).join(),
    plan({ text }) {
      const list = numbers(text).map(Number), st = [], moves = [];
      for (let i = list.length - 1; i >= 0; i--) {
        while (st.length && st.at(-1) <= list[i]) { st.pop(); moves.push(POP); }
        if (st.length) moves.push(take(i));
        st.push(list[i]);
        moves.push(push(i), flag(i - 1));
      }
      return moves;
    },
    nudge(s, { text }) {
      const want = greater(numbers(text).map(Number)), wrong = want.map((v, i) => i > s.i && v !== s.ans[i] ? i : -1).filter(i => i >= 0);
      if (wrong.length) return "ans[" + wrong.at(-1) + "] isn’t right. Look for the first bigger value to the right of " + s.cards[wrong.at(-1)].v + ".";
      return "It’s right so far. i hasn’t passed all the cards yet.";
    },
    win: "Every answer is right! Small hats left the pile as soon as a bigger one hid them.",
    about: "It looks like a loop in a loop, but each value is pushed once and popped at most once. So it is O(n) time and O(n) space.",
    code: `vector<int> nextGreater(vector<int> a) {
    int n = a.size();
    vector<int> ans(n, -1);        // -1 means nothing bigger
    stack<int> st;
    for (int i = «n - 1¦a.size() - 1»; i >= 0; i--) {
        while (!st.empty() && «st.top() <= a[i]¦a[i] >= st.top()») {
            «st.pop()»;
        }
        if («${FILLED}») ans[i] = «st.top()»;
        «st.push(a[i])»;
    }
    return ans;
}`,
    tips: ["The loop goes from right to left. Where does it start?", "Which top hats can’t be the answer for a[i]?", "What happens to a hat that can’t help any more?", "When is there an answer to write?", "Which hat holds the first bigger value?", "a[i] could be the answer for a card further left."]
  },
  min: {
    tab: "Min stack", start: { text: "push 5, push 3, push 8, min, pop, pop, min" },
    title: "Remember the smallest value",
    first: "min asks for the smallest value in the pile, without searching. So each hat gets a tag. What should the tag remember when you push?",
    own: "Commands, like push 5, pop, min",
    read(text) {
      const got = readCommands(text, ["pop", "min"]);
      if (got.error) return got;
      let size = 0;
      for (const c of commands(got.setup.text)) { if (c.does !== "push" && !size) return no("pop and min need at least one hat in the pile."); size += c.does === "push" ? 1 : c.does === "pop" ? -1 : 0; }
      return got;
    },
    roll(rand) {
      const list = [];
      let size = 0;
      for (let k = rand(5, 7); k > 0; k--) {
        const what = size < 2 || rand(0, 2) === 0 ? "push " + rand(1, 30) : k === 1 || rand(0, 1) ? "min" : "pop";
        size += what === "pop" ? -1 : what === "min" ? 0 : 1;
        list.push(what);
      }
      return (list.includes("min") ? list : [...list.slice(0, 6), "min"]).join(", ");
    },
    begin: ({ text }) => M.make({ cards: commands(text), mins: true }),
    buttons: [popButton, { text: "ans.push_back(mins.top());", op: () => ({ kind: "take", min: true }) }],
    out: s => s.ans,
    lost: s => s.cards[s.i]?.does === "pop" ? "" : "The card at i didn’t ask for a pop.",
    solved: (s, { text }) => { const want = minimums(commands(text)); return s.i === s.cards.length && s.ans.join() === want.out.join() && JSON.stringify(s.hats.map(h => [h.v, h.min])) === JSON.stringify(want.st.map(h => [h.v, h.min])); },
    plan({ text }) {
      const st = [], moves = [];
      commands(text).forEach((c, k) => {
        if (c.does === "push") { st.push(Math.min(c.v, st.at(-1) ?? c.v)); moves.push({ kind: "push", card: k, min: st.at(-1) }); }
        else if (c.does === "pop") { st.pop(); moves.push(POP); }
        else moves.push({ kind: "take", min: true });
        moves.push(flag(k + 1));
      });
      return moves;
    },
    nudge(s, { text }) {
      const bad = s.hats.findIndex((h, k) => h.min !== Math.min(...s.hats.slice(0, k + 1).map(x => x.v)));
      if (bad >= 0) return "The hat with " + s.hats[bad].v + " has the wrong tag. Which is the smallest value from there down?";
      if (s.i < s.cards.length) return "Some cards are still waiting.";
      const want = minimums(commands(text));
      return s.ans.length < want.out.length ? "A min card was skipped." : "Follow the cards one by one. The pile or an answer is different.";
    },
    win: "The smallest value was always on the top tag. No searching!",
    about: "Every call looks only at the top, so each one is O(1) time. The tags need a second stack, so it is O(n) space.",
    code: `class MinStack {
    stack<int> st, mins;         // mins holds the tags
public:
    void push(int x) {
        st.push(x);
        if (mins.empty() || «x < mins.top()¦x <= mins.top()¦mins.top() > x¦mins.top() >= x»)
            mins.push(«x»);
        else
            mins.push(«mins.top()»);
    }
    void pop() {
        st.pop();
        «mins.pop()»;
    }
    int getMin() {
        return «mins.top()»;
    }
};`,
    tips: ["When does x become the new smallest value?", "Then what does the new tag say?", "x isn’t smaller. Which value is still the smallest?", "The hat is gone. What about its tag?", "Where is the smallest value written?"]
  }
};
})();
