// Meet the trails: short lessons on the real page. She does each thing once instead of reading about it.
window.TrailLessons = (() => {
  const M = TrailModel, tree = (text, more) => M.make({ mode: "look", v: M.parse(text).v, ...more });
  return [
    { title: "One place splits in two", begin: () => tree("4, 2, 6"),
      ask: "This is a binary tree. The top hut is the root, and each hut can have a left hut and a right hut below it. Drag the skier to root->left.",
      done: s => s.at === 1,
      win: "In C++, each hut is a Node. It has a val, and two pointers: left and right." },
    { title: "Find a leaf", begin: () => tree("4, 2, 6, 1, 3"),
      ask: "A hut with nothing below it is called a leaf. This tree has three. Take the skier to one of them.",
      done: s => s.at !== null && !M.kids(s, s.at).length,
      win: "That’s a leaf. Its left and right are both nullptr." },
    { title: "A missing side", begin: () => tree("4, -, 6"), buttons: [{ text: "x = root->left->val;", op: () => ({ kind: "crash" }) }, { text: "root->left == nullptr;", op: () => ({ kind: "null" }) }],
      ask: "There is no hut on the left. Press x = root->left->val; to see what goes wrong. Then press Undo, and ask with root->left == nullptr instead.",
      done: (s, e) => !!e.undone && e.op?.kind === "null",
      win: "Yes, it’s missing. That is why tree functions often start with if (root == nullptr)." },
    { title: "Calls wait for each other", begin: () => tree("4, 2, 6, 1, 3", { fn: "walk" }), buttons: [{ text: "return;", op: () => ({ kind: "return" }) }],
      ask: "Each move down calls walk again for a smaller tree. The older calls wait on the left. Go down to hut 1, and then press return; until you are back at the root.",
      done: (s, e) => s.at === 0 && s.done.includes(3) && e.op?.kind === "return",
      win: "This is recursion. The last call finished first, just like the hats on the stack." },
    { title: "Small answers go up", begin: () => TrailTasks.height.begin({ text: "4, 2, 6" }),
      ask: "How high is this tree? A leaf has height 1, because it is one row. Drag 1 to both leaves. The root is one row more, so what does it answer?",
      done: s => s.returned === 2,
      win: "The root only used the answers from its two sides. Most tree problems work like this. You are ready for the first task." }
  ];
})();
