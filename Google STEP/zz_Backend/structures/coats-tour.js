// Meet the coat room: short lessons on the real page. She does each thing once instead of reading about it.
window.CoatLessons = (() => {
  const make = CoatModel.make, set = (cards, keys) => make({ mode: "set", lesson: true, cards, coats: keys.map(key => ({ key })) }), map = coats => make({ mode: "map", coats, cards: [] });
  return [
    { title: "Every key has a hook", begin: () => set([{ does: "insert", v: 12 }], [5, 8]),
      ask: "The room has 5 hooks, and the key decides which one to use: hook = key % 5. That is the remainder, so 12 % 5 is 2. Hang coat 12 on its hook.",
      done: (s, e) => e.op?.kind === "place" && e.result && e.op.hook === 2,
      win: "That is all a hash table does. A small sum turns the key into a place, so you always know where to go." },
    { title: "Go straight to the coat", begin: () => set([{ does: "find", v: 8 }], [5, 21, 12, 8, 14]),
      ask: "Is coat 8 in the room? Drag the card to the only hook where it could be.",
      done: (s, e) => e.op?.kind === "place" && e.result && e.op.hook === 3,
      win: "Coats checked says 1. In an array, you might have to look at all five." },
    { title: "Two coats on one hook", begin: () => set([{ does: "insert", v: 7 }], [12, 5]),
      ask: "Now hang coat 7. What is 7 % 5?",
      done: (s, e) => e.op?.kind === "place" && e.result && e.op.hook === 2,
      win: "12 and 7 share hook 2. This is called a collision. It is normal, and both coats stay." },
    { title: "Keys with values", begin: () => map([{ key: 4, value: 6 }, { key: 11, value: 3 }]), buttons: [{ text: "mp[4] = 9;", op: () => ({ kind: "assign", key: 4, value: 9 }) }],
      ask: "A map also keeps a value for each key. The tag shows the key, and the pocket holds the value. Press mp[4] = 9; and watch coat 4.",
      done: (s, e) => e.op?.kind === "assign",
      win: "Each key exists only once, so the 9 replaced the 6. In C++, you create the map with unordered_map<int, int> mp." },
    { title: "The surprise coat", begin: () => map([{ key: 4, value: 6 }, { key: 11, value: 3 }]), buttons: [{ text: "x = mp[8];", op: () => ({ kind: "read", key: 8 }) }, { text: "mp.count(8);", op: () => ({ kind: "count", key: 8 }) }],
      ask: "Coat 8 isn’t here. Press x = mp[8]; and see what C++ does. Then press Undo, and ask with mp.count(8) instead.",
      done: (s, e) => !!e.undone && e.op?.kind === "count",
      win: "count() only looks: 1 means yes, and 0 means no. Use mp[key] when you want the coat to be there." },
    { title: "A slow hook", begin: () => set([{ does: "find", v: 22 }], [2, 7, 12, 17, 22]),
      ask: "In this room, every coat ended up on the same hook. Find coat 22, and look at Coats checked.",
      done: (s, e) => e.op?.kind === "place" && e.result && e.op.hook === 2,
      win: "It took 5 looks, just like an array. With coats spread over the hooks, it is close to 1. You are ready for the first task." }
  ];
})();
