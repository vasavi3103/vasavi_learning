// Meet the snowman: short lessons on the real page. She does each thing once instead of reading about it.
window.SnowLessons = (() => {
  const make = SnowModel.make, cards = list => list.map(v => ({ v }));
  return [
    { title: "A pile of hats", begin: () => make({ cards: cards([5, 8, 2]) }),
      ask: "A stack is like the hats on this snowman. Put card 5 on the snowman: drag it, or click the card and then the snowman.",
      done: (s, e) => e.op?.kind === "push" && !!e.result,
      win: "That was st.push(a[0]). The card keeps its value, because push makes a copy. In C++, you create the stack with stack<int> st." },
    { title: "Only the top hat moves", begin: () => make({ hats: [5, 8, 2] }),
      ask: "Try to pull out the hat with 8, and see what happens.",
      done: (s, e) => e.op?.kind === "middle",
      win: "A stack has no st[1]. You can only touch the top hat, and that rule is what makes a stack useful." },
    { title: "Last in, first out", begin: () => make({ hats: [5, 8, 2] }),
      ask: "You need to reach the 5. Take off the hats above it: drag the top hat to the sled, or click the hat and then the sled.",
      done: s => s.hats.length === 1 && s.hats[0].v === 5,
      win: "The 5 went in first, so it comes out last. Each hat you took off was one st.pop()." },
    { title: "top() only looks", begin: () => make({ hats: [5, 8], name: "x" }),
      ask: "The board called x can hold one value. Drag the top hat to the board.",
      done: (s, e) => e.op?.kind === "take",
      win: "x has a copy of 8, and the hat is still there. st.top() reads the value. st.pop() removes the hat." },
    { title: "pop() gives nothing back", begin: () => make({ hats: [5, 8], name: "x" }), lost: () => "pop() only throws the hat away. Copy its value with top() first.",
      ask: "Now make a mistake on purpose. Take the 8 off without copying it to x, and then press Undo.",
      done: (s, e) => !!e.ghost && !!e.undone,
      win: "So read first and remove after: x = st.top(); and then st.pop();" },
    { title: "When no hats are left", begin: () => make({ hats: [7] }), buttons: [{ text: "st.pop();", op: () => ({ kind: "pop" }) }],
      ask: "Press st.pop() until the snowman has no hats. Then press it once more.",
      done: (s, e) => !!e.refused?.empty,
      win: "That is why good code asks st.empty() before it uses top() or pop(). You are ready for the first task." }
  ];
})();
