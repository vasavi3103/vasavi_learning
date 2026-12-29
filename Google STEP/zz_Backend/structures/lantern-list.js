// The lantern line. Each lantern is a node, each wire is a pointer, and light starts at head.
// Moving a plug or a name tag changes one pointer, so every move can be written as one line of C++.
(() => {
  const $ = id => document.getElementById(id);
  const svg = $("line"), night = $("night"), still = matchMedia("(prefers-reduced-motion: reduce)");
  const MAX = 7;
  const nth = i => ["1st", "2nd", "3rd"][i] || i + 1 + "th";
  const TAGS = { newnode: "#FFF1CC", temp: "#BFEBDD", gone: "#FFC9BC", prev: "#D9CCFF", curr: "#FFE08A", nxt: "#BFDDFF", slow: "#BFEBDD", fast: "#FFC9BC" };

  // What she can change: the values, the new value and the place each task works on.
  const setup = { task: "front", old: [20, 30, 40], x: 10, place: 1 };
  let list, history, lines, solvedNow = false;
  let mode = "lamps", checked = false, revealed = 0, replay = null, codeRight = false;
  const typed = {};   // What she has written in the blanks of each task.

  // ---------- Tasks ----------
  // names: which pointer to prefer when two expressions are equally short.
  // next(): the next good move from the current list, or null when something has been lost.
  const at = i => list.order[i] ?? null;
  const v = node => list.val[node];
  const where = node => list.order.indexOf(node);
  const walk = () => ({ who: "temp", to: list.next[list.vars.temp], done: "temp is on " + v(list.next[list.vars.temp]) + " now." });
  const TASKS = {
    front: {
      tab: "Add first", min: 1, adds: true, names: ["newnode", "head"],
      title: () => ["Put ", setup.x, " at the front"],
      first: () => setup.x + " is ready, but nothing in the list leads to it. Two plugs have to move. Which one goes first?",
      goal: () => ["new", ...list.order],
      next() {
        if (list.next.new !== at(0)) return { who: "new", to: at(0), done: v("new") + " now leads to " + v(at(0)) + ", but it’s still dark. head doesn’t know about it yet." };
        return { who: "head", to: "new" };
      },
      win: () => "Every lantern is lit! You joined " + v("new") + " to the old list first, then moved head. Nothing was lost on the way.",
      about: "Two moves, whatever the length of the list. That is O(1).",
      code: `ListNode* insertAtHead(ListNode* head, int X) {
    ListNode* newnode = new ListNode(X);
    [[newnode->next]] = [[head]];   // join the old list first
    head = [[newnode]];
    return head;
}`,
      tips: ["Which wire has to be joined first? Name the lantern, then its wire.", "Which pointer knows where the old list starts?", "The list starts at a different node now. What is it called?"]
    },
    end: {
      tab: "Add last", min: 1, adds: true, vars: { temp: 0 }, names: ["temp", "head", "newnode"],
      title: () => ["Put ", setup.x, " at the end"],
      first: () => "You can only reach the last lantern by walking. Move the temp tag along the list until it can’t go further.",
      goal: () => [...list.order, "new"],
      next() {
        const t = list.vars.temp;
        if (!t || t === "new") return null;
        if (list.next[t]) return walk();
        return { who: t, to: "new" };
      },
      win: () => v("new") + " is lit! You stopped temp on the last lantern, not after it. One step more and temp would be nullptr.",
      about: "The loop checks temp->next, so temp stops on the last node. Walking there takes O(n).",
      code: `ListNode* insertAtTail(ListNode* head, int X) {
    ListNode* newnode = new ListNode(X);
    if (head == nullptr) return [[newnode]];

    ListNode* temp = head;
    while ([[temp->next != nullptr]]) {   // stop on the last node
        temp = [[temp->next]];
    }
    [[temp->next]] = [[newnode]];
    return head;
}`,
      tips: ["If the list was empty, the new node is the whole list.", "Keep walking while there is still a node after temp.", "How does temp take one step?", "temp is on the last node. Which wire of it is unplugged?", "What should the last node lead to?"]
    },
    between: {
      tab: "Add between", min: 2, adds: true, vars: { temp: 0 }, names: ["temp", "head", "newnode"],
      place: { label: "Add it after", from: 0, to: n => n - 2 },
      title: () => ["Put ", setup.x, " after ", setup.old[setup.place]],
      first: () => "Bring temp to " + v(at(setup.place)) + ". Then two wires have to change, and the order matters.",
      goal: () => [...list.order.slice(0, setup.place + 1), "new", ...list.order.slice(setup.place + 1)],
      next() {
        const t = list.vars.temp, left = at(setup.place), right = at(setup.place + 1);
        if (list.next.new !== right) {
          if (t !== left) return t && where(t) >= 0 && where(t) < setup.place ? walk() : { who: "temp", to: at(0), done: "temp is back at the start." };
          return { who: "new", to: right, done: "Good. " + v(right) + " now has two wires leading to it, so nothing can get lost." };
        }
        return { who: left, to: "new" };
      },
      win: () => v("new") + " fits in and every lantern is lit. The new wire went on first, so " + v(at(setup.place + 1)) + " was never lost.",
      about: "Here X goes after the node at position k, counting from 1.",
      code: `ListNode* insertAfter(ListNode* head, int k, int X) {
    ListNode* newnode = new ListNode(X);

    ListNode* temp = head;
    for (int i = 1; i < k; i++) {
        temp = [[temp->next]];
    }
    newnode->next = [[temp->next]];   // hold the rest of the list first
    [[temp->next]] = [[newnode]];
    return head;
}`,
      tips: ["How does temp take one step?", "The rest of the list starts after temp. How do you write that?", "The rest is safe. Whose wire moves now?", "What comes right after temp now?"]
    },
    delFirst: {
      tab: "Delete first", min: 1, frees: 0, vars: { gone: null }, names: ["head", "gone"],
      title: () => ["Take ", setup.old[0], " off the front"],
      first: () => "If head moves right away, " + v(at(0)) + " is lost before you can delete it. Which tag can hold on to it?",
      goal: () => list.order.slice(1),
      next() {
        const first = at(0);
        if (list.vars.head === first && list.vars.gone !== first) return { who: "gone", to: first, done: "gone is holding " + v(first) + ". Now head is free to move." };
        if (list.vars.head === first) return { who: "head", to: at(1), done: v(first) + " is out of the list but still in memory. Only gone knows where it is." };
        return list.vars.gone === first ? { who: "free" } : null;
      },
      win: () => "Done. You held the old first lantern, moved head, then deleted it. No memory was wasted.",
      about: "Without gone, the old first node would stay in memory with no pointer to it. That is a memory leak.",
      code: `ListNode* deleteHead(ListNode* head) {
    if (head == nullptr) return nullptr;

    ListNode* gone = [[head]];
    head = [[head->next¦gone->next]];
    delete [[gone]];
    return head;
}`,
      tips: ["Hold the node you want to delete. Which one is it?", "Where should the list start now?", "Which pointer is still holding the old first node?"]
    },
    delAny: {
      tab: "Delete any", min: 2, vars: { temp: 0, gone: null }, names: ["temp", "gone", "head"],
      place: { label: "Take out", from: 1, to: n => n - 1 }, get frees() { return setup.place; },
      title: () => ["Take ", setup.old[setup.place], " out of the list"],
      first: () => "A wire has to jump over " + v(at(setup.place)) + ". Whose wire is it? Bring temp there.",
      goal: () => list.order.filter((n, i) => i !== setup.place),
      next() {
        const t = list.vars.temp, before = at(setup.place - 1), out = at(setup.place), after = at(setup.place + 1);
        if (list.next[before] === out) {
          if (t !== before) return t && where(t) < setup.place - 1 ? walk() : { who: "temp", to: at(0), done: "temp is back at the start." };
          if (list.vars.gone !== out) return { who: "gone", to: out, done: "gone is holding " + v(out) + "." };
          return { who: before, to: after, done: v(out) + " is out of the list but still in memory. One move is left." };
        }
        return list.vars.gone === out ? { who: "free" } : null;
      },
      win: () => "The list is whole again. You stopped one lantern before it, jumped the wire over, then deleted it.",
      about: "This removes the node at position k, counting from 1. Position 1 has no lantern before it, so it is handled first.",
      code: `ListNode* deleteAt(ListNode* head, int k) {
    if (head == nullptr) return nullptr;
    if (k == 1) {
        ListNode* gone = head;
        head = head->next;
        delete gone;
        return head;
    }

    ListNode* temp = head;
    for (int i = 1; i < k - 1 && temp->next != nullptr; i++) {
        temp = [[temp->next]];            // stop one node before
    }
    if (temp->next == nullptr) return head;

    ListNode* gone = [[temp->next]];
    [[temp->next]] = [[gone->next¦temp->next->next]];
    delete [[gone]];
    return head;
}`,
      tips: ["How does temp take one step?", "temp is one node before. How do you name the node to delete?", "Whose wire has to jump over it?", "The wire should land on the node after the one you delete.", "Which pointer is holding the node you took out?"]
    },
    reverse: {
      tab: "Reverse", min: 2, vars: { prev: null, curr: 0, nxt: null }, names: ["curr", "nxt", "prev", "head"], nullName: "prev",
      title: () => ["Turn every wire around"],
      first: () => "Each lantern should lead to the one before it. When you turn a wire, you lose the way forward. Which tag can save it?",
      goal: () => [...list.order].reverse(),
      next() {
        const { prev, curr, nxt } = list.vars, i = where(curr), after = at(i + 1), before = i > 0 ? at(i - 1) : null;
        if (!curr) return { who: "head", to: prev };
        if (prev === curr) return { who: "curr", to: nxt, done: nxt ? "One lantern done. Now the same four moves again from " + v(nxt) + "." : "curr is nullptr, so every wire has been turned. Only head is still in the old place." };
        if (list.next[curr] !== before || (!before && !after && nxt !== null)) {
          if (nxt !== after) return { who: "nxt", to: after, done: after ? "nxt remembers " + v(after) + ". Now it’s safe to turn the wire." : "Nothing comes after " + v(curr) + ", so nxt is nullptr. Now turn the last wire." };
          return { who: curr, to: before, done: before ? v(curr) + " leads back to " + v(before) + " now." : v(curr) + " will be the last lantern, so its next is nullptr." };
        }
        return { who: "prev", to: curr, done: "prev moved up to " + v(curr) + "." };
      },
      win: () => "Every wire is turned and every lantern is lit! It was the same four moves for each lantern: save, turn, prev, curr.",
      about: "Your four repeated moves become the body of one loop. Each node is visited once, so it is O(n) time and O(1) space.",
      code: `ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* curr = head;
    while ([[curr != nullptr]]) {
        ListNode* nxt = [[curr->next]];   // save the way forward
        curr->next = [[prev]];            // turn the wire
        prev = [[curr]];
        curr = [[nxt]];
    }
    head = [[prev]];
    return head;
}`,
      tips: ["Keep going until curr runs off the end.", "Save the way forward before you turn the wire.", "This node should lead to the one before it.", "This node is finished, so prev moves up to it.", "Where did you save the way forward?", "When the loop ends, curr is nullptr. Which pointer is on the new first node?"]
    },
    middle: {
      tab: "Find middle", min: 3, looks: true, own: true, vars: { slow: 0, fast: 0 }, names: ["slow", "fast", "head"],
      title: () => ["Find the ", "middle", " in one walk"],
      first: () => "slow takes one step and fast takes two. Where will slow be when fast reaches the end?",
      next: () => race(),
      win: () => "fast can’t take two more steps, and slow is on " + v(list.vars.slow) + ", the middle." + (list.order.length % 2 ? "" : " An even list has two middles, and this gives the second one."),
      about: "fast covers twice the distance, so slow is halfway when fast is done. The loop checks fast before fast->next.",
      code: `ListNode* middleNode(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && [[fast->next != nullptr]]) {
        slow = [[slow->next]];
        fast = [[fast->next->next]];
    }
    return [[slow]];
}`,
      tips: ["fast is about to take two steps. What else must exist for that?", "slow takes one step.", "fast takes two steps.", "Which pointer stops in the middle?"]
    },
    loop: {
      tab: "Find a loop", min: 3, looks: true, own: true, vars: { slow: 0, fast: 0 }, names: ["slow", "fast", "head"],
      place: { label: "Last one leads to", from: 0, to: n => n - 2 },
      title: () => ["Does this list ever ", "end", "?"],
      first: () => "The program can’t see the whole list like you can. Move slow by one and fast by two. What happens if there is a loop?",
      next: () => race(),
      win: () => "slow and fast met on " + v(list.vars.slow) + ", so there is a loop. Without one, fast would have reached nullptr.",
      about: "Inside a loop, fast gets one lantern closer to slow every round, so it can’t jump past without meeting.",
      code: `bool hasCycle(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while ([[fast != nullptr]] && fast->next != nullptr) {
        slow = [[slow->next]];
        fast = [[fast->next->next]];
        if ([[slow == fast]]) return [[true]];
    }
    return [[false]];
}`,
      tips: ["Check that fast itself exists before you ask for fast->next.", "slow takes one step.", "fast takes two steps.", "How do you know that they met?", "They met. Is there a loop?", "fast reached the end. Is there a loop?"]
    }
  };
  function race() {
    const { slow, fast } = list.vars;
    if (list.steps.slow === list.steps.fast) return { who: "slow", to: list.next[slow], done: "slow is on " + v(list.next[slow]) + ". Now fast takes two steps." };
    const to = list.next[list.next[fast]] ?? null;
    return { who: "fast", to, done: to ? "fast is on " + v(to) + ". That was round " + list.steps.slow + "." : "fast is nullptr. The list has ended." };
  }
  const task = () => TASKS[setup.task];

  // ---------- The list itself ----------
  // vars and next hold the key of a lantern, or null. Freed lanterns are gone from memory.
  function fresh() {
    const order = setup.old.map((_, i) => "n" + i), t = task();
    list = { order, val: { new: setup.x }, next: {}, vars: { head: order[0] }, freed: [], steps: { slow: 0, fast: 0 } };
    order.forEach((n, i) => { list.val[n] = setup.old[i]; list.next[n] = order[i + 1] ?? null; });
    if (setup.task === "loop") list.next[order.at(-1)] = order[setup.place];
    if (t.adds) { list.next.new = null; list.vars.newnode = "new"; }
    for (const name in t.vars) list.vars[name] = t.vars[name] === null ? null : order[t.vars[name]];
    history = [];
    lines = [];
    solvedNow = checked = codeRight = false;
    revealed = 0;
    replay = null;
  }
  const nodes = () => Object.keys(list.next);
  const isVar = who => who in list.vars;
  const now = who => isVar(who) ? list.vars[who] : list.next[who];
  function reach(from) {
    const seen = [];
    for (let n = from; n && !seen.includes(n) && !list.freed.includes(n); n = list.next[n]) seen.push(n);
    return seen;
  }
  function loops() {
    const seen = reach(list.vars.head), end = seen.length ? list.next[seen.at(-1)] : null;
    return !!end && seen.includes(end);
  }
  // A circle anywhere, even one that head can't reach yet.
  const circles = () => nodes().some(n => {
    if (list.freed.includes(n)) return false;
    const seen = reach(n), end = list.next[seen.at(-1)];
    return !!end && seen.includes(end);
  });
  // Every way to write a lantern (or nullptr) from the pointers she has, shortest first.
  function ways(node, first) {
    const names = [...task().names];
    if (first && task().own) names.sort((a, b) => (b === first) - (a === first));
    const found = [];
    for (const name of names) {
      const seen = reach(list.vars[name]);
      if (node) { if (seen.includes(node)) found.push([seen.indexOf(node), name]); }
      else if (list.vars[name] === null) { if (name !== first) found.push([0, name]); }
      else if (seen.length && list.next[seen.at(-1)] === null) found.push([seen.length, name]);
    }
    return found.sort((a, b) => a[0] - b[0]);
  }
  const write = way => way[1] + "->next".repeat(way[0]);
  const names = keys => keys.map(v).join(", ").replace(/, ([^,]*)$/, " and $1");
  const lost = () => nodes().filter(n => !list.freed.includes(n) && !Object.values(list.vars).some(from => reach(from).includes(n)));
  function solved() {
    const t = task();
    if (t.looks) {
      const { slow, fast } = list.vars;
      if (!list.steps.slow || list.steps.slow !== list.steps.fast) return false;
      return setup.task === "loop" ? slow === fast : !fast || !list.next[fast];
    }
    const right = reach(list.vars.head).join() === t.goal().join() && !loops();
    return right && (t.frees === undefined || list.freed.includes(at(t.frees)));
  }

  // ---------- Making a move ----------
  const snapshot = () => JSON.stringify({ next: list.next, vars: list.vars, freed: list.freed, steps: list.steps });
  function save(change) {
    const good = !solvedNow && task().next();
    history.push(snapshot());
    change();
    return good;
  }
  function move(who, target) {
    const t = task(), tag = isVar(who), last = now(who);
    // In a loop of two lanterns, fast's two steps bring it back to where it was. That still counts.
    const round = t.looks && who === "fast" && target && list.next[list.next[last]] === target;
    const from = tag ? target || last : who;   // The lantern a pop-up points at.
    if (list.freed.includes(target)) return refuse("That lantern is deleted", "Its memory is gone, so no pointer should lead there. Using it could crash your program.", target);
    if (last === target && !round) return refuse("Nothing changed", (tag ? who : v(who) + "’s next") + (target ? " already leads to " + v(target) + "." : " is already nullptr."), from);

    // The left side: a pointer, or the wire of a lantern that a pointer is standing on.
    let left = who;
    if (!tag) {
      const way = ways(who)[0];
      if (!way) return refuse(v(who) + " is lost", "No pointer leads to " + v(who) + " any more, so your code can’t change its wire. Undo and save it first.", who);
      if (way[0] > 0) {
        const temp = list.vars.temp;
        return refuse("You can’t change " + v(who) + " yet", temp ? "temp is on " + v(temp) + ", not on " + v(who) + ". Move temp to " + v(who) + " first, then change its wire." :
          temp === null ? "temp is nullptr, so it isn’t on any lantern. Start it from head again." :
          setup.task === "front" ? "No pointer is on " + v(who) + ". You only need the wires of head and newnode here." : "No pointer is on " + v(who) + ", so your code can’t reach its wire. Which tag could stand there?", who);
      }
      left = way[1] + "->next";
    }
    // The right side: the shortest way to name the target.
    let right;
    if (!target && !tag) right = list.vars[t.nullName] === null ? t.nullName : "nullptr";
    else {
      const way = ways(target, tag ? who : undefined)[0];
      if (target && !way) return refuse(v(target) + " is lost", "No pointer leads to " + v(target) + " any more, so your code has no way to name it. Undo and try another order.", target);
      if (way && way[0] > 2 && target) {
        const behind = tag && last && reach(target).includes(last);
        return refuse(behind ? "You can’t go back" : "That’s too far in one move", behind ? "Each wire leads only forward. To go back, start from head again." : "That would need " + write(way) + ". Move one step at a time, the way a loop does.", target);
      }
      right = way && way[0] <= 2 ? write(way) : "nullptr";
    }
    if (t.looks && tag && who !== "head") {
      const one = list.next[last] ?? null, two = one ? list.next[one] ?? null : null;
      if (who === "slow" && list.steps.slow > list.steps.fast) return refuse("It’s fast’s turn", "slow has taken its step in this round. Now move fast by two.", from);
      if (who === "fast" && list.steps.fast >= list.steps.slow) return refuse("It’s slow’s turn", "Let slow take its one step first, so the rounds are easy to count.", from);
      if (who === "slow" && target !== one) return refuse("slow takes one step", "Move slow only to the next lantern in each round.", from);
      if (who === "fast" && target !== two) return refuse("fast takes two steps", "Follow the wire two times from fast. No more and no less.", from);
      right = who + (who === "slow" ? "->next" : "->next->next");
    }

    const before = lost().length, looped = circles();
    const good = save(() => {
      if (tag) list.vars[who] = target; else list.next[who] = target;
      if (who in list.steps) list.steps[who]++;
    });
    const gone = lost();
    const ring = circles() && !looped, many = gone.length > 1, out = t.frees === undefined ? null : at(t.frees);
    const alarm = gone.length > before ? (gone.length === 1 && gone[0] === out ?
        ["Memory leak", v(out) + " is out of the list, but no pointer leads to it, so nobody can delete it. What could have held it?"] :
        ["You lost " + names(gone), "No pointer leads to " + (many ? "them" : "it") + " now, so your program can’t find " + (many ? "them" : "it") + ". What should you have saved or joined first?"]) :
      ring ? [who === target ? v(who) + " leads to itself" : "The wires make a circle", "A while loop here would go round forever and never reach nullptr."] : null;
    finish(left + " = " + right + ";", !!alarm,
      alarm ? (ring ? "The wires go round in a circle." : names(gone) + (many ? " are lost." : " is lost.")) + " Press Undo to try another way." :
      good && good.who === who && good.to === target && good.done ? good.done : "Moved. If you think you’re finished, press " + (t.looks ? "Check my answer." : "Check my list."));
    if (alarm) warn(...alarm, gone.length > before ? gone[0] : from, true);
  }
  function tellLost(gone) {
    const many = gone.length > 1, target = task().frees;
    if (target !== undefined && gone.length === 1 && gone[0] === at(target)) return v(gone[0]) + " is out of the list, but no pointer leads to it, so nobody can delete it. That’s a memory leak. What could have held it?";
    return names(gone) + " went dark. No pointer leads to " + (many ? "them" : "it") + " now, so the program has lost " + (many ? "them" : "it") + ". What should you have saved or joined first?";
  }
  function free() {
    const node = list.vars.gone;
    if (!node) return refuse("Nothing to delete", "gone is nullptr, so it isn’t holding a lantern. Move it to the one you want to delete.", null);
    if (list.freed.includes(node)) return refuse("Already deleted", "Deleting the same node twice can crash your program.", node);
    const used = [...reach(list.vars.head)].includes(node) || list.vars.head === node, before = lost().length;
    save(() => { list.freed.push(node); });
    const cut = lost().length > before;
    const early = used || cut;
    finish("delete gone;", early, early ? v(node) + " was deleted too early. Press Undo to try another way." : v(node) + " is deleted.");
    if (early) warn("You deleted " + v(node) + " too early", (list.vars.head === node ? "head" : "A wire in the list") + " still leads to where it was. That’s a dangling pointer. Move it first, then delete.", node, true);
  }
  function finish(text, bad, message) {
    lines.push({ text, bad });
    solvedNow = solved();
    checked = false;
    revealed = 0;
    say(message, bad ? "wrong" : "");
    clearOutput();
    draw();
  }

  // ---------- Pop-ups ----------
  // refuse: the code can't be written, so nothing moved. warn: C++ allows it, but it broke something.
  let noticeFrom = null;
  const refuse = (title, text, node) => { say("That move didn’t happen. Try another one."); warn(title, text, node, false); };
  function warn(title, text, node, canUndo) {
    const box = $("notice"), spot = spots[node] || spots.null || spots.head, k = size.k;
    $("noticeTitle").textContent = title;
    $("noticeText").textContent = text;
    $("noticeUndo").hidden = !canUndo;
    box.hidden = false;
    const w = box.offsetWidth, h = box.offsetHeight, left = Math.max(12, Math.min(size.w - w - 12, spot.x - w / 2));
    // Above the lantern when there is room, or below it.
    const above = spot.y - 128 * k - h, below = above < 8 && spot.y + 70 * k + h < size.h;
    box.classList.toggle("is-below", below);
    box.style.left = left + "px";
    box.style.top = (below ? spot.y + 70 * k : Math.max(8, above)) + "px";
    box.style.setProperty("--tip", Math.max(28, Math.min(w - 28, spot.x - left)) + "px");
    noticeFrom = svg.contains(document.activeElement) && document.activeElement.matches(":focus-visible") ? document.activeElement : null;
    if (noticeFrom) $("noticeOk").focus({ preventScroll: true });
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" });
  }
  function closeNotice() {
    $("notice").hidden = true;
    noticeFrom?.focus({ preventScroll: true });
    noticeFrom = null;
  }

  // ---------- Checking the lanterns ----------
  function check() {
    if (!lines.length) return say("Nothing has moved yet. Move a plug or a tag first.");
    print();
    if (solvedNow) {
      checked = true;
      revealed = 0;
      markDone(lampsDone);
      say(task().win(), "good");
      return draw();
    }
    const t = task(), dark = lost(), out = t.frees === undefined ? null : at(t.frees);
    say(t.looks ? "Not finished yet. " + (list.steps.slow > list.steps.fast ? "It’s fast’s turn in this round." : setup.task === "loop" ? "slow and fast haven’t met." : "fast can still take two more steps.") :
      dark.length ? tellLost(dark) :
      loops() ? "Not yet. The wires go round in a circle, so printing never stops." :
      list.freed.length && !list.freed.includes(out) ? "Not yet. The wrong lantern was deleted. Undo and check where gone is." :
      out && !list.freed.includes(out) && !reach(list.vars.head).includes(out) ? "The list reads correctly, but " + v(out) + " is still in memory. One thing is left to do." :
      "Not yet. Look at the output. Which lantern is missing, extra or in the wrong place?", "wrong");
  }
  // Plays her own moves again, with the line of C++ beside each one.
  async function steps() {
    const shots = [...history, snapshot()].map(JSON.parse), mine = ++turn;
    replay = shots.at(-1);
    revealed = 0;
    Object.assign(list, JSON.parse(history[0]));
    say("These are your own moves, one line at a time.");
    draw();
    for (let i = 1; i < shots.length; i++) {
      await pause(850);
      if (mine !== turn) return;
      Object.assign(list, JSON.parse(JSON.stringify(shots[i])));
      revealed = i;
      draw();
    }
    replay = null;
    say("That’s your whole solution. Can you write it yourself now?");
    draw();
  }
  // Stops anything that is playing. A replay jumps to its last move.
  function halt() {
    turn++;
    closeNotice();
    if (!replay) return;
    Object.assign(list, replay);
    replay = null;
    revealed = lines.length;
    draw();
  }

  // ---------- Writing the code ----------
  // In TASKS, [[answer¦another answer]] marks a blank.
  const BLANK = /\[\[(.*?)\]\]/;
  const whole = t => t.code.replace(/\[\[(.*?)(¦.*?)?\]\]/g, "$1");
  const paint = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\/\/.*/g, "<i>$&</i>");
  // Spaces, NULL and the order around == or != don't change the meaning, so they don't matter here.
  function tidy(text, like = "") {
    let x = text.replace(/[→⟶]/g, "->").replace(/\(\*(\w+)\)\./g, "$1->").replace(/\s+/g, "").replace(/;$/, "").replace(/\bNULL\b/g, "nullptr");
    while (/^\([^()]*\)$/.test(x)) x = x.slice(1, -1);
    if (/!=nullptr/.test(like.replace(/\s/g, "")) && /^[\w>-]+$/.test(x)) x += "!=nullptr";
    const sides = x.match(/^(.+?)(==|!=)(.+)$/);
    return sides ? [sides[1], sides[3]].sort().join(sides[2]) : x;
  }
  function drawBlanks() {
    const box = $("blanks"), saved = typed[setup.task] ||= [];
    let n = 0;
    box.innerHTML = task().code.replace(/ {4}/g, "\t").split(BLANK).map((bit, i) => {
      if (i % 2 === 0) return paint(bit);
      const size = Math.max(8, Math.ceil((bit.split("¦")[0].length + 2) / 2) * 2);
      return `<input aria-label="Blank ${++n}" style="width:calc(${size}ch + 18px)" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">`;
    }).join("");
    [...box.querySelectorAll("input")].forEach((el, i) => {
      el.value = saved[i] || "";
      el.addEventListener("input", () => { saved[i] = el.value; el.removeAttribute("aria-invalid"); if (codeRight) { codeRight = false; draw(); } });
    });
  }
  function checkCode() {
    const boxes = [...$("blanks").querySelectorAll("input")], answers = [...task().code.matchAll(/\[\[(.*?)\]\]/g)].map(m => m[1].split("¦"));
    const right = boxes.map((el, i) => answers[i].some(a => tidy(el.value, a) === tidy(a)));
    boxes.forEach((el, i) => { if (el.value.trim()) el.setAttribute("aria-invalid", !right[i]); else el.removeAttribute("aria-invalid"); });
    const wrong = right.indexOf(false);
    if (wrong < 0) {
      codeRight = true;
      markDone(codeDone);
      draw();
      return run();
    }
    const text = boxes[wrong].value, a = answers[wrong][0], good = right.filter(Boolean).length;
    const why = !text.trim() ? task().tips[wrong] :
      tidy(text, a).toLowerCase() === tidy(a).toLowerCase() ? "Check the capital letters. C++ treats head and Head as different names." :
      /\w\.next/.test(text) ? "That name is a pointer, so use -> and not a dot." :
      /[^=!<>]=[^=]/.test(text) && /==|!=/.test(a) ? "One = changes a pointer. To compare, you need two signs." : task().tips[wrong];
    say(good + " of " + boxes.length + " right. Blank " + (wrong + 1) + ": " + why, "wrong");
    boxes[wrong].focus();
  }
  // Runs the finished function on the lanterns.
  async function run() {
    fresh();
    codeRight = true;
    clearOutput();
    draw();
    const mine = ++turn;
    say("Every blank is right! Watch your code run.", "good");
    let step;
    while (!solvedNow && (step = task().next())) {
      await pause(900);
      if (mine !== turn) return;
      if (step.who === "free") free(); else move(step.who, step.to);
      codeRight = true;
      say("Every blank is right! Watch your code run.", "good");
    }
    await pause(500);
    if (mine !== turn) return;
    say("Your code works. " + task().about, "good");
    draw();
    print();
  }
  function setMode(to) {
    if (to === mode) return;
    release();
    if (to === "lamps") return start();
    halt();
    fresh();
    mode = "write";
    clearOutput();
    drawBlanks();
    say("Fill in the blanks. The names are already there, so use the same ones.");
    draw();
    $("blanks").querySelector("input").focus({ preventScroll: true });
  }

  function undo() {
    if (!history.length) return;
    Object.assign(list, JSON.parse(history.pop()));
    lines.pop();
    solvedNow = lines.length > 0 && solved();
    checked = false;
    revealed = 0;
    clearOutput();
    say("Back one step. What will you move now?");
    draw();
  }
  let turn = 0;   // Goes up whenever she does something, so an old animation knows to stop.
  function start() {
    turn++;
    closeNotice();
    const t = task(), most = t.place ? t.place.to(setup.old.length) : 0;
    if (t.place) setup.place = Math.min(most, Math.max(t.place.from, setup.place));
    mode = "lamps";
    fresh();
    clearOutput();
    build();
    const title = $("title");
    title.replaceChildren(...t.title().map((part, i) => i % 2 ? Object.assign(document.createElement("b"), { textContent: part }) : String(part)));
    $("lead").textContent = t.looks ? "Move the tags along the wires.\nEvery move is one line of C++." : t.vars ? "Move the plugs and the name tags.\nEvery move is one line of C++." : "Pull a plug and fix it to another lantern.\nEvery move is one line of C++.";
    say(t.first());
    $("whole").open = false;
    $("wholeText").textContent = t.about;
    $("fn").innerHTML = paint(whole(t));
    for (const tab of $("tabs").children) tab.setAttribute("aria-pressed", tab.dataset.task === setup.task);
    layout();
    draw();
  }
  function say(text, tone = "") {
    $("say").textContent = text;
    $("say").className = tone && "is-" + tone;
  }

  // ---------- Small helpers for what plays by itself ----------
  const pause = ms => new Promise(done => setTimeout(done, still.matches ? ms / 3 : ms));
  function nudge(n) {
    const el = $("lamp-" + n);
    el.classList.remove("is-walked");
    el.getBoundingClientRect();
    el.classList.add("is-walked");
  }
  // ---------- Output ----------
  let printing = 0;
  function clearOutput() {
    printing++;
    $("screen").textContent = mode === "write" ? "Your code will print here." : "Your list will print here.";
    $("verdict").textContent = "";
  }
  async function print() {
    const mine = ++printing, seen = reach(list.vars.head), end = seen.length ? list.next[seen.at(-1)] : list.vars.head;
    const round = !!end && seen.includes(end);
    const screen = $("screen"), add = (text, cls) => { const s = document.createElement("span"); s.textContent = text; if (cls) s.className = cls; screen.append(s); };
    screen.textContent = $("verdict").textContent = "";
    for (const n of seen) {
      add(v(n), "lit");
      nudge(n);
      await pause(380);
      if (mine !== printing) return;
    }
    if (round) add("↻ back to " + v(end) + ", and it never stops");
    else if (end) add("✕ the next one was deleted, so this can crash");
    else if (!seen.length) add("The list is empty.");
    const missing = nodes().filter(n => !seen.includes(n) && !list.freed.includes(n));
    const parts = [];
    if (missing.length) parts.push(names(missing) + (missing.length > 1 ? " didn’t print, because head can’t reach them." : " didn’t print, because head can’t reach it."));
    $("verdict").textContent = parts.join(" ");
  }

  // ---------- Drawing ----------
  const make = (tag, attrs = {}, parent, html = "") => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    el.innerHTML = html;
    if (parent) parent.append(el);
    return el;
  };
  // These drawings are shared with the tutorial.
  const LAMP = `
      <circle class="glow" r="128" fill="url(#glow)"/><ellipse class="glow" cy="102" rx="104" ry="17" fill="url(#glow)"/>
      <path class="pole" d="M50 104V-44Q50-74 22-74 0-74 0-60"/><path class="pole" d="M50 104V-44Q50-74 22-74 0-74 0-60"/>
      <path class="cover" d="M2-75Q22-93 48-69 38-79 22-78 10-78 2-75Z"/>
      <circle class="empty" r="36"/><circle class="ring" r="58"/>
      <g class="lamp">
        <path class="paper stroke" d="M-22-38Q0-43 22-38 40-22 38 2 37 24 21 37 0 42-21 37-38 23-38 0-39-23-22-38Z"/>
        <path class="ribs" d="M-34-19Q0-26 34-19M-38 1Q0-4 38 1M-33 21Q0 27 33 20"/>
        <path class="cap stroke" style="fill:var(--wood)" d="m-19-49 38-1 4 12q-23-4-46 0Zm2 87q17 4 34 0l-3 10h-28Z"/>
        <path class="cover" d="M-23-47q8-13 23-12 16-1 23 11-22 5-46 1Z"/>
        <text class="val" y="10"></text>
      </g>`;
  const HEAD = `
      <path class="pole" d="M0 96V-6"/><path class="pole" d="M0 96V-6"/>
      <path class="stroke" style="fill:#FFF1CC" d="M-36-35 27-37Q33-37 37-33L49-20Q53-16 49-12L37 0Q33 4 27 4L-36 5Q-43 5-43-2V-28Q-43-35-36-35Z"/><text class="name" x="-1" y="-11">head</text>
      <rect class="stroke" style="fill:var(--brass)" x="-11" y="14" width="22" height="24" rx="6"/>`;
  const PLUG = `<path class="stroke" d="M-5-5H4M-5 5H4"/><path class="body stroke" style="fill:var(--coral)" d="M-25-6q9-6 19-5V11q-11 1-19-5Z"/>`;
  const SIGN = `
      <path class="pole" d="M0 96V-6"/><path class="pole" d="M0 96V-6"/><circle class="ring" r="58" cy="-6"/>
      <rect class="stroke" style="fill:#FFF1CC" x="-43" y="-34" width="86" height="38" rx="11"/><text class="name" y="-10">nullptr</text>
      <path d="M-34 100Q-24 78 0 80 27 78 36 100Z" fill="#F4F9FC" stroke="var(--pen)" stroke-width="3" stroke-linejoin="round"/>`;
  window.lanternArt = { LAMP, HEAD, PLUG, SIGN, TAGS };

  let size = { k: 1 }, spots = {}, built = "", frame = 0, picked = null, near = null;
  let wires = {}, tags = {};   // What is drawn for each wire and each name tag.
  const signNeeded = () => { const t = task(); return !t.adds && setup.task !== "loop"; };

  function build() {
    const key = setup.task + setup.old.length;
    if (key === built) return;
    built = key;
    release();
    svg.replaceChildren();
    wires = {};
    tags = {};
    const t = task();
    make("defs", {}, svg, `<radialGradient id="glow"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".85"/><stop offset=".4" stop-color="#FFCB58" stop-opacity=".34"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient>`);
    const behind = make("g", {}, svg);   // Wires run behind the lanterns, so they never hide a number.
    make("g", { id: "lamp-head" }, svg, HEAD);
    if (signNeeded()) target(make("g", { id: "lamp-null", class: "lantern", role: "button", "aria-label": "nullptr" }, svg, SIGN + `<text class="unused" y="122">unused pointers</text>`), "null");
    for (const n of nodes()) target(make("g", { id: "lamp-" + n, class: "lantern", role: "button" }, svg, LAMP), n);
    for (const key of ["head", ...nodes()]) {
      const g = make("g", {}, behind);
      wires[key] = { g, edge: make("path", { class: "wire edge" }, g), core: make("path", { class: "wire core" }, g), flow: make("path", { class: "wire flow" }, g), field: make("text", { class: "field" }, svg, key === "head" ? "" : "next") };
    }
    for (const key in wires) {   // Plugs and tags go last so they are always on top.
      wires[key].el = make("g", { class: "plug" + (t.looks ? " is-fixed" : ""), role: "button" }, svg, `
        <circle class="hit" cx="-14" r="24"/><circle class="halo" cx="-13" r="20"/> ${PLUG}`);
      if (!t.looks) handle(wires[key].el, key);
    }
    for (const name of Object.keys(list.vars).filter(n => n !== "head")) {
      const w = name.length * 9.2 + 24, r = w / 2, shape = `M${-r + 11}-13H${r - 11}A11 11 0 0 1 ${r} -2V2A11 11 0 0 1 ${r - 11} 13H7L0 21-7 13H${-r + 11}A11 11 0 0 1 ${-r} 2V-2A11 11 0 0 1 ${-r + 11}-13Z`;
      const moves = name !== "newnode", el = make("g", { class: "tag" + (moves ? " can-move" : "") }, svg, `
        <rect class="hit" x="${-r - 4}" y="-19" width="${w + 8}" height="40" rx="18"/><path class="halo" d="${shape}"/><path class="paper2" d="${shape}" fill="${TAGS[name]}"/><text y="5">${name}</text>`);
      tags[name] = { el };
      if (moves) { el.setAttribute("role", "button"); handle(el, name); }
    }
  }
  function target(el, n) {
    const to = n === "null" ? null : n;
    el.addEventListener("click", () => { if (picked && !picked.drag) drop(to); });
    el.addEventListener("keydown", e => { if (picked && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); drop(to); } });
  }
  const targets = () => [...nodes(), ...(signNeeded() ? ["null"] : [])];

  // Lanterns fill a row and then turn back, so a wire never has to cross the whole scene.
  function layout() {
    const w = night.clientWidth, wide = w >= 1000, small = w < 700, k = small ? (w < 345 ? .68 : .78) : wide ? 1.04 : .94;
    const order = list.order, t = task();
    const flow = setup.task === "front" ? ["new", "head", ...order] : setup.task === "end" ? ["head", ...order, "new"] : ["head", ...order, ...(signNeeded() ? ["null"] : [])];
    let cols = small ? 3 : Math.max(4, Math.min(7, Math.floor(w / 178)));
    if (flow.length > cols && flow.length <= cols * 2 && !small) cols = Math.ceil(flow.length / 2);
    const used = Math.min(cols, flow.length), step = Math.min(small ? 200 : 235, (w - (small ? 26 : 60)) / used), left = (w - step * used) / 2 - (small ? 6 : 8);
    const top = $("intro").offsetTop + $("intro").offsetHeight + 128 * k, tall = 224 * k;
    spots = {};
    flow.forEach((key, i) => {
      const row = Math.floor(i / cols), c = row % 2 ? used - 1 - i % cols : i % cols;
      spots[key] = { x: left + (c + .5) * step, y: top + row * tall + [4, 20, -6, 14, -10, 16, 0, 12, -4][i] * k };
    });
    let rows = Math.ceil(flow.length / cols);
    if (setup.task === "between") {
      const a = spots[order[setup.place]], b = spots[order[setup.place + 1]];
      spots.new = { x: Math.max(left + 40, (a.x + b.x) / 2), y: top + rows * tall };
      rows++;
    }
    const h = Math.max(440, Math.round(top + (rows - 1) * tall + 172 * k + 24));
    size = { w, h, k };
    night.style.height = h + "px";
    night.style.setProperty("--panel-top", $("intro").offsetHeight + 10 + "px");
    // A very wide scene would show only the hills, so it is moved down to keep the mountains in view.
    night.querySelector(".land").setAttribute("preserveAspectRatio", w / h > 2.6 ? "xMidYMid slice" : "xMidYMax slice");
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    for (const key in spots) $("lamp-" + key).setAttribute("transform", `translate(${spots[key].x} ${spots[key].y}) scale(${k})`);
    wake();
  }

  // Where a wire starts, and where its plug rests: in the side of a lantern, or loose for nullptr.
  function socket(key) {
    const s = spots[key], k = size.k;
    return { x: s.x, y: s.y + (key === "head" ? 38 : 48) * k };
  }
  const ends = key => key === "head" ? list.vars.head : list.next[key];
  function rest(key) {
    const to = ends(key), k = size.k, s = spots[key];
    if (!to) return { x: s.x - 26 * k, y: s.y + 108 * k, turn: 155 };
    const t = spots[to], fromLeft = s.x < t.x - 1;
    const same = Object.keys(wires).filter(o => ends(o) === to && !list.freed.includes(o) && spots[o].x < t.x - 1 === fromLeft);
    return { x: t.x + (fromLeft ? -40 : 40) * k, y: t.y + (Math.max(0, same.indexOf(key)) - (same.length - 1) / 2) * 27 * k, turn: fromLeft ? 0 : 180 };
  }
  function perch(name) {
    const on = list.vars[name] || "null", s = spots[on] || spots.head, k = size.k;
    const same = Object.keys(tags).filter(o => (list.vars[o] || "null") === on);
    return { x: s.x + (on === "null" ? 0 : 6 * k), y: s.y - ((on === "null" ? 58 : 100) + same.indexOf(name) * 33) * k };
  }

  function draw() {
    const lit = reach(list.vars.head), dark = lost();
    for (const n of nodes()) {
      const el = $("lamp-" + n), state = list.freed.includes(n) ? "freed" : lit.includes(n) ? "lit" : dark.includes(n) ? "lost" : "off";
      el.style.setProperty("--wait", (state === "lit" ? lit.indexOf(n) : Math.max(0, dark.indexOf(n))) * .14 + "s");
      for (const s of ["lit", "lost", "freed"]) el.classList.toggle("is-" + s, state === s);
      el.querySelector(".val").textContent = v(n);
      el.setAttribute("aria-label", "Lantern " + v(n) + ", " + { lit: "lit", lost: "lost and dark", freed: "deleted", off: "not reached from head" }[state]);
      wires[n].g.classList.toggle("is-gone", state === "freed");
      wires[n].el.classList.toggle("is-gone", state === "freed");
      wires[n].field.classList.toggle("is-gone", state === "freed");
    }
    for (const key in wires) {
      const live = key === "head" || lit.includes(key), to = ends(key), broken = list.freed.includes(to);
      wires[key].core.classList.toggle("is-live", live && !broken);
      wires[key].core.classList.toggle("is-broken", broken);
      wires[key].flow.classList.toggle("is-live", live && !!to && !broken);
      wires[key].el.setAttribute("aria-label", (key === "head" ? "head" : v(key) + "’s next") + " plug, " + (!to ? "nullptr, not plugged in" : broken ? "leads to a deleted lantern" : "goes to " + v(to)));
    }
    for (const name in tags) tags[name].el.setAttribute("aria-label", name + " tag, " + (list.vars[name] ? "on " + v(list.vars[name]) : "nullptr"));
    $("lamp-null")?.classList.toggle("is-empty", !Object.keys(tags).some(name => list.vars[name] === null));
    writeCode();
    const t = task(), writing = mode === "write", all = revealed === lines.length, has = lampsDone.includes(setup.task), wrote = codeDone.includes(setup.task);
    const hide = { free: t.frees === undefined || writing || checked, check: writing ? codeRight : checked, write: writing || !checked, steps: writing || !checked || (all && !replay), undo: writing, again: writing,
      next: writing ? !codeRight : !checked || !all, code: writing || (!revealed && !replay), blanks: !writing, whole: writing || !(has || wrote), locked: writing || has || wrote };
    for (const id in hide) $(id).hidden = hide[id];
    $("check").textContent = writing ? "Check my code" : t.looks ? "Check my answer" : "Check my list";
    $("undo").disabled = !history.length;
    $("undo").classList.toggle("is-wanted", !!lines.at(-1)?.bad);
    $("again").disabled = !history.length;
    $("steps").disabled = !!replay;
    $("next").classList.toggle("go", wrote);
    $("write").classList.toggle("go", !wrote);
    const keys = Object.keys(TASKS), left = keys.slice(keys.indexOf(setup.task) + 1).concat(keys).find(k => k !== setup.task && !(lampsDone.includes(k) && codeDone.includes(k)));
    $("next").dataset.task = left || "";
    $("next").textContent = left ? "Next: " + TASKS[left].tab : "Try a random list";
    for (const [id, name, ok, on] of [["modeLamps", "1. Lanterns", has, !writing], ["modeCode", "2. Code", wrote, writing]]) {
      $(id).innerHTML = name + (ok ? '<span class="tick" aria-label="done">✓</span>' : "");
      $(id).classList.toggle("is-done", ok);
      $(id).setAttribute("aria-pressed", on);
    }
    $("modeCode").disabled = !has && !wrote;
    $("modeCode").title = has || wrote ? "" : "Finish the lanterns first";
    wake();
  }
  function writeCode() {
    const code = $("code"), t = task();
    const add = (text, cls) => { const li = document.createElement("li"); li.textContent = text; li.className = cls; code.append(li); };
    code.replaceChildren();
    if (t.adds) add("ListNode* newnode = new ListNode(" + setup.x + ");", "is-given");
    for (const name in t.vars) add("ListNode* " + name + " = " + (t.vars[name] === null ? "nullptr" : "head") + ";", "is-given");
    lines.slice(0, revealed).forEach((line, i) => add(line.text, (line.bad ? "is-bad " : "") + (i === revealed - 1 ? "is-new" : "")));
    code.scrollTop = code.scrollHeight;
  }

  // ---------- Wires swing on small springs ----------
  function wake() { if (!frame) frame = requestAnimationFrame(tick); }
  function pull(o, key, goal, stiff, damp) {
    o[key + "v"] = (o[key + "v"] || 0) * damp + (goal - o[key]) * stiff;
    o[key] += o[key + "v"];
    return Math.abs(goal - o[key]) + Math.abs(o[key + "v"]);
  }
  function tick(time) {
    let moving = 0;
    // Runs at the same speed on any screen: one step for each 1/60 s.
    if (!still.matches && tick.last && time - tick.last < 12) { frame = requestAnimationFrame(tick); return; }
    const steps = Math.min(4, Math.max(1, Math.round((time - (tick.last || time - 16)) / 16.7))), k = size.k;
    tick.last = time;
    const spring = (o, goal, held) => {
      if (!o.p || still.matches) { o.p = { ...goal }; return false; }
      for (let i = 0; i < steps; i++) for (const c in goal) moving = Math.max(moving, pull(o.p, c, goal[c], held ? .5 : .06, held ? .3 : .76));
      return true;
    };
    for (const key in wires) {
      const w = wires[key], s = socket(key), held = picked?.drag && picked.who === key;
      const swing = spring(w, held ? { x: picked.x, y: picked.y, turn: near && near !== "null" ? (spots[near].x > s.x ? 0 : 180) : w.p?.turn ?? 0 } : rest(key), held);
      // A wire climbing to a lantern almost straight above swings out, so it doesn't cross its own lantern.
      const out = s.y - w.p.y > 90 && Math.abs(s.x - w.p.x) < 150 * k ? 62 * k : 0;
      const m = { x: (s.x + w.p.x) / 2 + out, y: (s.y + w.p.y) / 2 + 20 + Math.min(120, Math.hypot(s.x - w.p.x, s.y - w.p.y) * .16) };
      if (!swing || !w.m) w.m = m;
      else for (let i = 0; i < steps; i++) moving = Math.max(moving, pull(w.m, "x", m.x, .07, .86), pull(w.m, "y", m.y, .07, .86));
      const a = w.p.turn * Math.PI / 180, end = { x: w.p.x - 25 * k * Math.cos(a), y: w.p.y - 25 * k * Math.sin(a) };
      const d = `M${s.x} ${s.y}Q${2 * w.m.x - (s.x + end.x) / 2} ${2 * w.m.y - (s.y + end.y) / 2} ${end.x} ${end.y}`;
      for (const part of ["edge", "core", "flow"]) w[part].setAttribute("d", d);
      w.el.setAttribute("transform", `translate(${w.p.x} ${w.p.y}) rotate(${w.p.turn}) scale(${k})`);
      w.field.setAttribute("x", s.x + 9);
      w.field.setAttribute("y", s.y + 3);
    }
    for (const name in tags) {
      const t = tags[name], held = picked?.drag && picked.who === name;
      spring(t, held ? { x: picked.x, y: picked.y } : perch(name), held);
      t.el.setAttribute("transform", `translate(${t.p.x} ${t.p.y}) scale(${Math.max(.84, k)})`);
    }
    if (moving > .06 || picked?.drag) frame = requestAnimationFrame(tick);
    else { frame = 0; tick.last = 0; }
  }

  // ---------- Dragging, tapping and the keyboard ----------
  const part = who => (wires[who] || tags[who]).el;
  function handle(el, who) {
    el.setAttribute("tabindex", 0);
    el.addEventListener("pointerdown", e => grab(who, e));
    el.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      if (picked?.who === who) release(); else pick(who);
    });
  }
  function pick(who) {
    release();
    if (mode === "write") return warn("You’re writing the code now", "Go back to 1. Lanterns to move things.", isVar(who) ? list.vars[who] : who, false);
    halt();
    picked = { who };
    svg.classList.add("is-picking");
    part(who).classList.add("is-held");
    for (const n of targets()) $("lamp-" + n).setAttribute("tabindex", 0);
    say("You’re holding " + (isVar(who) ? who : v(who) + "’s next") + ". Choose the lantern it should point to.");
  }
  function release() {
    if (!picked) return;
    part(picked.who).classList.remove("is-held");
    svg.classList.remove("is-picking");
    for (const n of targets()) { $("lamp-" + n).classList.remove("is-near"); $("lamp-" + n).removeAttribute("tabindex"); }
    picked = near = null;
    wake();
  }
  function drop(to) {
    const who = picked.who, byKey = svg.contains(document.activeElement);
    release();
    move(who, to);
    if (byKey) {
      if ($("notice").hidden) part(who).focus({ preventScroll: true });
      else noticeFrom = part(who);
    }
  }
  function grab(who, e) {
    if (e.button) return;
    e.preventDefault();
    if (picked?.who === who) return release();
    // While something is in hand, a tap on a plug or tag means the lantern under it.
    if (picked) {
      const box = svg.getBoundingClientRect(), hit = closest(e.clientX - box.left, e.clientY - box.top);
      if (hit) return drop(hit === "null" ? null : hit);
    }
    pick(who);
    if (!picked) return;
    const box = svg.getBoundingClientRect(), begin = { x: e.clientX, y: e.clientY }, el = part(who);
    el.setPointerCapture(e.pointerId);
    const go = ev => {
      if (picked?.who !== who) return;
      if (!picked.drag && Math.hypot(ev.clientX - begin.x, ev.clientY - begin.y) < 7) return;
      Object.assign(picked, { drag: true, x: ev.clientX - box.left, y: ev.clientY - box.top });
      near = closest(picked.x, picked.y);
      for (const n of targets()) $("lamp-" + n).classList.toggle("is-near", n === near);
      wake();
    };
    const stop = ev => {
      for (const type of ["pointermove", "pointerup", "pointercancel"]) el.removeEventListener(type, type === "pointermove" ? go : stop);
      if (!picked?.drag) return;   // A tap keeps it in hand until a lantern is chosen.
      if (near && ev.type === "pointerup") drop(near === "null" ? null : near);
      else { release(); say("It slipped back. Let go when a lantern has a ring around it."); }
    };
    el.addEventListener("pointermove", go);
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);
  }
  // Tags hang above their lantern, so the area reaches further up than down.
  function closest(x, y) {
    const k = size.k, best = targets().map(n => [Math.hypot(spots[n].x - x, (spots[n].y - y) * (y < spots[n].y ? .62 : 1)), n]).sort((a, b) => a[0] - b[0])[0];
    return best[0] < 76 * k ? best[1] : null;
  }

  // ---------- Making her own list ----------
  const number = text => /^\s*-?\d+\s*$/.test(text) && +text >= -99 && +text <= 999 ? +text : null;
  const roll = (from, to) => from + Math.floor(Math.random() * (to - from + 1));
  function random() {
    const t = task(), used = new Set();
    const n = roll(Math.max(3, t.min), 6);
    while (used.size < n + 1) used.add(roll(1, 99));
    [setup.x, ...setup.old] = used;
    if (t.place) setup.place = roll(t.place.from, t.place.to(n));
    $("random").classList.remove("is-rolling");
    $("random").getBoundingClientRect();
    $("random").classList.add("is-rolling");
    start();
    if (!$("panel").hidden) fillPanel();
  }
  function fillPanel() {
    const t = task(), n = setup.old.length;
    $("count").textContent = n;
    $("fewer").disabled = n <= t.min;
    $("more").disabled = n >= MAX;
    $("vals").replaceChildren(...setup.old.map((x, i) => {
      const box = Object.assign(document.createElement("input"), { value: x, inputMode: "numeric", maxLength: 3, autocomplete: "off" });
      box.setAttribute("aria-label", "Value of the " + nth(i) + " lantern");
      return box;
    }));
    $("newRow").hidden = !t.adds;
    $("newVal").value = setup.x;
    $("placeRow").hidden = !t.place;
    if (t.place) {
      $("placeLabel").textContent = t.place.label;
      $("place").replaceChildren(...setup.old.slice(t.place.from, t.place.to(n) + 1).map((x, i) => new Option(nth(i + t.place.from) + " (" + x + ")", i + t.place.from)));
      $("place").value = setup.place;
    }
    $("oops").textContent = "";
  }
  // Reads the boxes. A wrong or repeated number stays in its box with a note, and the old list is kept.
  function readPanel() {
    const boxes = [...$("vals").children, ...(task().adds ? [$("newVal")] : [])], seen = boxes.map(b => number(b.value));
    const bad = seen.map((x, i) => x === null || seen.indexOf(x) !== i);
    boxes.forEach((b, i) => b.setAttribute("aria-invalid", bad[i]));
    $("oops").textContent = seen.includes(null) ? "Use whole numbers from -99 to 999." : bad.includes(true) ? "Use each number once, so the lanterns are easy to tell apart." : "";
    if (bad.includes(true)) return false;
    const n = $("vals").children.length;
    const next = JSON.stringify([seen.slice(0, n), task().adds ? seen[n] : setup.x, task().place ? +$("place").value : setup.place]);
    if (next !== JSON.stringify([setup.old, setup.x, setup.place])) {
      [setup.old, setup.x, setup.place] = JSON.parse(next);
      start();
    }
    return true;
  }
  function resize(by) {
    if (!readPanel()) return;
    if (by < 0) setup.old.pop();
    else {
      let x = Math.min(99, setup.old.at(-1) + 10);
      while (setup.old.includes(x) || x === setup.x) x = roll(1, 99);
      setup.old.push(x);
    }
    start();
    fillPanel();
  }
  function openPanel(open) {
    $("panel").hidden = !open;
    $("edit").setAttribute("aria-expanded", open);
    if (open) fillPanel();
  }

  // ---------- Finished tasks ----------
  // Lanterns and code are kept apart, because each one turns half of a tab green.
  const load = key => {
    try { const got = JSON.parse(localStorage.getItem(key)); return Array.isArray(got) ? got : []; } catch (e) { return []; }
  };
  const lampsDone = load("lantern-done-v1"), codeDone = load("lantern-code-v1");
  function markDone(which) {
    if (!which.includes(setup.task)) which.push(setup.task);
    try { localStorage.setItem(which === codeDone ? "lantern-code-v1" : "lantern-done-v1", JSON.stringify(which)); } catch (e) { /* The ticks just won't be kept. */ }
    drawTicks();
  }
  function drawTicks() {
    for (const tab of $("tabs").children) {
      const lamps = lampsDone.includes(tab.dataset.task), code = codeDone.includes(tab.dataset.task);
      const text = lamps && code ? "lanterns and code done" : lamps ? "lanterns done" : code ? "code done" : "";
      tab.classList.toggle("is-done", lamps && code);
      tab.classList.toggle("is-half", lamps !== code);
      tab.title = text;
      tab.innerHTML = TASKS[tab.dataset.task].tab + (text ? `<span class="tick" role="img" aria-label="${text}">${lamps && code ? "✓✓" : "✓"}</span>` : "");
    }
  }
  function open(name) {
    release();
    setup.task = name;
    const least = task().min;
    while (setup.old.length < least) setup.old.push(Math.max(...setup.old, setup.x) + 10);
    if (task().place) setup.place = Math.min(task().place.to(setup.old.length), Math.max(1, task().place.from));
    openPanel(false);
    start();
    const tab = [...$("tabs").children].find(b => b.dataset.task === name), box = $("tabs");
    box.scrollLeft = tab.offsetLeft - box.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2;
    try { history_.replaceState(null, "", "#" + name); } catch (e) { /* Not needed to work. */ }
  }
  const history_ = window.history;

  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!$("notice").hidden) closeNotice();
    else if (picked) { release(); say("You put it back."); }
    else if (!$("panel").hidden) { openPanel(false); $("edit").focus(); }
  });
  $("undo").addEventListener("click", () => { release(); halt(); undo(); });
  $("again").addEventListener("click", () => { release(); start(); });
  $("free").addEventListener("click", () => { release(); halt(); free(); });
  $("next").addEventListener("click", () => { if ($("next").dataset.task) open($("next").dataset.task); else random(); night.scrollIntoView({ block: "start", behavior: still.matches ? "auto" : "smooth" }); });
  $("random").addEventListener("click", () => { release(); random(); });
  $("edit").addEventListener("click", () => openPanel($("panel").hidden));
  $("fewer").addEventListener("click", () => resize(-1));
  $("more").addEventListener("click", () => resize(1));
  $("panel").addEventListener("change", () => { if (readPanel()) fillPanel(); });
  $("panel").addEventListener("submit", e => { e.preventDefault(); if (readPanel()) { openPanel(false); $("edit").focus(); } });
  $("noticeOk").addEventListener("click", closeNotice);
  $("noticeUndo").addEventListener("click", () => { release(); halt(); undo(); });
  $("check").addEventListener("click", () => { release(); if (mode === "write") checkCode(); else { halt(); check(); } });
  $("blanks").addEventListener("submit", e => { e.preventDefault(); checkCode(); });
  $("blanks").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); checkCode(); } });
  $("steps").addEventListener("click", () => { release(); steps(); });
  $("write").addEventListener("click", () => setMode("write"));
  $("modeCode").addEventListener("click", () => setMode("write"));
  $("modeLamps").addEventListener("click", () => setMode("lamps"));
  window.addEventListener("hashchange", () => { const name = location.hash.slice(1); if (TASKS[name] && name !== setup.task) open(name); });

  night.querySelector(".flakes").innerHTML = Array.from({ length: 22 }, (_, i) =>
    `<i style="--x:${(i * 37 + 11) % 100}%;--d:${2 + i % 3}px;--t:${11 + i * 7 % 9}s;--w:-${i * 5 % 17}s;--drift-x:${i % 2 ? 46 : -34}px"></i>`).join("");
  $("tabs").append(...Object.keys(TASKS).map(name => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.dataset.task = name;
    tab.addEventListener("click", () => open(name));
    return tab;
  }));
  drawTicks();
  open(TASKS[location.hash.slice(1)] ? location.hash.slice(1) : "front");
  let width = 0;
  new ResizeObserver(() => {
    if (night.clientWidth === width) return;
    width = night.clientWidth;
    for (const o of [...Object.values(wires), ...Object.values(tags)]) o.p = null;
    closeNotice();
    layout();
  }).observe(night);
  document.fonts?.ready.then(layout);
})();
