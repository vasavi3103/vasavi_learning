// The array tasks. To add one, add an entry here. Nothing else needs to change.
//   begin(values): the starting flags, variables, size and capacity.
//   answer(values): what the first n windows must hold in the end.
//   plan(values): the moves of a correct solution. It plays after she finishes the code.
//   nudge(state, values): one sentence when the check fails, or "" to use the usual one. Never give the answer.
//   code: the C++ function, with «answer¦another answer» for each blank. tips has one hint per blank.
globalThis.LodgeTasks = {
  reverse: {
    tab: "Reverse", min: 2, start: [8, 3, 0, 5, 9],
    title: ["Reverse the array"],
    first: "The last value should come first, and the first value last. Two windows change in every round. Which two do you start with?",
    begin: values => ({ flags: { i: 0, j: values.length - 1 }, vars: { temp: null } }),
    answer: values => [...values].reverse(),
    plan(values) {
      const moves = [];
      for (let i = 0, j = values.length - 1; i < j; i++, j--) moves.push(
        { kind: "set", to: { name: "temp" }, from: { cell: i } }, { kind: "set", to: { cell: i }, from: { cell: j } }, { kind: "set", to: { cell: j }, from: { name: "temp" } },
        { kind: "flag", name: "i", to: i + 1 }, { kind: "flag", name: "j", to: j - 1 });
      return moves;
    },
    nudge(state, values) {
      const now = LodgeModel.values(state), { i, j } = state.flags;
      if (i > j + 1 && now.join() !== [...values].reverse().join()) return "i and j have crossed and kept going. What happens to a pair that is swapped twice?";
      const ready = now.filter((v, k) => v === values[values.length - 1 - k]).length;
      return ready ? ready + " of " + now.length + " windows are right. Look at the ones in between." : "";
    },
    win: "Reversed! You met in the middle, so each pair was swapped only once.",
    about: "Each value moves once, so it is O(n) time. temp is the only extra space, so it is O(1) space.",
    code: `void reverseArray(int a[], int n) {
    int i = 0;
    int j = «n - 1»;
    while («i < j¦j > i¦i <= j¦j >= i») {
        int temp = «a[i]»;   // save it before it is erased
        a[i] = «a[j]»;
        a[j] = «temp»;
        «i++¦++i¦i = i + 1¦i += 1¦i = 1 + i»;
        «j--¦--j¦j = j - 1¦j -= 1»;
    }
}`,
    tips: ["Windows start at 0. What is the number of the last one?", "Stop when the two flags meet.", "The next line writes on window i. What has to be saved first?", "Which window has the value that belongs here?", "a[i] has already changed. Where is its old value?", "i moves towards the middle.", "j moves towards the middle too."]
  }
};
