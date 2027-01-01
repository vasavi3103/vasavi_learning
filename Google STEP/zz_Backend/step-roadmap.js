(function () {
  var DAYS = [4, 4, 4, 3, 4, 4, 3, 3, 3, 3, 3, 3, 4, 4, 3, 4, 4, 3, 4, 4, 4, 3, 3, 5];
  var PHASES = [
    { name: "Arrays", from: 1, to: 7 },
    { name: "Strings", from: 8, to: 12 },
    { name: "Linked lists", from: 13, to: 18 },
    { name: "Stacks & queues", from: 19, to: 23 },
    { name: "Review", from: 24, to: 24 }
  ];
  // Day 1 of the sprint. Months count from 0, so 11 is December.
  var START = new Date(2026, 11, 7);
  // 28 and 29 December went to a web app, so Day 22 onwards moved by two days.
  var BREAK_AFTER = 21, BREAK_DAYS = 2;
  // Everything should be finished by this date. The days after Day 24 are for pending problems.
  var DEADLINE = new Date(2027, 0, 3);
  var TOTAL = DAYS.reduce((sum, count) => sum + count, 0);

  function ticked(day, n) {
    try { return localStorage.getItem("v_sprint_q_" + day + "_" + n) === "1"; } catch (e) { return false; }
  }
  function phaseOf(day) {
    for (var i = 0; i < PHASES.length; i++) if (day >= PHASES[i].from && day <= PHASES[i].to) return i;
    return 0;
  }
  function dateOf(day) { return new Date(START.getFullYear(), START.getMonth(), START.getDate() + day - 1 + (day > BREAK_AFTER ? BREAK_DAYS : 0)); }
  function daysSince(date) {
    var now = new Date();
    return Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - date) / 864e5);
  }
  // 1 on the first day, 25 or more once the 24 days are over. Day 21 stays open during the break.
  function dayToday() {
    var day = daysSince(START) + 1;
    return Math.max(1, day > BREAK_AFTER ? Math.max(BREAK_AFTER, day - BREAK_DAYS) : day);
  }
  function nice(date, options) { return date.toLocaleDateString("en-GB", options || { day: "numeric", month: "long" }); }
  function count(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }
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
    const today = dayToday(), over = today > DAYS.length;
    const left = perDay.map((got, i) => DAYS[i] - got);
    const late = left.map((n, i) => i + 1 < today && n > 0);
    const lateDays = late.filter(Boolean).length;
    const lateLeft = left.reduce((sum, n, i) => sum + (late[i] ? n : 0), 0);
    const calendarDay = Math.min(today, DAYS.length);
    const phase = phaseOf(over ? current : calendarDay);
    const pct = Math.round(done / TOTAL * 100);
    const cta = finished ? "Review sprint" : (done ? "Continue Day " : "Start Day ") + current;
    const dayLabel = "Day " + calendarDay + " of 24";
    const leftToday = over ? 0 : left[calendarDay - 1];
    const unit = calendarDay === DAYS.length ? "task" : "problem";

    $("progress").hidden = false;
    $("ring").style.setProperty("--pct", pct + "%");
    $("ring").setAttribute("aria-label", pct + " percent of the sprint done");
    $("pctNum").textContent = pct + "%";
    $("solved").textContent = done - perDay[perDay.length - 1];
    $("reviews").textContent = perDay[perDay.length - 1];
    $("daysNum").textContent = daysDone + "/24 days done";
    $("pcardDay").textContent = finished ? "Sprint complete" : dayLabel + " · " + PHASES[phase].name;
    $("pcardSub").textContent = finished ? "All done!" : over ? count(lateLeft, "item") + " still pending" :
      leftToday ? count(leftToday, unit) + " left today" : lateLeft ? "Today is done, " + lateLeft + " pending" : "Today is done!";
    $("ctaText").textContent = $("ctaFinaleText").textContent = cta;
    $("ctaMain").href = $("ctaFinale").href = "sprint_tracker.html#status-d" + current;
    // From 9 January 2027 (India) the tracker opens the semester's 100 questions, as in sprint-entry.js.
    const semester = Date.now() >= Date.UTC(2027, 0, 8, 18, 30);
    if (semester) {
      $("ctaText").textContent = $("ctaFinaleText").textContent = "Open the semester 100";
      $("ctaMain").href = $("ctaFinale").href = "sprint_tracker.html";
    }
    $("finaleText").textContent = semester ? "Next up, 100 questions through the second semester." : finished ? "All 24 days done. Try one favourite from memory this week." :
      done ? "Next up, Day " + current + " · " + PHASES[phaseOf(current)].name : "Day 1 starts with four array problems.";

    $("stepNow").className = done ? "step is-done" : "step is-here";
    $("stepNowTag").hidden = !!done;
    $("stepSprint").className = finished ? "step is-done" : done ? "step is-here" : "step is-next";
    $("stepSprintTag").textContent = finished ? "Done" : done ? dayLabel : "Up next";

    const segments = document.createDocumentFragment();
    document.querySelectorAll("#days .day").forEach((el, i) => {
      const day = i + 1, got = perDay[i], need = DAYS[i];
      const isToday = day === today;
      const state = got === need ? "done" : late[i] ? left[i] + " of " + need + " still pending" : got + " of " + need + " done";
      const link = el.querySelector("a");
      el.classList.toggle("is-done", got === need);
      el.classList.toggle("is-late", late[i]);
      el.classList.toggle("is-today", isToday);
      el.dataset.left = left[i];
      link.title = "Day " + day + " · " + nice(dateOf(day), { day: "numeric", month: "short" }) + " · " + PHASES[phaseOf(day)].name + " · " + state;
      link.setAttribute("aria-label", link.title);
      if (isToday) link.setAttribute("aria-current", "date");
      else link.removeAttribute("aria-current");
      const segment = document.createElement("span");
      segment.className = isToday ? "current" : late[i] ? "late" : "";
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
      const behind = left.slice(from - 1, to).reduce((sum, n, j) => sum + (late[from - 1 + j] ? n : 0), 0);
      const badge = el.querySelector(".late-badge");
      badge.hidden = !behind;
      badge.textContent = behind + " pending";
    });

    writeReview({ done, finished, today, over, current, left, late, lateDays, lateLeft, leftToday, unit });
  }

  // A short, kind review from the real numbers: what is done, what is pending and what to do next.
  function writeReview(r) {
    const lastDay = nice(DEADLINE);
    const planned = DAYS.slice(0, r.over ? DAYS.length : r.today).reduce((sum, n) => sum + n, 0);
    const daysLeft = 1 - daysSince(DEADLINE);
    const pace = Math.ceil((TOTAL - r.done) / daysLeft);
    const early = r.left.filter((n, i) => i + 1 > r.today && n === 0).length;
    const oldest = r.late.indexOf(true) + 1;
    const pending = count(r.lateLeft, "problem") + " from " + count(r.lateDays, "earlier day");
    const areOpen = (r.lateLeft === 1 ? " is" : " are") + " still open.";
    const rest = r.leftToday ? "Then do today’s " + count(r.leftToday, r.unit) + "." : "Today’s set is already done.";
    const pacing = daysLeft === 1 ? "Today is the last day." :
      pace <= 7 ? "About " + pace + " a day finishes everything by " + lastDay + "." :
      (TOTAL - r.done) + " items in " + count(daysLeft, "day") + " is a lot, so ask Dinesh which ones can wait.";
    let title, text;
    if (r.finished) {
      title = "All 24 days are done!";
      text = "You solved every problem and finished the review. Pick one favourite this week and solve it again on a blank page.";
    } else if (r.over && daysLeft > 0) {
      title = count(r.lateLeft, "item") + " left to finish";
      text = "These last days are for pending problems, and Dinesh will help you. Start with Day " + oldest + ". " + pacing;
    } else if (r.over) {
      title = count(r.lateLeft, "item") + " left to finish";
      text = "The sprint ended on " + lastDay + ", and that’s okay. Start with Day " + oldest + " and clear one day at a time.";
    } else if (!r.done && r.today > 1) {
      title = "No ticks here yet";
      text = "Ticks are saved in the browser where you made them. If you have already solved some, open this page in that browser. Otherwise, start with Day 1.";
    } else if (r.lateLeft > 4) {
      title = "Let’s catch up, one day at a time";
      text = pending + areOpen + " Start with Day " + oldest + ". " + rest + " " + pacing;
    } else if (r.lateLeft) {
      title = "Almost caught up";
      text = "Only " + pending + (r.lateLeft === 1 ? " is" : " are") + " open. Finish Day " + oldest + " first. " + rest;
    } else if (r.leftToday) {
      title = r.today === 1 && !r.done ? "Day 1 starts here" : early ? "You’re ahead of the plan" : "You’re right on track";
      text = (r.today > 1 ? "Every earlier day is done. " : "") + "Today has " + count(r.leftToday, r.unit) + " left.";
    } else {
      title = "Today is done!";
      text = "Nothing is pending. Close the laptop and explain one of today’s solutions out loud, then rest.";
    }
    const next = r.finished ? 0 : r.lateLeft ? oldest : r.leftToday ? r.today : r.current;
    $("review").hidden = false;
    $("review").classList.toggle("is-late", r.lateLeft > 0);
    $("reviewDay").textContent = r.over && daysLeft > 0 ? "Catch-up day, " + nice(new Date(), { weekday: "long", day: "numeric", month: "long" }) : r.over ? "After the sprint" : "Day " + r.today + ", " + nice(new Date(), { weekday: "long", day: "numeric", month: "long" });
    $("reviewTitle").textContent = title;
    $("reviewText").textContent = text;
    $("reviewBar").style.setProperty("--done", r.done / TOTAL * 100 + "%");
    $("reviewBar").style.setProperty("--plan", planned / TOTAL * 100 + "%");
    $("reviewBar").setAttribute("aria-label", r.done + " of " + TOTAL + " done. The plan reaches " + planned + " by the end of today.");
    $("reviewDone").textContent = r.done + " of " + TOTAL + " done";
    $("reviewPlan").textContent = r.over ? "The plan was " + TOTAL : "Plan by tonight: " + planned;
    $("reviewLink").hidden = !next;
    $("reviewLink").href = "sprint_tracker.html#status-d" + next;
    $("reviewLink").textContent = "Open Day " + next;
  }

  refreshProgress();
  // Catches midnight passing while the page sits in a tab.
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshProgress(); });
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

// The hero's paper plane flies along its dotted trail once, then glides. Tap it to fly again.
// Without this script, or with reduced motion, the finished drawing stays in place.
(() => {
  const art = document.querySelector(".flight");
  const plane = art.querySelector(".plane");
  const trail = art.querySelector(".trail");
  const reveal = art.querySelector("mask path");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const length = trail.getTotalLength();
  const end = trail.getPointAtLength(length);
  const duration = 4200;
  let frame = 0;

  function heading(distance) {
    const a = trail.getPointAtLength(Math.max(0, distance - 3));
    const b = trail.getPointAtLength(Math.min(length, distance + 3));
    return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  }
  const landing = heading(length);

  function place(progress) {
    const at = trail.getPointAtLength(length * progress);
    const turn = heading(length * progress) - landing;
    const size = .6 + .4 * progress;
    plane.setAttribute("transform", `translate(${at.x} ${at.y}) rotate(${turn}) scale(${size}) translate(${-end.x} ${-end.y})`);
    plane.style.opacity = Math.min(1, progress * 12);
    reveal.style.strokeDashoffset = length * (1 - progress);
  }
  function land() {
    cancelAnimationFrame(frame);
    frame = 0;
    plane.removeAttribute("transform");
    plane.style.opacity = "";
    reveal.style.strokeDasharray = reveal.style.strokeDashoffset = "";
    art.classList.remove("is-flying");
    art.classList.add("has-landed");
  }
  function fly() {
    if (frame || still.matches) return;
    let began = 0;
    art.classList.remove("has-landed");
    art.classList.add("is-flying");
    reveal.style.strokeDasharray = length;
    place(0);
    frame = requestAnimationFrame(function step(now) {
      began ||= now;
      const time = (now - began) / duration;
      if (time >= 1 || still.matches) return land();
      place(time < .5 ? 2 * time * time : 1 - 2 * (1 - time) ** 2);
      frame = requestAnimationFrame(step);
    });
  }

  plane.addEventListener("click", fly);
  fly();
})();
