// The binary tree tasks, in order. The fields are the same as in snowman-tasks.js.
(() => {
  const M = TrailModel, { L, R } = M, ok = text => ({ setup: { text } }), no = error => ({ error });
  const go = slot => ({ kind: "go", slot }), RET = { kind: "return" };
  const halves = text => { const [a, b = ""] = text.split("/"); return [M.parse(a).v, b.trim()]; };
  const orders = ["preorder", "inorder", "postorder"], nil = x => `${x} == nullptr¦!${x}¦nullptr == ${x}¦${x} == NULL¦${x} == 0`;
  const isBst = v => { const ok = (i, r) => i >= M.SIZE || v[i] === null || (M.inside(v[i], r) && ok(L(i), [r[0], v[i]]) && ok(R(i), [v[i], r[1]])); return ok(0, [null, null]); };
  const height = (v, i = 0) => i >= M.SIZE || v[i] === null ? 0 : 1 + Math.max(height(v, L(i)), height(v, R(i)));
  const rows = v => v.filter(x => x !== null);
  // Returns the place for a new key, or the place that has it already.
  const spot = (v, key) => { let i = 0; while (i < M.SIZE && v[i] !== null && v[i] !== key) i = key < v[i] ? L(i) : R(i); return i; };
  const calls = text => text.split(",").map(part => { const [does, n] = part.trim().toLowerCase().split(/\s+/); return { does, v: Number(n) }; });
  // One tree, and what comes after the slash.
  function readTree(text, tail) {
    const [a, b, more] = text.split("/");
    if (more !== undefined || (tail && !b?.trim())) return no("Write the tree, then / and " + tail);
    if (!tail && b !== undefined) return no("Write only the tree here, like 4, 2, 6");
    const got = M.parse(a);
    if (!got.error && rows(got.v).length < 2) return no("Use at least 2 huts.");
    return got;
  }
  // A random tree with n huts. values(i) gives the number for the i-th place.
  function grow(rand, n, value) {
    const v = Array(M.SIZE).fill(null);
    v[0] = 0;
    for (let k = 1; k < n; k++) { const free = v.map((_, i) => i).filter(i => v[i] === null && v[M.up(i)] !== null && i); v[free[rand(0, Math.min(free.length - 1, 3))]] = 0; }
    return v.map((x, i) => x === null ? null : value(i));
  }
  const different = rand => { const used = []; return () => { let n; do n = rand(0, 30); while (used.includes(n)); used.push(n); return n; }; };
  function search(rand, n) { const v = Array(M.SIZE).fill(null); v[0] = rand(12, 20); for (let k = 0; k < 40 && rows(v).length < n; k++) { const key = rand(1, 30), i = spot(v, key); if (i < 7) v[i] = key; } return v; }
  const buttons = (kind, values) => values.map(value => ({ text: "return " + value + ";", op: () => ({ kind, value }) }));
  const RED = "A red line in My moves was a mistake. Go back to it with Undo.";
  const answers = (cards, mode) => (v, more) => M.make({ mode, v, cards: cards.map(c => ({ v: c })), visits: 0, ...more });
  const post = (v, i, visit) => { if (i >= M.SIZE || v[i] === null) return; post(v, L(i), visit); post(v, R(i), visit); visit(i); };

globalThis.TrailTasks = {
  walk: {
    tab: "Walk", start: { text: "4, 2, 6, 1, 3, 5, 7 / inorder" },
    title: "Walk the whole tree",
    lead: "Every hut does the same small job.\nThe sign shows the order.",
    first: "The skier starts at the root. Drag the skier down a trail to call the same function for that side. Press return; when a hut is finished. When should each hut print?",
    own: "Tree / preorder, inorder or postorder. Use - for a missing hut.",
    read(text) {
      const got = readTree(text, "preorder, inorder or postorder"), order = text.split("/")[1]?.trim().toLowerCase();
      return got.error ? got : orders.includes(order) ? ok(M.write(got.v) + " / " + order) : no("After the /, write preorder, inorder or postorder.");
    },
    roll: rand => M.write(grow(rand, rand(5, 7), different(rand))) + " / " + orders[rand(0, 2)],
    begin({ text }) { const [v, fn] = halves(text); return M.make({ mode: "walk", v, fn }); },
    buttons: [{ text: "cout << root->val;", op: () => ({ kind: "print" }) }, { text: "return;", op: () => RET }],
    out: s => s.ans,
    want: ({ text }) => TrailTasks.walk.plan({ text }).reduce((s, op) => M.apply(s, op).state, TrailTasks.walk.begin({ text })).ans,
    solved: (s, setup) => s.at === null && !s.bad && s.ans.join() === TrailTasks.walk.want(setup).join(),
    plan({ text }) {
      const [v, fn] = halves(text), moves = [];
      (function visit(i) {
        const print = () => moves.push({ kind: "print" }), side = k => { if (k < M.SIZE && v[k] !== null) { moves.push(go(k)); visit(k); } };
        if (fn === "preorder") print();
        side(L(i));
        if (fn === "inorder") print();
        side(R(i));
        if (fn === "postorder") print();
        moves.push(RET);
      })(0);
      return moves;
    },
    nudge: s => s.bad ? RED : s.at !== null ? "Hut " + s.v[s.at] + " hasn’t returned yet. Is everything below it finished?" : "Some huts haven’t printed.",
    win: "You did it with recursion! Every hut followed the same three steps.",
    about: "Each hut is visited once, so it is O(n) time. The calls that wait need O(h) space, where h is the height of the tree.",
    code: `void preorder(Node* root) {
    if (root == nullptr) return;
    cout << root->val << " ";
    preorder(root->left);
    «preorder(root->right)»;
}
void inorder(Node* root) {
    if (root == nullptr) return;
    «inorder(root->left)»;
    cout << root->val << " ";
    «inorder(root->right)»;
}
void postorder(Node* root) {
    if (root == nullptr) return;
    postorder(root->left);
    «postorder(root->right)»;
    cout << root->val << " ";
}`,
    tips: ["The left side is finished. What is still missing?", "Which side comes before the hut in inorder?", "Which side comes after the hut?", "In postorder, both sides finish before the hut prints."]
  },
  level: {
    tab: "Level order", start: { text: "3, 9, 20, -, -, 15, 7" },
    title: "Print it row by row",
    lead: "The first card in the queue goes out first.\nDrag huts to the rope to add them.",
    first: "The root is waiting in the queue. Drag the first card to the node board to print it. Before you take the next one, which huts should join the queue?",
    own: "Tree, row by row. Use - for a missing hut.",
    read(text) { const got = readTree(text); return got.error ? got : ok(M.write(got.v)); },
    roll: rand => M.write(grow(rand, rand(5, 8), different(rand))),
    begin: ({ text }) => M.make({ mode: "level", v: halves(text)[0], queue: [0], node: null, seen: [0] }),
    out: s => s.ans,
    solved: (s, { text }) => !s.queue.length && !s.bad && s.ans.join() === rows(halves(text)[0]).join(),
    plan({ text }) {
      const v = halves(text)[0], moves = [];
      v.forEach((x, i) => { if (x !== null) { moves.push({ kind: "take" }); for (const k of [L(i), R(i)]) if (k < M.SIZE && v[k] !== null) moves.push({ kind: "push", slot: k }); } });
      return moves;
    },
    nudge: s => s.bad ? RED : s.queue.length ? "Someone is still waiting in the queue." : "Hut " + s.v[s.node] + " still has a hut below it that nobody has added.",
    win: "Row by row, from left to right! It is the same queue as on the ski lift.",
    about: "Each hut joins and leaves the queue once, so it is O(n) time. The queue can hold a whole row, so it is O(n) space. This is also called BFS.",
    code: `void levelOrder(Node* root) {
    if (root == nullptr) return;
    queue<Node*> q;
    «q.push(root)»;
    while («!q.empty()¦q.size() > 0¦q.size()¦q.size() != 0¦q.empty() == false») {
        Node* node = «q.front()»;
        «q.pop()»;
        cout << node->val << " ";
        if (node->left) q.push(«node->left»);
        if (node->right) «q.push(node->right)»;
    }
}`,
    tips: ["Who is waiting before the loop starts?", "When does the loop go on?", "Who is first in the queue?", "You have the first one now. Take it out of the queue.", "Which hut joins the queue here?", "Do the same for the other side."]
  },
  height: {
    tab: "Height", start: { text: "5, 3, 8, 1, -, -, 9, -, 2" },
    title: "How high is the tree?",
    lead: "The height is the number of rows.\nA missing side has height 0.",
    first: "Each hut asks its left and right side for their heights, and then answers. Drag a number to a hut that can already answer. Which huts don’t have to wait?",
    own: "Tree, row by row. Use - for a missing hut.",
    read: text => TrailTasks.level.read(text),
    roll: rand => M.write(grow(rand, rand(5, 8), different(rand))),
    begin: ({ text }) => answers([1, 2, 3, 4], "height")(halves(text)[0]),
    out: s => s.returned === null ? [] : [s.returned],
    solved: (s, { text }) => !s.bad && s.returned === height(halves(text)[0]),
    plan({ text }) { const v = halves(text)[0], moves = []; post(v, 0, i => moves.push({ kind: "answer", slot: i, value: height(v, i) })); return moves; },
    nudge: s => s.bad ? RED : "The root hasn’t answered yet.",
    win: "Right! No hut looked at the whole tree. Each one only used two answers.",
    about: "Each hut answers once, so it is O(n) time. The calls that wait need O(h) space, where h is the height.",
    code: `int height(Node* root) {
    if («${nil("root")}») return «0»;
    int l = height(root->left);
    int r = «height(root->right)»;
    return «1 + max(l, r)¦max(l, r) + 1¦1 + max(r, l)¦max(r, l) + 1»;
}`,
    tips: ["When is there no hut at all?", "How many rows does a missing side have?", "Ask the other side the same question.", "Take the longer side, and add the row of this hut."]
  },
  bst: {
    tab: "Search tree", start: { text: "8, 3, 10, 1, 6 / find 6, insert 7, insert 9, find 4" },
    title: "Find and insert",
    lead: "Left side: smaller. Right side: bigger.\nThis is a binary search tree (BST).",
    first: "Do the yellow call. Compare its number with the hut, and drag the skier to the side where it must be. For insert, drag the card to the free place at the end.",
    own: "Search tree / calls, like 8, 3, 10 / find 3, insert 9",
    read(text) {
      const got = readTree(text, "calls, like find 3, insert 9");
      if (got.error) return got;
      if (!isBst(got.v)) return no("This isn’t a search tree. Everything on the left must be smaller, and everything on the right bigger.");
      const parts = text.split("/")[1].split(",").map(p => p.trim().toLowerCase().replace(/\s+/g, " ")).filter(Boolean), v = [...got.v];
      if (!parts.length || parts.length > 6) return no("Use 1 to 6 calls, with a comma between them.");
      const bad = parts.find(p => !/^(find|insert) -?\d{1,2}$/.test(p));
      if (bad) return no("“" + bad + "” isn’t a call here. Use find or insert with a number.");
      for (const c of calls(parts.join(","))) if (c.does === "insert") {
        const i = spot(v, c.v);
        if (i >= M.SIZE) return no("insert " + c.v + " needs a fifth row, and only 4 rows fit.");
        if (v[i] !== null) return no(c.v + " is in the tree already. Insert each number once.");
        v[i] = c.v;
      }
      return ok(M.write(got.v) + " / " + calls(parts.join(",")).map(c => c.does + " " + c.v).join(", "));
    },
    roll(rand) {
      const v = search(rand, rand(4, 6)), now = [...v], list = [];
      for (let k = 0; k < 60 && list.length < 4; k++) {
        const key = rand(0, 2) ? rand(1, 30) : rows(now)[rand(0, rows(now).length - 1)], i = spot(now, key);
        if (list.length % 2 === 0) list.push("find " + key); else if (i < M.SIZE && now[i] === null) { now[i] = key; list.push("insert " + key); }
      }
      return M.write(v) + " / " + list.join(", ");
    },
    begin({ text }) { const [v, list] = halves(text); return M.make({ mode: "bst", v, cards: calls(list), call: 0 }); },
    buttons: buttons("tell", [true, false]),
    out: s => s.ans,
    solved(s, { text }) {
      const [v, list] = halves(text), want = [];
      for (const c of calls(list)) { const i = spot(v, c.v); if (c.does === "find") want.push(i < M.SIZE && v[i] !== null); else v[i] = c.v; }
      return s.call === s.cards.length && s.ans.join() === want.join() && s.v.join() === v.join();
    },
    plan({ text }) {
      const [v, list] = halves(text), moves = [];
      calls(list).forEach((c, card) => {
        const end = spot(v, c.v), found = end < M.SIZE && v[end] !== null, way = M.path(end).slice(1);
        for (const i of found ? way : way.slice(0, -1)) moves.push(go(i));
        if (c.does === "find") moves.push({ kind: "tell", value: found }); else { moves.push({ kind: "plant", card, slot: end }); v[end] = c.v; }
      });
      return moves;
    },
    nudge: s => s.call < s.cards.length ? "The yellow call is still waiting." : "One of the calls took a wrong side. " + RED,
    win: "Every step left half of the tree behind. You never had to look at all the huts.",
    about: "Each call goes down one trail, so it is O(h) time, where h is the height. That is O(log n) in a wide tree, but O(n) when all the huts are in one long line.",
    code: `bool find(Node* root, int key) {
    while (root != nullptr) {
        if («root->val == key¦key == root->val») return true;
        if (key < root->val) root = «root->left»;
        else root = «root->right»;
    }
    return «false¦0»;
}
Node* insert(Node* root, int key) {
    if (root == nullptr) return «new Node(key)¦new Node{key}»;
    if (key < root->val) root->left = insert(root->left, key);
    else root->right = «insert(root->right, key)»;
    return root;
}`,
    tips: ["When have you found the key?", "The key is smaller. Which side can have it?", "The key is bigger. Which side can have it?", "The trail ended. Was the key there?", "This place is free. Build a hut with the key in it.", "Do the same on the other side."]
  },
  valid: {
    tab: "Valid BST", start: { text: "5, 2, 8, 1, 7" },
    title: "Is it a search tree?",
    lead: "Every hut must be between low and high.\nCheck the whole way up, not only the parent.",
    first: "The root can be any number. Go down to a hut, and then drag the hut you came from to low or high. Is this hut’s number between them?",
    own: "Tree, row by row. Use - for a missing hut.",
    read: text => TrailTasks.level.read(text),
    roll(rand) { const v = search(rand, rand(4, 6)); if (rand(0, 1)) { const deep = v.map((_, i) => i).filter(i => i > 2 && v[i] !== null); if (deep.length) v[deep[rand(0, deep.length - 1)]] = rand(1, 30); } return M.write(v); },
    begin: ({ text }) => M.make({ mode: "valid", v: halves(text)[0], fn: "valid", range: { 0: [null, null] }, set: true }),
    buttons: buttons("judge", [true, false]),
    out: s => s.returned === null ? [] : [s.returned],
    solved: (s, { text }) => !s.bad && s.returned === isBst(halves(text)[0]),
    plan({ text }) {
      const v = halves(text)[0], moves = [];
      (function visit(i, range) {
        const fits = M.inside(v[i], range);
        if (fits) for (const k of [L(i), R(i)]) if (k < M.SIZE && v[k] !== null) {
          moves.push(go(k), { kind: "limit", slot: i, which: M.isLeft(k) ? "high" : "low" });
          if (!visit(k, M.isLeft(k) ? [range[0], v[i]] : [v[i], range[1]])) return false;
        }
        moves.push({ kind: "judge", value: fits });
        return fits;
      })(0, [null, null]);
      return moves;
    },
    nudge: s => s.bad ? RED : "The first call hasn’t returned yet.",
    win: "Right! You used every limit from above, not only the parent.",
    about: "Each hut is checked once, so it is O(n) time. The calls that wait need O(h) space, where h is the height.",
    code: `bool valid(Node* root, long low, long high) {
    if (root == nullptr) return «true¦1»;
    if (root->val <= low) return false;
    if («root->val >= high¦high <= root->val») return false;
    return valid(root->left, low, «root->val»)
        && valid(root->right, «root->val», «high»);
}
// Start with valid(root, LONG_MIN, LONG_MAX);`,
    tips: ["Can a missing hut break the rule?", "The line above checks low. When is the number too big?", "Everything on the left must be smaller than which number?", "Everything on the right must be bigger than which number?", "Does going right change the upper limit?"]
  },
  lca: {
    tab: "Common hut", start: { text: "3, 5, 1, 6, 2, 0, 8 / 6, 2" },
    title: "Where do p and q meet?",
    lead: "Find the lowest hut that has both p and q\nbelow it. A hut can also be p or q itself.",
    first: "Each hut sends one answer up: itself (root), what its left side found (l), or what its right side found (r). A missing side found null. Start with a hut that doesn’t have to wait.",
    own: "Tree / p, q. Use - for a missing hut.",
    read(text) {
      const got = readTree(text, "p and q, like 3, 5, 1 / 5, 1");
      if (got.error) return got;
      const all = rows(got.v), pq = text.split("/")[1].split(/[\s,]+/).filter(Boolean).map(Number);
      if (new Set(all).size < all.length) return no("Use each number once, so that p and q are clear.");
      return pq.length === 2 && pq[0] !== pq[1] && pq.every(n => all.includes(n)) ? ok(M.write(got.v) + " / " + pq.join(", ")) : no("After the /, write two different numbers from the tree.");
    },
    roll(rand) { const v = grow(rand, rand(5, 8), different(rand)), all = rows(v), a = rand(0, all.length - 1), b = (a + rand(1, all.length - 1)) % all.length; return M.write(v) + " / " + all[a] + ", " + all[b]; },
    begin({ text }) { const [v, pq] = halves(text), [p, q] = pq.split(",").map(Number); return answers(["root", "l", "r"], "lca")(v, { p, q }); },
    out: s => s.returned === null ? [] : [s.returned],
    want({ text }) { const [v, pq] = halves(text), [a, b] = pq.split(",").map(n => M.path(v.indexOf(Number(n)))); return v[a.filter(i => b.includes(i)).at(-1)]; },
    solved: (s, setup) => !s.bad && s.returned === TrailTasks.lca.want(setup),
    plan({ text }) {
      const [v, pq] = halves(text), targets = pq.split(",").map(Number), moves = [];
      (function visit(i) {
        if (i >= M.SIZE || v[i] === null) return null;
        const target = targets.includes(v[i]), l = target ? null : visit(L(i)), r = target ? null : visit(R(i)), mine = target || (l !== null && r !== null);
        moves.push({ kind: "answer", slot: i, value: mine ? "root" : l !== null ? "l" : "r" });
        return mine ? v[i] : l ?? r;
      })(0);
      return moves;
    },
    nudge: s => s.bad ? RED : "The root hasn’t answered yet.",
    win: "Right! They met at the hut where one answer came from each side, or where one hut was above the other.",
    about: "This is called the lowest common ancestor (LCA). Each hut answers at most once, so it is O(n) time. The calls that wait need O(h) space.",
    code: `Node* lca(Node* root, Node* p, Node* q) {
    if (root == nullptr) return nullptr;
    if (root == p || root == q) return «root»;
    Node* l = lca(root->left, p, q);
    Node* r = «lca(root->right, p, q)»;
    if («l && r¦r && l¦l != nullptr && r != nullptr¦r != nullptr && l != nullptr») return «root»;
    if (l != nullptr) return «l»;
    return «r»;
}`,
    tips: ["You found p or q. What do you send up?", "Ask the other side the same question.", "When do p and q meet at this hut?", "They meet here. Which hut is it?", "Only the left side found something.", "The left side found nothing. What is still left to send?"]
  }
};
})();
