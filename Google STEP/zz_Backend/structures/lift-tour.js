// Meet the lift: short lessons on the real page. She does each thing once instead of reading about it.
window.LiftLessons = (() => {
  const make = LiftModel.make, pop = { text: "q.pop();", op: () => ({ kind: "pop" }) };
  return [
    { title: "A line for the lift", begin: () => make({ cards: [{ v: 2 }], line: [5, 8] }),
      ask: "A queue is like this line. The person on the right gets on the lift next. Put card 2 in line: drag it, or click the card and then the line.",
      done: (s, e) => e.op?.kind === "push" && !!e.result,
      win: "That was q.push(a[0]). New people always join at the back. In C++, you create the queue with queue<int> q." },
    { title: "No skipping the line", begin: () => make({ line: [5, 8, 2] }),
      ask: "Try to send the person with 8 to the lift, and see what happens.",
      done: (s, e) => e.op?.kind === "skip",
      win: "A queue has no q[1]. You can look at the front and the back, but only the front can leave." },
    { title: "First in, first out", begin: () => make({ line: [5, 8, 2] }),
      ask: "You need to reach the 2. Send the others to the lift: drag the front person to the chair, or click the person and then the chair.",
      done: s => s.line.length === 1 && s.line[0].v === 2,
      win: "The 5 came first, so it left first. That is the opposite of a stack. Each person who left was one q.pop()." },
    { title: "front() only looks", begin: () => make({ line: [5, 8], name: "x" }),
      ask: "The board called x can hold one value. Drag the front person to the board.",
      done: (s, e) => e.op?.kind === "take",
      win: "x has a copy of 5, and the person is still in line. q.front() reads the first value. q.back() reads the last one." },
    { title: "pop() gives nothing back", begin: () => make({ line: [5, 8], name: "x" }), lost: () => "pop() only sends the person away. Copy the value with front() first.",
      ask: "Now make a mistake on purpose. Send the 5 away without copying it to x, and then press Undo.",
      done: (s, e) => !!e.ghost && !!e.undone,
      win: "It works like a stack here: read first, and remove after. x = q.front(); and then q.pop();" },
    { title: "When nobody is waiting", begin: () => make({ line: [7] }), buttons: [pop],
      ask: "Press q.pop() until the line is empty. Then press it once more.",
      done: (s, e) => !!e.refused?.empty,
      win: "So check q.empty() before you use front() or pop(). You are ready for the first task." }
  ];
})();
