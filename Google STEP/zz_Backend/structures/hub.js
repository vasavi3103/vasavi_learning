// Shows how many tasks are finished in each open data structure, and where to continue. Read only: progress.js holds the data.
(() => {
  const tiles = [...document.querySelectorAll(".tile.is-open")];
  function draw() {
    for (const tile of tiles) {
      const got = Progress.get(tile.dataset.topic), total = Number(tile.dataset.tasks), done = got.hands.filter(task => got.code.includes(task)).length;
      tile.classList.toggle("is-done", done >= total);
      tile.querySelector(".state").textContent = done >= total ? "All " + total + " tasks done ✓" : done ? done + " of " + total + " tasks done" : total + " tasks";
    }
    const last = Progress.last(), tile = last && tiles.find(t => t.dataset.topic === last.topic);
    if (!tile) return;
    const link = document.getElementById("continue");
    link.href = tile.getAttribute("href") + "#" + encodeURIComponent(last.task);
    link.querySelector("b").textContent = "Continue learning";
    link.querySelector("span").textContent = tile.querySelector("h2").textContent + " · " + last.label;
  }
  draw();
  addEventListener("pageshow", draw);   // Coming back with the Back button
})();
