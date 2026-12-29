// Shows how many tasks are finished on each open data structure. Read only: each page owns its own ticks.
(() => {
  const load = key => {
    try { const got = JSON.parse(localStorage.getItem(key)); return Array.isArray(got) ? got : []; } catch (e) { return []; }
  };
  function draw() {
    for (const tile of document.querySelectorAll(".tile.is-open")) {
      const code = load(tile.dataset.code), total = Number(tile.dataset.tasks);
      const done = load(tile.dataset.lanterns).filter(task => code.includes(task)).length;
      tile.classList.toggle("is-done", done >= total);
      tile.querySelector(".state").textContent = done >= total ? "All " + total + " tasks done ✓" : done ? done + " of " + total + " tasks done" : total + " tasks";
    }
  }
  draw();
  addEventListener("pageshow", draw);   // Coming back with the Back button
})();
