/* No network calls or libraries: the lesson data and all visuals are local. */
(function () {
  'use strict';
  window.SprintLearning = { attach };

  function attach({ checkboxes, isPersistent = () => true }) {
    const lessons = window.SprintLessons;
    const dialog = document.createElement('dialog');
    dialog.className = 'learn-dialog';
    dialog.setAttribute('aria-labelledby', 'learnTitle');
    dialog.innerHTML = `
      <header class="learn-head"><div><p class="learn-eyebrow" id="learnEyebrow"></p><h2 id="learnTitle"></h2></div><button type="button" class="learn-close" aria-label="Close understanding check">×</button></header>
      <div class="learn-body">
        <section id="learnConfirm"><h3>Ready to mark this done?</h3><p>Run your code and test a few edge cases first. Then try one quick question about the idea behind your solution.</p><p class="learn-muted">Your tick is added after the check. The animated walkthrough opens afterwards.</p><div class="learn-actions"><button type="button" class="btn btn-ember" id="learnStart">I've tested it — quiz me</button><button type="button" class="btn btn-ghost" id="learnCancel">Keep practising</button></div></section>
        <form class="learn-quiz" id="learnQuiz" hidden><fieldset><legend id="learnQuestion"></legend><div class="learn-options" id="learnOptions"></div></fieldset><div class="learn-feedback" id="learnFeedback" role="status" hidden></div><div class="learn-actions"><button type="submit" class="btn" id="learnSubmit" disabled>Check my answer</button><button type="button" class="btn btn-ghost" id="learnQuizCancel">Back to my code</button></div></form>
        <section class="learn-success" id="learnSuccess" hidden><div class="learn-summit"><svg class="learn-medal" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><defs><clipPath id="learnPatch"><circle cx="60" cy="60" r="44"/></clipPath></defs><circle class="medal-cloth" cx="60" cy="60" r="56"/><circle class="medal-stitch" cx="60" cy="60" r="50"/><g clip-path="url(#learnPatch)"><path class="medal-sky" d="M0 0h120v120H0z"/><circle class="medal-sun" cx="60" cy="50" r="17"/><path class="medal-far" d="M8 86 40 46l16 18 14-26 42 50v30H8z"/><path class="medal-snow" d="m40 46-11 14 8-2 4 5 6-6 6 3zM70 38 57 61l8-3 5 6 6-6 9 4z"/><path class="medal-near" d="M8 92q26-22 50-8t54-6v40H8z"/></g><circle class="medal-rim" cx="60" cy="60" r="44"/><path class="medal-tick-edge" pathLength="1" d="m36 62 17 18 35-40"/><path class="medal-tick" pathLength="1" d="m36 62 17 18 35-40"/></svg></div><h3>You earned this tick.</h3><div class="learn-day"><span id="learnDots" aria-hidden="true"></span><b id="learnDay"></b></div><p class="learn-explanation" id="learnExplanation"></p><p class="learn-muted" id="learnSaved"></p><div class="learn-actions"><button type="button" class="btn btn-ember" id="learnWatch">Watch the walkthrough</button><button type="button" class="btn btn-ghost" id="learnDone">Back to tracker</button></div></section>
        <section id="learnWalk" hidden><div class="walk-summary"><p id="walkIdea"></p><div class="walk-complexity" id="walkComplexity"></div></div><p class="walk-example" id="walkExample"></p><div class="walk-stage"><div id="walkVisual" aria-label="Algorithm state"></div><div class="walk-stats" id="walkStats"></div><p class="walk-caption" id="walkCaption" aria-live="polite" aria-atomic="true"></p></div><div class="walk-controls"><button type="button" class="btn btn-ghost" id="walkPrev" aria-label="Previous step">← Back</button><button type="button" class="btn" id="walkPlay">Play</button><button type="button" class="btn btn-ghost" id="walkNext" aria-label="Next step">Next →</button><button type="button" class="btn btn-ghost" id="walkReset">Restart</button><label class="walk-speed">Pace <select id="walkSpeed"><option value="2200">Slow</option><option value="1400" selected>Normal</option><option value="800">Quick</option></select></label></div><div class="walk-position"><span id="walkCount"></span><input type="range" id="walkSeek" min="0" value="0" aria-label="Walkthrough step"></div><details class="walk-algorithm"><summary>The algorithm in plain steps</summary><pre id="walkAlgorithm"></pre></details><p class="walk-edge" id="walkEdge"></p><div class="learn-actions"><button type="button" class="btn btn-ghost" id="walkDone">Back to tracker</button></div></section>
        <div class="learn-confetti" id="learnConfetti" aria-hidden="true"></div>
      </div>`;
    document.body.append(dialog);
    const $ = id => dialog.querySelector('#' + id);
    $('walkVisual').setAttribute('role', 'group');
    const panels = ['learnConfirm', 'learnQuiz', 'learnSuccess', 'learnWalk'];
    const reviews = new Map();
    let current, lesson, returnTo, frameIndex = 0, timer = null, confettiTimer = null;
    let answerOrder = [];

    function show(panel) {
      stop();
      panels.forEach(id => { $(id).hidden = id !== panel; });
      dialog.scrollTop = 0;
    }
    function open(cb, review, trigger) {
      current = cb;
      lesson = lessons[cb.id];
      returnTo = trigger || cb;
      $('learnTitle').textContent = cb.closest('.problem-row').querySelector('.problem-title').dataset.problemTitle;
      $('learnEyebrow').textContent = 'Day ' + cb.id.split('_')[1] + ' · ' + (review ? 'Solution walkthrough' : 'Understanding check');
      dialog.querySelector('.learn-close').setAttribute('aria-label', review ? 'Close walkthrough' : 'Close understanding check');
      clearConfetti();
      show(review ? 'learnWalk' : 'learnConfirm');
      if (review) prepareWalk();
      document.body.classList.add('learning-open');
      dialog.showModal();
      (review ? $('walkPlay') : $('learnStart')).focus();
    }
    function close() { dialog.close(); }
    dialog.querySelector('.learn-close').addEventListener('click', close);
    ['learnCancel', 'learnQuizCancel', 'learnDone', 'walkDone'].forEach(id => $(id).addEventListener('click', close));
    dialog.addEventListener('click', event => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) close();
    });
    dialog.addEventListener('close', () => {
      stop(); clearConfetti();
      document.body.classList.remove('learning-open');
      if (returnTo && returnTo.getClientRects().length) returnTo.focus({ preventScroll: true });
      else document.getElementById('searchInput').focus({ preventScroll: true });
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

    checkboxes.forEach(cb => {
      if (!lessons[cb.id]) throw new Error('Missing lesson: ' + cb.id);
      const title = cb.closest('.problem-row').querySelector('.problem-title');
      const label = document.createElement('label');
      label.className = title.className;
      label.htmlFor = cb.id;
      label.dataset.problemTitle = title.textContent.replace(/\$/g, '').replace(/`/g, '');
      label.append(...title.childNodes);
      title.replaceWith(label);
      cb.addEventListener('click', event => {
        // Native checkbox activation toggles before click; cancelling restores it.
        if (cb.checked) {
          event.preventDefault();
          queueMicrotask(() => { if (!dialog.open) open(cb, false); });
        }
      });
      const review = document.createElement('button');
      review.type = 'button'; review.className = 'walkthrough-link'; review.textContent = 'Walkthrough';
      review.setAttribute('aria-label', 'Watch walkthrough: ' + label.dataset.problemTitle);
      review.addEventListener('click', () => open(cb, true, review));
      cb.closest('.problem-row').querySelector('.problem-right').append(review);
      reviews.set(cb, review);
    });

    $('learnStart').addEventListener('click', () => {
      show('learnQuiz');
      $('learnQuestion').textContent = lesson.quiz;
      $('learnFeedback').hidden = true;
      $('learnSubmit').disabled = true;
      answerOrder = lesson.options.map((text, index) => ({ text, correct: index === 0 }));
      for (let i = answerOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [answerOrder[i], answerOrder[j]] = [answerOrder[j], answerOrder[i]];
      }
      $('learnOptions').replaceChildren(...answerOrder.map((option, index) => {
        const label = document.createElement('label'); label.className = 'learn-option';
        const radio = document.createElement('input'); radio.type = 'radio'; radio.name = 'understanding'; radio.value = index;
        const text = document.createElement('span'); text.textContent = option.text;
        label.append(radio, text); return label;
      }));
      $('learnOptions').querySelector('input').focus();
    });
    $('learnOptions').addEventListener('change', () => { $('learnSubmit').disabled = false; $('learnFeedback').hidden = true; });
    $('learnQuiz').addEventListener('submit', event => {
      event.preventDefault();
      const selected = $('learnOptions').querySelector('input:checked');
      if (!selected) return;
      if (!answerOrder[Number(selected.value)].correct) {
        $('learnFeedback').textContent = 'Try another trace. ' + lesson.hint;
        $('learnFeedback').hidden = false;
        return;
      }
      current.checked = true;
      current.dispatchEvent(new Event('change', { bubbles: true }));
      refresh();
      show('learnSuccess');
      showDay();
      $('learnExplanation').textContent = lesson.explanation;
      $('learnSaved').textContent = isPersistent() ? 'Tick saved. Come back to the walkthrough whenever you want.' : 'Tick added for this visit. Browser storage is unavailable, so this tick cannot survive a reload.';
      $('learnWatch').focus();
      celebrate();
    });

    // One dot for each problem in this day. The new one pops in.
    function showDay() {
      const day = current.id.split('_')[1];
      const boxes = [...current.closest('.day-card').querySelectorAll('.problem-row input[type="checkbox"]')];
      const done = boxes.filter(box => box.checked).length;
      $('learnDots').replaceChildren(...boxes.map(box => {
        const dot = document.createElement('i');
        dot.classList.toggle('is-done', box.checked); dot.classList.toggle('is-new', box === current);
        return dot;
      }));
      $('learnDay').textContent = done === boxes.length ? 'Day ' + day + ' complete!' : done + ' of ' + boxes.length + ' done on Day ' + day;
    }
    function clearConfetti() { clearTimeout(confettiTimer); $('learnConfetti').replaceChildren(); }
    function celebrate() {
      clearConfetti();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      // Leaves, petals, snow and small stars drift down over the landscape for about three seconds.
      const shapes = [['leaf', '#FF9A3C'], ['petal', '#FFB9A6'], ['star', '#FFD26C'], ['leaf', '#63C7AE'], ['snow', '#FFFFFF'], ['petal', '#B9C9FF']];
      for (let i = 0; i < 42; i++) {
        const [shape, colour] = shapes[i % shapes.length];
        const particle = document.createElement('span'); particle.className = 'learn-particle is-' + shape;
        const set = (name, value) => particle.style.setProperty(name, value);
        set('--particle-color', colour);
        set('--x', Math.random() * 100 + '%');
        set('--dx', (Math.random() - .5) * 160 + 'px');
        set('--dy', 260 + Math.random() * 260 + 'px');
        set('--spin', (Math.random() - .5) * 720 + 'deg');
        set('--size', 8 + Math.random() * 9 + 'px');
        particle.style.animationDelay = .25 + Math.random() * .8 + 's';
        $('learnConfetti').append(particle);
      }
      confettiTimer = setTimeout(clearConfetti, 3400);
    }
    function refresh() { reviews.forEach((button, cb) => { button.hidden = !cb.checked; }); }

    $('learnWatch').addEventListener('click', () => {
      clearConfetti(); show('learnWalk');
      $('learnEyebrow').textContent = 'Day ' + current.id.split('_')[1] + ' · Solution walkthrough';
      dialog.querySelector('.learn-close').setAttribute('aria-label', 'Close walkthrough');
      prepareWalk(); $('walkPlay').focus();
    });
    function prepareWalk() {
      frameIndex = 0;
      $('walkIdea').textContent = lesson.idea;
      $('walkExample').textContent = 'Example: ' + lesson.example;
      $('walkComplexity').replaceChildren(...[lesson.time, lesson.space].map(value => { const span = document.createElement('span'); span.textContent = value; return span; }));
      $('walkAlgorithm').textContent = lesson.algorithm;
      dialog.querySelector('.walk-algorithm').open = false;
      $('walkEdge').textContent = 'Also test: ' + lesson.edge;
      $('walkSeek').max = lesson.frames.length - 1;
      renderFrame();
    }
    function renderFrame() {
      const frame = lesson.frames[frameIndex];
      $('walkVisual').replaceChildren(...frame.rows.map(row => {
        const lane = document.createElement('div'); lane.className = 'walk-lane'; lane.dataset.kind = row.kind || 'array';
        const label = document.createElement('div'); label.className = 'walk-lane-label'; label.textContent = row.label;
        const cells = document.createElement('div'); cells.className = 'walk-cells';
        const values = row.values.length ? row.values : ['∅'];
        values.forEach((value, index) => {
          const wrap = document.createElement('div'); wrap.className = 'walk-cell-wrap';
          const cell = document.createElement('div'); cell.className = 'walk-cell'; cell.textContent = String(value);
          if ((row.active || []).includes(index)) cell.classList.add('is-active');
          if (row.markers && row.markers[index]) cell.classList.add('is-marked');
          const indexLabel = document.createElement('span'); indexLabel.className = 'walk-index'; indexLabel.textContent = row.values.length ? index : '';
          wrap.append(cell, indexLabel);
          if (row.markers && row.markers[index]) { const marker = document.createElement('span'); marker.className = 'walk-marker'; marker.textContent = row.markers[index]; wrap.append(marker); }
          cells.append(wrap);
        });
        lane.append(label, cells); return lane;
      }));
      $('walkStats').replaceChildren(...Object.entries(frame.stats || {}).map(([key, value]) => { const span = document.createElement('span'); span.textContent = key + ': ' + value; return span; }));
      $('walkCaption').textContent = frame.note;
      $('walkCount').textContent = (frameIndex + 1) + ' / ' + lesson.frames.length;
      $('walkSeek').value = frameIndex;
      $('walkPrev').disabled = frameIndex === 0;
      $('walkNext').disabled = frameIndex === lesson.frames.length - 1;
      if (frameIndex === lesson.frames.length - 1) stop();
    }
    function stop() { clearInterval(timer); timer = null; $('walkPlay').textContent = 'Play'; }
    function play() {
      if (frameIndex === lesson.frames.length - 1) { frameIndex = 0; renderFrame(); }
      $('walkPlay').textContent = 'Pause';
      timer = setInterval(() => { frameIndex++; renderFrame(); }, Number($('walkSpeed').value));
    }
    $('walkPlay').addEventListener('click', () => timer ? stop() : play());
    $('walkPrev').addEventListener('click', () => { stop(); frameIndex = Math.max(0, frameIndex - 1); renderFrame(); });
    $('walkNext').addEventListener('click', () => { stop(); frameIndex = Math.min(lesson.frames.length - 1, frameIndex + 1); renderFrame(); });
    $('walkReset').addEventListener('click', () => { stop(); frameIndex = 0; renderFrame(); });
    $('walkSeek').addEventListener('input', () => { stop(); frameIndex = Number($('walkSeek').value); renderFrame(); });
    $('walkSpeed').addEventListener('change', () => { if (timer) { stop(); play(); } });
    refresh();
    return { refresh };
  }
})();
