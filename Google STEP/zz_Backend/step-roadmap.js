(function () {
  var DAYS = [4, 4, 4, 3, 4, 4, 3, 3, 3, 3, 3, 3, 4, 4, 3, 4, 4, 3, 4, 4, 4, 3, 3, 5];
  var PHASES = [
    { name: "Arrays", from: 1, to: 7 },
    { name: "Strings", from: 8, to: 12 },
    { name: "Linked lists", from: 13, to: 18 },
    { name: "Stacks & queues", from: 19, to: 23 },
    { name: "Review", from: 24, to: 24 }
  ];
  var TOTAL = DAYS.reduce((sum, count) => sum + count, 0);

  function ticked(day, n) {
    try { return localStorage.getItem("v_sprint_q_" + day + "_" + n) === "1"; } catch (e) { return false; }
  }
  function phaseOf(day) {
    for (var i = 0; i < PHASES.length; i++) if (day >= PHASES[i].from && day <= PHASES[i].to) return i;
    return 0;
  }
  function $(id) { return document.getElementById(id); }

  // Read only. The tracker owns all ticks and notes.
  function refreshProgress() {
    const perDay = DAYS.map((count, i) => {
      let got = 0;
      for (let n = 1; n <= count; n++) if (ticked(i + 1, n)) got++;
      return got;
    });
    const done = perDay.reduce((sum, count) => sum + count, 0);
    const daysDone = perDay.filter((got, i) => got === DAYS[i]).length;
    const finished = done === TOTAL;
    const current = finished ? DAYS.length : perDay.findIndex((got, i) => got < DAYS[i]) + 1;
    const phase = phaseOf(current);
    const pct = Math.round(done / TOTAL * 100);
    const cta = finished ? "Review sprint" : (done ? "Continue Day " : "Start Day ") + current;
    const dayLabel = "Day " + current + " of 24";
    const left = DAYS[current - 1] - perDay[current - 1];
    const unit = current === DAYS.length ? "task" : "problem";

    $("progress").hidden = false;
    $("ring").style.setProperty("--pct", pct + "%");
    $("ring").setAttribute("aria-label", pct + " percent of the sprint done");
    $("pctNum").textContent = pct + "%";
    $("solved").textContent = done - perDay[perDay.length - 1];
    $("reviews").textContent = perDay[perDay.length - 1];
    $("daysNum").textContent = daysDone + "/24 days done";
    $("pcardDay").textContent = finished ? "Sprint complete" : dayLabel + " · " + PHASES[phase].name;
    $("pcardSub").textContent = finished ? "All done!" : left + " " + unit + (left === 1 ? "" : "s") + " left today";
    $("ctaText").textContent = $("ctaFinaleText").textContent = cta;
    $("ctaMain").href = $("ctaFinale").href = "sprint_tracker.html#status-d" + current;
    $("finaleText").textContent = finished ? "All 24 days done. Try one favourite from memory this week." :
      done ? "Next up, Day " + current + " · " + PHASES[phase].name : "Day 1 starts with four array problems.";

    $("stepNow").className = done ? "step is-done" : "step is-here";
    $("stepNowTag").hidden = !!done;
    $("stepSprint").className = finished ? "step is-done" : done ? "step is-here" : "step is-next";
    $("stepSprintTag").textContent = finished ? "Done" : done ? dayLabel : "Up next";

    const segments = document.createDocumentFragment();
    document.querySelectorAll("#days .day").forEach((el, i) => {
      const day = i + 1, got = perDay[i], need = DAYS[i];
      const today = !finished && day === current;
      const link = el.querySelector("a");
      el.classList.toggle("is-done", got === need);
      el.classList.toggle("is-partial", got > 0 && got < need);
      el.classList.toggle("is-today", today);
      link.title = "Day " + day + " · " + PHASES[phaseOf(day)].name + " · " + got + " of " + need + " done";
      link.setAttribute("aria-label", link.title);
      if (today) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
      const segment = document.createElement("span");
      if (today) segment.className = "current";
      segment.style.setProperty("--fill", got / need * 100 + "%");
      segment.title = link.title;
      segments.append(segment);
    });
    $("segments").replaceChildren(segments);

    document.querySelectorAll(".phase").forEach((el, i) => {
      const {from, to} = PHASES[i];
      const total = counts => counts.slice(from - 1, to).reduce((sum, count) => sum + count, 0);
      const got = total(perDay);
      el.querySelector(".phase-count b").textContent = got;
      el.querySelector(".mini-bar span").style.width = got / total(DAYS) * 100 + "%";
      const active = !finished && i === phase;
      const details = el.querySelector("details");
      if (!el.hasAttribute("data-ready") || (active && !el.classList.contains("is-current"))) {
        details.open = active || (finished && i === 4);
        el.setAttribute("data-ready", "");
      }
      el.classList.toggle("is-current", active);
    });
  }

  refreshProgress();
  window.addEventListener("pageshow", event => { if (event.persisted) refreshProgress(); });
  window.addEventListener("storage", event => {
    if (!event.key || event.key.startsWith("v_sprint_q_")) refreshProgress();
  });

  // Keep anchor targets clear of the sticky header.
  var nav = $("navlinks");
  var links = nav.querySelectorAll("a");
  var menu = $("sectionMenu");
  var summary = menu.querySelector("summary");
  var topnav = document.querySelector(".topnav");
  var sections = Array.from(links, function (a) { return $(a.hash.slice(1)); });
  var activeLink = null;
  var navHeight = topnav.offsetHeight;
  var scrollPending = false;

  function fitMenu() {
    if (menu.open) nav.style.maxHeight = Math.max(0, window.innerHeight - nav.getBoundingClientRect().top - 16) + "px";
  }

  function updateCurrentSection() {
    scrollPending = false;
    fitMenu();
    var currentLink = null;
    sections.forEach(function (section, i) {
      if (section.getBoundingClientRect().top <= navHeight + 32) currentLink = links[i];
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1) {
      currentLink = links[links.length - 1];
    }
    if (currentLink === activeLink) return;
    activeLink = currentLink;
    links.forEach(function (a) { a.removeAttribute("aria-current"); });
    if (activeLink) activeLink.setAttribute("aria-current", "location");
    document.querySelectorAll(".shortcut").forEach(a => {
      if (a.hash === activeLink?.hash) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    menu.classList.toggle("reading", !!activeLink && !document.querySelector(".shortcut[aria-current]"));
  }

  function scheduleSectionUpdate() {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(updateCurrentSection);
  }

  function measureNav() {
    navHeight = topnav.offsetHeight;
    document.documentElement.style.setProperty("--section-nav-height", navHeight + "px");
    scheduleSectionUpdate();
  }

  document.querySelectorAll('.topnav a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      menu.open = false;
      // Keep keyboard focus at the destination after the menu closes.
      $(a.hash.slice(1)).setAttribute("tabindex", "-1");
      $(a.hash.slice(1)).focus({ preventScroll: true });
    });
  });
  document.addEventListener("click", function (event) {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      summary.focus({ preventScroll: true });
    }
  });
  menu.addEventListener("focusout", function (event) {
    if (!menu.contains(event.relatedTarget)) menu.open = false;
  });
  menu.addEventListener("toggle", function () {
    if (!menu.open) return;
    fitMenu();
    nav.scrollTop = activeLink ? activeLink.offsetTop - (nav.clientHeight - activeLink.offsetHeight) / 2 : 0;
  });
  window.addEventListener("scroll", scheduleSectionUpdate, { passive: true });
  window.addEventListener("resize", measureNav);
  window.addEventListener("hashchange", scheduleSectionUpdate);
  window.addEventListener("pageshow", measureNav);
  window.addEventListener("load", measureNav);
  if ("ResizeObserver" in window) new ResizeObserver(measureNav).observe(topnav);
  measureNav();
})();
