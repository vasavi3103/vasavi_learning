// Plays the drawings beside the headings only while they are on screen. The first time, they pop in.
// The six journey drawings on the roadmap play when their step is hovered or focused.
(() => {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const drawings = document.querySelectorAll(".chapter-art");
  const watcher = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    target.classList.toggle("is-playing", isIntersecting);
    if (isIntersecting && target.classList.contains("is-waiting")) {
      target.classList.remove("is-waiting");
      target.classList.add("has-popped");
    }
  }), { threshold: .3 });
  drawings.forEach(drawing => { drawing.classList.add("is-waiting"); watcher.observe(drawing); });

  document.querySelectorAll(".step a").forEach(link => {
    const play = on => () => link.querySelector(".sketch").classList.toggle("is-playing", on);
    ["pointerenter", "focus"].forEach(type => link.addEventListener(type, play(true)));
    ["pointerleave", "blur"].forEach(type => link.addEventListener(type, play(false)));
  });
})();
