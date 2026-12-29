// Learn the Lodge: short lessons on the real lodge. She does each thing once instead of reading about it.
//   done(state, event): true when she has done what the lesson asks.
//   event: { op, result, ghost, undone }. ghost and undone stay true once they have happened in this lesson.
window.LodgeLessons = [
  { title: "One lodge, many windows", values: [8, 3, 0, 5, 9],
    ask: "An array is one long block of memory, like this lodge. Each window holds one value, and the first window is number 0. Copy the 8 onto window 2: drag it, or click it and then click window 2.",
    done: (s, e) => e.op?.kind === "set" && e.op.from.cell === 0 && e.op.to.cell === 2,
    win: "Window 2 holds 8 now, and window 0 still has its own 8. In C++, = copies a value. It never moves it." },
  { title: "Flags hold an index", values: [8, 3, 0, 5, 9], flags: { i: 0 },
    ask: "A flag is an int that remembers a window number. Move flag i one window to the right. You can also click it and press the right arrow key.",
    done: s => s.flags.i === 1,
    win: "That was i++. Now a[i] means the value in window 1. The values didn’t move, only the flag did." },
  { title: "Meet a ghost", values: [8, 3, 0, 5, 9], flags: { i: 0 },
    ask: "Now make a mistake on purpose. Copy the 9 onto window 0, watch the 8, and then press Undo.",
    done: (s, e) => e.ghost && e.undone,
    win: "The 8 had no other copy, so it was gone for good. A real program has no Undo." },
  { title: "temp saves a value", values: [8, 3, 0, 5, 9], flags: { i: 0 }, vars: { temp: null },
    ask: "The board called temp holds one value. Copy the 8 to temp first, and then copy the 9 onto window 0.",
    done: s => s.cells[0].v === 9 && [...s.cells, ...Object.values(s.vars)].some(x => x && x.id === "s0"),
    win: "No ghost this time, because temp still has the 8. Zero works the same way: 0 is a real value, not an empty window." },
  { title: "Compare two values", values: [8, 3, 0, 5, 9], flags: { i: 0 },
    ask: "Press Compare two values, and then click any two windows.",
    done: (s, e) => e.op?.kind === "compare",
    win: "Comparing changes nothing, but it is still work. The counter under Output adds up what your moves cost." },
  { title: "Where the lodge ends", values: [8, 3, 0, 5, 9], flags: { i: 4 },
    ask: "Flag i is on the last window. Move it one step further, past the wall.",
    done: s => s.flags.i === 5,
    win: "A flag may stand here. That is how a loop knows it has finished. But there is no window 5, so your code must never use a[i] now." },
  { title: "Size and capacity", values: [8, 3, 0], cap: 5, sized: true,
    ask: "This lodge has 5 windows, but only 3 are in use. Flag n stands on the first spare window. Copy the 8 onto window 3, and then move n one step.",
    done: s => s.n === 4 && s.cells[3]?.v === 8,
    win: "Capacity is how many windows were built. Size is how many you use. A spare window is still yours, but past the wall is not." }
];
