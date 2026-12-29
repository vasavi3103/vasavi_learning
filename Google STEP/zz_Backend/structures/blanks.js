// The C++ function with blanks. In a task's code, «answer¦another answer» marks one blank.
window.Blanks = (() => {
  const MARK = /«(.*?)»/;
  const paint = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\/\/.*/g, "<i>$&</i>");
  const answers = code => [...code.matchAll(/«(.*?)»/g)].map(m => m[1].split("¦"));
  // Spaces, a last semicolon and extra brackets around everything don't change the meaning.
  function tidy(text) {
    let x = text.replace(/\s+/g, "").replace(/;$/, "");
    while (/^\([^()]*\)$/.test(x)) x = x.slice(1, -1);
    return x;
  }
  function draw(box, code, saved, changed) {
    let n = 0;
    box.innerHTML = code.replace(/ {4}/g, "\t").split(MARK).map((bit, i) => {
      if (i % 2 === 0) return paint(bit);
      const size = Math.max(8, ...bit.split("¦").map(a => a.length + 2));
      return `<input aria-label="Blank ${++n}" style="width:calc(${size}ch + 18px)" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off">`;
    }).join("");
    [...box.querySelectorAll("input")].forEach((el, i) => {
      el.value = saved[i] || "";
      el.addEventListener("input", () => { saved[i] = el.value; el.removeAttribute("aria-invalid"); changed(); });
    });
  }
  // Returns "" when every blank is right, or a message about the first wrong one.
  function check(box, code, tips) {
    const boxes = [...box.querySelectorAll("input")], want = answers(code);
    const right = boxes.map((el, i) => want[i].some(a => tidy(a) === tidy(el.value)));
    boxes.forEach((el, i) => { if (el.value.trim()) el.setAttribute("aria-invalid", !right[i]); else el.removeAttribute("aria-invalid"); });
    const wrong = right.indexOf(false);
    if (wrong < 0) return "";
    const text = boxes[wrong].value, a = want[wrong][0];
    const why = text.trim() && tidy(text).toLowerCase() === tidy(a).toLowerCase() ? "Check the capital letters. C++ treats I and i as different names." :
      /^a\(/.test(tidy(text)) ? "Use square brackets for a window, like a[0]." : tips[wrong];
    boxes[wrong].focus();
    return right.filter(Boolean).length + " of " + boxes.length + " right. Blank " + (wrong + 1) + ": " + why;
  }
  const whole = code => paint(code.replace(/«(.*?)(¦.*?)?»/g, "$1"));
  return { draw, check, whole, answers, tidy };
})();
