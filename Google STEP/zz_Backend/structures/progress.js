// One saved record for every data structure page, so the main page can show ticks and continue where she stopped.
// Each task has two parts: "hands" (moved by hand) and "code" (written in C++).
window.Progress = (() => {
  const KEY = "ds-progress-v1";
  const old = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
  const strings = list => Array.isArray(list) ? list.filter(x => typeof x === "string") : [];
  function load() {
    const got = old(KEY);
    if (got && typeof got === "object" && got.topics && typeof got.topics === "object") return got;
    // The first linked list page used its own keys. Bring them over once.
    const linked = { hands: strings(old("lantern-done-v1")), code: strings(old("lantern-code-v1")), toured: !!old("lantern-tour-v1") };
    return { topics: linked.hands.length || linked.code.length || linked.toured ? { linked } : {}, last: null };
  }
  function change(edit) {
    const all = load();
    edit(all);
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* Private windows may refuse. The page still works. */ }
  }
  const topic = (all, name) => {
    const t = all.topics[name] ||= {};
    t.hands = strings(t.hands);
    t.code = strings(t.code);
    return t;
  };
  return {
    get: name => topic(load(), name),
    mark: (name, part, task) => change(all => { const t = topic(all, name); if (!t[part].includes(task)) t[part].push(task); }),
    toured: name => change(all => { topic(all, name).toured = true; }),
    visit: (name, task, label) => change(all => { all.last = { topic: name, task, label }; }),
    last: () => load().last
  };
})();
