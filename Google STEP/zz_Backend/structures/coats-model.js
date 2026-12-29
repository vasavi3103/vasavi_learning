// The rules of the coat room, with no drawing. apply() never changes the old state.
//   hooks: 5 lists of coats, { key, value }. value is missing when the table is a set. A key belongs on hook key % 5.
//   mode:  "set" (Build one), "count" (Anagram), "two" (Two sum), "run" (Longest run), "sum" (Sum k) or "map" (lessons).
//   cards: { v }, a call { v, does: "insert" | "find" | "erase" }, or a letter { v, row, col } of the two words.
//   at:    the call that is waiting.   i: the flag under the cards.   ans, returned: what the function has collected or given back.
//   counts: checked is how many coats a program has to compare to do the same work.
globalThis.CoatModel = (() => {
  const HOOKS = 5;
  const code = key => typeof key === "string" ? key.charCodeAt(0) : key, hookOf = key => ((code(key) % HOOKS) + HOOKS) % HOOKS;
  const copy = s => JSON.parse(JSON.stringify(s));
  const find = (s, key) => s.hooks[hookOf(key)].find(c => c.key === key);

  function make({ mode = "set", cards = [], coats = [], ...rest }) {
    const s = { mode, cards, hooks: Array.from({ length: HOOKS }, () => []), ans: [], returned: null, counts: { checked: 0, hung: 0 }, ...rest };
    if (cards.some(c => c.does)) s.at = 0; else s.i = 0;
    for (const c of coats) s.hooks[c.hook ?? hookOf(c.key)].push({ key: c.key, ...(c.value === undefined ? {} : { value: c.value }) });
    return s;
  }
  // Looks for a key on its own hook, and counts the coats it has to compare.
  function look(s, key) {
    const list = s.hooks[hookOf(key)], j = list.findIndex(c => c.key === key);
    s.counts.checked += j < 0 ? list.length : j + 1;
    return list[j];
  }
  function hang(s, key, value) {
    const old = look(s, key);
    if (old) { old.value = value; return false; }
    s.hooks[hookOf(key)].push({ key, value });
    s.counts.hung++;
    return true;
  }
  const no = (title, text) => ({ refuse: [title, text] });
  const surprise = key => ["A coat you didn’t ask for", "mp[" + key + "] wasn’t there, so C++ made it with value 0. To look without adding, use mp.count(" + key + ")."];

  function apply(old, op) {
    const s = copy(old), now = s.i === undefined ? null : s.cards[s.i];
    if (old.returned !== null) return no("The function has returned", "Nothing after return runs. Press Undo if you returned too early.");

    // Build one: the cards are calls, and she works out the hook.
    if (op.kind === "place") {
      const c = s.cards[op.card], home = hookOf(c.v), list = s.hooks[op.hook];
      if (op.card !== s.at) return op.card < s.at ? no("That call is finished", "The yellow card is the one to do now.") : no("That call comes later", "Calls run in order. The yellow card is the one to do now.");
      if (c.does === "erase") return no("erase takes a coat away", "Find coat " + c.v + ", and drag it to the sled.");
      s.at++;
      if (c.does === "find") {
        const j = list.findIndex(x => x.key === c.v), there = j >= 0, elsewhere = s.hooks.findIndex(h => h.some(x => x.key === c.v));
        s.counts.checked += there ? j + 1 : list.length;
        s.ans.push(there);
        const oops = op.hook !== home ? ["That’s the wrong hook", "What is " + c.v + " % 5? A program looks at that hook and nowhere else."] :
          !there && elsewhere >= 0 ? [c.v + " got lost in the room", "It hangs on hook " + elsewhere + ", but find looks only at hook " + home + ". Undo until you can hang it on the right hook."] : null;
        return { state: s, text: "find(" + c.v + ");   // " + there, oops, found: there, looked: op.hook };
      }
      const twice = s.hooks.some(h => h.some(x => x.key === c.v));
      s.counts.checked += list.length;
      list.push({ key: c.v });
      s.counts.hung++;
      return { state: s, text: "hooks[" + (op.hook === home ? c.v + " % 5" : op.hook) + "].push_back(" + c.v + ");", oops: twice ? [c.v + " was already there", "A set keeps each key once. What should insert do when find says true?"] :
        s.lesson && op.hook !== home ? ["Not this hook", c.v + " % 5 isn’t " + op.hook + ". Divide " + c.v + " by 5, and keep what is left over."] : null };
    }
    if (op.kind === "skip") {
      const c = s.cards[s.at], there = c && find(s, c.v);
      if (!c) return no("No calls are left", "Every card is finished.");
      if (c.does === "find" || (c.does === "insert" ? !there : there)) return no("This call has work to do", c.does === "find" ? "Drag the card to the hook where the coat should be." : c.does === "insert" ? "Coat " + c.v + " isn’t on its hook yet." : "Coat " + c.v + " is still hanging there.");
      s.counts.checked += s.hooks[hookOf(c.v)].length;
      s.at++;
      return { state: s, text: "return;   // nothing to do" };
    }
    if (op.kind === "remove") {
      const [c] = s.hooks[op.hook].splice(op.j, 1), call = s.cards[s.at], right = call?.does === "erase" && call.v === c.key;
      s.counts.checked += op.j + 1;
      if (right) s.at++;
      return { state: s, text: "hooks[" + (op.hook === hookOf(c.key) ? c.key + " % 5" : op.hook) + "].remove(" + c.key + ");", lost: right ? null : c.key, why: right ? "" : call?.does === "erase" ? "The yellow call asks for " + call.v + " to go, not " + c.key + "." : "No call asked to erase it.", coat: c };
    }

    if (op.kind === "flag") {
      const end = Math.max(...s.cards.map((c, k) => (c.col ?? k) + 1)), to = Math.max(0, Math.min(end, op.to));
      if (to === s.i) return no(to === op.to ? "Nothing changed" : "That’s as far as it goes", to === op.to ? "i is already there." : "i can’t go further on this side.");
      s.i = to;
      return { state: s, text: to === old.i + 1 ? "i++;" : to === old.i - 1 ? "i--;" : "i = " + to + ";" };
    }
    // Anagram
    if (op.kind === "tally") {
      const c = s.cards[op.card], up = c.row === 0;
      const fresh = hang(s, c.v, (find(s, c.v)?.value || 0) + (up ? 1 : -1));
      c.used = (c.used || 0) + 1;
      return { state: s, text: "count[" + (up ? "s" : "t") + "[" + (c.col === s.i ? "i" : c.col) + "]]" + (up ? "++;" : "--;"), key: c.v, fresh };
    }
    // Two sum
    if (op.kind === "keep") {
      const v = s.cards[op.card].v, at = op.card === s.i ? "i" : op.card;
      return { fresh: hang(s, v, op.card), state: s, text: "mp[a[" + at + "]] = " + at + ";", key: v };
    }
    if (op.kind === "ask" || op.kind === "pair") {
      if (!now) return no("There is no a[i]", "i has passed the last card, so there is nothing to look for.");
      const key = s.target - now.v, coat = look(s, key);
      if (op.kind === "ask") return { state: s, text: "mp.count(need);   // " + (coat ? 1 : 0), key, found: !!coat };
      if (!coat) { s.hooks[hookOf(key)].push({ key, value: 0 }); s.counts.hung++; }
      s.returned = [coat ? coat.value : 0, s.i];
      return { state: s, text: "return {mp[need], i};", key, oops: !coat ? surprise(key) : coat.value === s.i ? ["The same number twice", "Coat " + key + " is card " + s.i + " itself. What should happen before you hang it?"] : null };
    }
    // Longest run
    if (op.kind === "start") {
      if (op.card !== s.i) return no("i isn’t there", "The loop looks at a[i]. Move flag i to that card first.");
      s.x = now.v;
      s.length = 1;
      const before = look(s, now.v - 1);
      return { state: s, text: "length = 1;", oops: before ? ["Not the start of a run", now.v - 1 + " is in the room too, so this run starts earlier. Counting from here does the same work again."] : null };
    }
    if (op.kind === "step") {
      if (!s.length) return no("No run has started", "Put card a[i] on the length board first.");
      const next = s.x + s.length;
      if (op.key !== next) return no("That’s not the next one", "The run starts at " + s.x + " and has " + s.length + (s.length === 1 ? " value" : " values") + " so far. Which value comes next?");
      look(s, next);
      s.length++;
      return { state: s, text: "length++;", key: next };
    }
    if (op.kind === "best") {
      if (!s.length) return no("No run has started", "There is no length to compare yet.");
      const more = look(s, s.x + s.length);
      s.best = Math.max(s.best, s.length);
      return { state: s, text: "best = max(best, length);", oops: more ? ["The run goes on", s.x + s.length + " is in the room too. Count the whole run first."] : null };
    }
    // Subarrays with sum k
    if (op.kind === "add") {
      if (op.card !== s.i) return no("i isn’t there", "The loop adds a[i]. Move flag i to that card first.");
      s.sum += now.v;
      return { state: s, text: "sum += a[i];" };
    }
    if (op.kind === "gain") {
      const key = s.sum - s.k;
      if (op.key !== key) return no("That’s not the total you need", "sum is " + s.sum + " and k is " + s.k + ". Which older total is exactly k smaller?");
      const coat = look(s, key);
      s.total += coat.value;
      return { state: s, text: "ans += mp[sum - k];", key, value: coat.value };
    }
    if (op.kind === "bump") {
      const fresh = hang(s, s.sum, (find(s, s.sum)?.value || 0) + 1);
      return { state: s, text: "mp[sum]++;", key: s.sum, fresh };
    }
    // Lessons
    if (op.kind === "assign") { const was = find(s, op.key)?.value, fresh = hang(s, op.key, op.value); return { state: s, text: "mp[" + op.key + "] = " + op.value + ";", key: op.key, fresh, was }; }
    if (op.kind === "count") { const c = look(s, op.key); return { state: s, text: "mp.count(" + op.key + ");   // " + (c ? 1 : 0), key: op.key, found: !!c }; }
    if (op.kind === "read") {
      const c = look(s, op.key);
      if (!c) hang(s, op.key, 0);
      s.x = c ? c.value : 0;
      return { state: s, text: "x = mp[" + op.key + "];", key: op.key, fresh: !c, oops: c ? null : surprise(op.key) };
    }
    if (op.kind === "return") { s.returned = op.value; return { state: s, text: "return " + (Array.isArray(op.value) ? "{}" : op.value) + ";" }; }
    throw new Error("Unknown move: " + op.kind);
  }
  return { make, apply, find, hookOf, HOOKS };
})();
