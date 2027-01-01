(() => {
  const { weeks, questions, sundays, solved } = window.semesterPlan;
  const get = id => document.getElementById(id);
  const byId = new Map(questions.map(question => [question.id, question]));
  const revisable = new Map([...solved, ...questions].map(question => [question.id, question]));
  const days = new Map(weeks.flatMap(week => week.days.map((date, offset) => [date, { week, offset }])));
  const key = 'vasavi-semester-sprint-spring-2027-v1';
  let persistent = true;
  const state = { done: {}, reflections: {}, review: {}, slots: {}, sessions: {}, notes: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    for (const [id, record] of Object.entries(saved?.reflections || {})) {
      if (byId.has(id) && typeof record?.note === 'string' && record.note.trim() &&
          typeof record.completedAt === 'string' && Number.isFinite(Date.parse(record.completedAt)) &&
          days.has(record.practiceDay)) {
        state.reflections[id] = record;
        if (saved.done?.[id] === true) state.done[id] = true;
      }
    }
    for (const [id, value] of Object.entries(saved?.review || {})) if (byId.has(id) && value === true) state.review[id] = true;
    for (const [day, value] of Object.entries(saved?.slots || {})) {
      const minutes = typeof value === 'number' ? value : value?.minutes;
      if (days.has(day) && !days.get(day).week.protected && Number.isInteger(minutes) && minutes >= 0 && minutes <= 360) state.slots[day] = minutes;
    }
    for (const [day, value] of Object.entries(saved?.notes || {})) if (days.has(day) && typeof value === 'string') state.notes[day] = value;
    for (const [day, session] of Object.entries(saved?.sessions || {})) {
      if (days.has(day) && Array.isArray(session?.main) && Array.isArray(session?.extra)) {
        // Rebuild a day whose questions have since left the list.
        if (![...session.main, ...session.extra].every(id => byId.has(id))) continue;
        const main = [...new Set(session.main.filter(id => byId.has(id)))].slice(0, 4);
        const extra = [...new Set(session.extra.filter(id => byId.has(id) && !main.includes(id)))];
        state.sessions[day] = { main, extra, budget: session.budget };
      }
    }
  } catch {
    persistent = false;
  }
  const indiaDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
  const localDay = () => {
    const parts = Object.fromEntries(indiaDay.formatToParts().map(({ type, value }) => [type, value]));
    return [parts.year, parts.month, parts.day].join('-');
  };
  const firstDay = weeks[0].days[0];
  let selected = days.has(localDay()) ? localDay() : firstDay;
  let view = 'today';
  let calendarMonth = Number(selected.slice(5, 7)) - 1;
  const dateFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const calendarMonths = [...new Set([...days.keys()].map(day => Number(day.slice(5, 7)) - 1))];
  const dateText = date => dateFormat.format(new Date(date + 'T12:00:00Z'));
  const completionFormat = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  });
  const displayHours = minutes => Number((minutes / 60).toFixed(2));
  const remaining = question => !state.done[question.id];
  const minutesFor = date => {
    const { week, offset } = days.get(date);
    return week.protected ? 0 : state.slots[date] ?? week.minutes[offset];
  };
  // Sundays are for revision, so they never suggest new questions.
  const isSunday = date => new Date(date + 'T00:00:00Z').getUTCDay() === 0 && !days.get(date).week.protected;
  const markup = text => String(text).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);

  function save(message) {
    try { localStorage.setItem(key, JSON.stringify(state)); persistent = true; }
    catch { persistent = false; }
    if (message) get('status').textContent = message + (persistent ? '' : ' This browser could not save your changes.');
  }

  function sessionFor(day) {
    const { week } = days.get(day);
    const budget = minutesFor(day);
    const previous = state.sessions[day];
    if (previous?.budget === budget) {
      refillOptional(previous, true);
      return previous;
    }

    // Keep completed recommendations visible when the learner edits today's hours.
    const main = previous?.main.filter(id => state.done[id]) || [];
    const extra = previous?.extra.filter(id => state.done[id]) || [];
    const candidates = questions.filter(remaining);
    const capacity = Math.max(0, budget - [...main, ...extra].reduce((sum, id) => sum + byId.get(id).minutes, 0));
    let available = capacity;
    const maxMain = week.protected ? 0 : budget >= 100 ? 4 : budget >= 70 ? 3 : budget >= 55 ? 2 : budget > 0 ? 1 : 0;
    let used = 0;
    while (main.length < maxMain && available && used < candidates.length) {
      const question = candidates[used];
      if (question.minutes > available + 5 && used > 0) break;
      available = Math.max(0, available - question.minutes);
      main.push(question.id);
      used++;
    }
    const session = { main, extra, budget };
    state.sessions[day] = session;
    refillOptional(session, false);
    save();
    return session;
  }

  function refillOptional(session, persist) {
    const active = session.extra.filter(id => !state.done[id]).length;
    if (active >= 2) return;
    const seen = new Set([...session.main, ...session.extra]);
    const next = questions.filter(question => remaining(question) && !seen.has(question.id))
      .slice(0, 2 - active).map(question => question.id);
    const needed = 2 - active - next.length;
    const move = needed ? session.main.filter(id => !state.done[id]).slice(-needed) : [];
    if (!next.length && !move.length) return;
    session.main = session.main.filter(id => !move.includes(id));
    session.extra.push(...move, ...next);
    if (persist) save();
  }

  function renderTimetable() {
    const { week } = days.get(selected);
    const container = get('timetableFields');
    if (week.protected) {
      container.innerHTML = '<p>This week is reserved for midsems.</p>';
      return;
    }
    container.innerHTML = '<p>DSA hours per day</p><div class="slots">' + week.days.filter(day => !isSunday(day)).map(day => {
      const label = dateText(day);
      return '<label>' + label + '<input type="number" data-slot="' + day + '" min="0" max="6" step="0.25" aria-label="DSA hours for ' +
        label + '" value="' + displayHours(minutesFor(day)) + '"></label>';
    }).join('') + '</div><p>Use 0 for a day off. Hours change how many questions the tracker suggests. Sundays are for revision.</p>';
  }

  function progress() {
    const done = questions.length - questions.filter(remaining).length;
    get('progress').value = done;
    get('progressText').textContent = done + ' / ' + questions.length + ' done';
    get('progressPct').textContent = Math.round(done / questions.length * 100) + '%';
    const { month: stage } = days.get(selected).week;
    const inStage = questions.filter(question => days.get(question.day).week.month === stage);
    get('stageName').textContent = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April' }[stage];
    get('stageText').textContent = inStage.filter(question => !remaining(question)).length + ' / ' + inStage.length + ' done';
    get('months').innerHTML = ['Jan', 'Feb', 'Mar', 'Apr'].map(month => {
      const group = questions.filter(question => days.get(question.day).week.month === month);
      const finished = group.length - group.filter(remaining).length;
      return '<div class="month"><strong>' + month + '</strong><span>' + finished + ' / ' + group.length + ' done</span></div>';
    }).join('');
  }

  function card(question, first, optional = false) {
    const id = markup(question.id);
    const marked = !!state.review[question.id];
    const record = state.done[question.id] && state.reflections[question.id];
    return '<article class="question"' + (optional ? ' data-optional' : '') + '><label class="question-info"><input type="checkbox" data-done="' + id + '"' +
      (remaining(question) ? '' : ' checked') + '><span>' + markup(question.title) +
      (optional ? ' <span class="optional-pill">Optional</span>' : '') + '<span class="meta">' +
      markup(question.platform + ' · ' + question.topic + ' · ' + question.est + ' min') +
      '</span></span></label><div class="actions"><a class="solve' + (first ? ' gold' : '') + '" href="' + markup(question.url) +
      '" target="_blank" rel="noopener noreferrer" aria-label="Solve ' + markup(question.title) + '">Solve</a>' +
      '<button type="button" data-review="' + id + '" aria-pressed="' + marked + '" aria-label="' +
      (marked ? 'Remove from saved to revisit: ' : 'Save to revisit: ') + markup(question.title) + '">' +
      (marked ? 'Saved to revisit' : 'Save to revisit') + '</button></div>' +
      (record ? '<details class="completion-note"><summary>Learning note · <time datetime="' + markup(record.completedAt) + '">' +
        completionFormat.format(new Date(record.completedAt)) + '</time></summary><p>' + markup(record.note) + '</p></details>' : '') +
      '</article>';
  }

  function revisionRow(question) {
    return '<article class="question"><div class="question-info"><span>' + markup(question.title) +
      '<span class="meta">' + markup(question.platform + ' · ' + question.topic) + '</span></span></div>' +
      '<div class="actions"><a class="solve gold" href="' + markup(question.url) +
      '" target="_blank" rel="noopener noreferrer" aria-label="Solve again: ' + markup(question.title) + '">Solve again</a></div></article>';
  }

  function renderSunday() {
    const picked = (sundays[selected] || []).map(id => revisable.get(id)).filter(Boolean);
    const saved = questions.filter(question => state.review[question.id] && !picked.includes(question));
    get('planner').innerHTML = '<p class="queue-meta muted">' + markup((selected === localDay() ? 'Today · ' : 'Preview · ') +
      dateText(selected) + ' · Revision day') + '</p>';
    get('questionList').innerHTML = '<p>' + (picked.length ?
      'No new questions today. Solve these again without looking at your old code.' :
      'No new questions today. Dinesh will give you the ones to revise.') + '</p>' +
      picked.map(revisionRow).join('') +
      (saved.length ? '<h3 class="sunday-saved">Saved to revisit</h3>' + saved.map(question => card(question, false)).join('') : '');
  }

  function catchup() {
    const prior = new Set();
    for (const [day, session] of Object.entries(state.sessions)) {
      if (day < selected) for (const id of [...session.main, ...session.extra]) prior.add(id);
    }
    return questions.filter(question => remaining(question) && prior.has(question.id));
  }

  function render({ timetable = true } = {}) {
    const sunday = isSunday(selected);
    const session = sunday ? null : sessionFor(selected);
    const { week } = days.get(selected);
    const carried = catchup();
    const review = questions.filter(question => state.review[question.id]);
    const allDone = questions.every(question => !remaining(question));
    document.querySelector('[data-view=catchup]').textContent = 'Catch up' + (carried.length ? ' · ' + carried.length : '');
    document.querySelector('[data-view=review]').textContent = 'Saved to revisit' + (review.length ? ' · ' + review.length : '');

    get('searchBox').hidden = view !== 'all';

    let list;
    let intro;
    let empty;
    if (view === 'today' && sunday) {
      renderSunday();
      if (timetable) renderTimetable();
      progress();
      return;
    } else if (view === 'today') {
      const suggested = session.main.map(id => byId.get(id)).filter(remaining);
      const optional = session.extra.map(id => byId.get(id)).filter(remaining).slice(0, 2);
      const completed = [...session.main, ...session.extra].map(id => byId.get(id)).filter(question => !remaining(question));
      intro = (selected === localDay() ? 'Today · ' : 'Preview · ') + dateText(selected) +
        ' · ' + displayHours(minutesFor(selected)) + 'h available';
      get('planner').innerHTML = '<p class="queue-meta muted">' + markup(intro) + '</p>';
      const first = suggested[0] || optional[0];
      const message = !suggested.length && !allDone && (week.protected || minutesFor(selected) === 0) ?
        '<p class="muted">' + (week.protected ? 'Midsem week. Practise only if you want to.' : 'Day off. These questions are here if you want them.') + '</p>' : '';
      get('questionList').innerHTML = message +
        suggested.map(question => card(question, question === first)).join('') +
        optional.map(question => card(question, question === first, true)).join('') +
        (completed.length ? '<div class="completed-list"><h3>Completed · ' + completed.length + '</h3>' +
          completed.map(question => card(question, false)).join('') + '</div>' : '') +
        (allDone ? '<p><strong>You’ve finished the 100.</strong> Pick extras from <a href="https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet">Striver’s A2Z sheet</a>.</p>' : '');
      if (timetable) renderTimetable();
      progress();
      return;
    } else if (view === 'catchup') {
      list = carried;
      intro = 'Unfinished questions you’ve already seen. These stay available and carry no penalty.';
      empty = 'No earlier suggestions left open.';
    } else if (view === 'review') {
      list = review;
      intro = 'Questions you bookmarked for another look.';
      empty = 'Use Save to revisit beside a question to keep it here.';
    } else {
      list = [...questions.filter(remaining), ...questions.filter(question => !remaining(question))];
      intro = 'Pick any question. Finished ones appear below the remaining list.';
      const words = get('searchInput').value.trim().toLowerCase().split(/\s+/);
      list = list.filter(question => {
        const text = [question.title, question.topic, question.platform === 'CF' ? 'Codeforces' : question.platform].join(' ').toLowerCase();
        return words.every(word => text.includes(word));
      });
      empty = 'No question matches that search.';
    }

    get('planner').innerHTML = '<p class="queue-meta muted">' + markup(intro) + '</p>';
    list = [...list.filter(remaining), ...list.filter(question => !remaining(question))];
    const first = list.find(remaining);
    const body = list.map(question => card(question, question === first)).join('');
    const finish = allDone ? '<p><strong>You’ve finished the 100.</strong> Pick extras from <a href="https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet">Striver’s A2Z sheet</a>, or ask Dinesh for a fresh set.</p>' : '';
    get('questionList').innerHTML = finish + (body || (allDone ? '' : '<p>' + markup(empty ?? '') + '</p>'));
    if (timetable) renderTimetable();
    progress();
  }

  function setView(next) {
    view = next;
    document.querySelectorAll('[data-view]').forEach(button => button.setAttribute('aria-pressed', button.dataset.view === view));
    render({ timetable: false });
  }

  function showDateLabel() {
    get('showCalendar').textContent = 'Calendar · ' + dateText(selected);
  }

  function selectDay(day) {
    selected = day;
    showDateLabel();
    get('notes').value = state.notes[selected] || '';
    get('timetableStatus').textContent = '';
    setView('today');
    renderTimetable();
  }

  function drawCalendar() {
    const year = Number(firstDay.slice(0, 4));
    const first = new Date(Date.UTC(year, calendarMonth, 1));
    const start = (first.getUTCDay() + 6) % 7;
    const length = new Date(Date.UTC(year, calendarMonth + 1, 0)).getUTCDate();
    get('calendarMonth').textContent = monthFormat.format(first);
    get('prevMonth').disabled = !calendarMonths.includes(calendarMonth - 1);
    get('nextMonth').disabled = !calendarMonths.includes(calendarMonth + 1);
    const headers = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(name => '<span class="calendar-weekday">' + name + '</span>').join('');
    let cells = '<span aria-hidden="true"></span>'.repeat(start);
    for (let i = 1; i <= length; i++) {
      const day = new Date(Date.UTC(year, calendarMonth, i)).toISOString().slice(0, 10);
      const available = days.has(day);
      const today = day === localDay();
      const exam = days.get(day)?.week.protected;
      cells += '<button type="button" data-calendar-day="' + day + '" aria-label="' +
        dateText(day) + (exam ? ', exam day' : '') + '"' + (today ? ' aria-current="date"' : '') +
        ' aria-pressed="' + (day === selected) + '"' + (available ? '' : ' disabled') + '>' + i + '</button>';
    }
    get('calendarDays').innerHTML = headers + cells;
  }

  // A press that starts and ends on the backdrop closes the dialog. Dragging a text selection out of it doesn't.
  function closeOnOutsideClick(dialog) {
    const outside = event => {
      const box = dialog.getBoundingClientRect();
      return event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom);
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', event => { pressedOutside = outside(event); });
    dialog.addEventListener('click', event => {
      if (pressedOutside && outside(event)) dialog.close();
      pressedOutside = false;
    });
  }

  const calendar = get('calendar');
  closeOnOutsideClick(calendar);
  showDateLabel();
  get('showCalendar').addEventListener('click', () => {
    calendarMonth = Number(selected.slice(5, 7)) - 1;
    drawCalendar();
    calendar.showModal();
    calendar.querySelector('[aria-pressed="true"]')?.focus();
  });
  get('closeCalendar').addEventListener('click', () => calendar.close());
  get('prevMonth').addEventListener('click', () => { calendarMonth--; drawCalendar(); });
  get('nextMonth').addEventListener('click', () => { calendarMonth++; drawCalendar(); });
  get('calendarDays').addEventListener('click', event => {
    const day = event.target.closest('[data-calendar-day]')?.dataset.calendarDay;
    if (!days.has(day)) return;
    selectDay(day);
    calendar.close();
  });
  get('calendarDays').addEventListener('keydown', event => {
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    if (!delta || !event.target.dataset.calendarDay) return;
    event.preventDefault();
    const next = new Date(event.target.dataset.calendarDay + 'T00:00:00Z');
    next.setUTCDate(next.getUTCDate() + delta);
    const day = next.toISOString().slice(0, 10);
    if (!days.has(day)) return;
    if (next.getUTCMonth() !== calendarMonth) {
      calendarMonth = next.getUTCMonth();
      drawCalendar();
    }
    calendar.querySelector('[data-calendar-day="' + day + '"]')?.focus();
  });
  document.querySelector('.switcher').addEventListener('click', event => {
    if (event.target.dataset.view) setView(event.target.dataset.view);
  });
  get('searchInput').addEventListener('input', () => render({ timetable: false }));
  let lastRealDay = localDay();
  document.addEventListener('visibilitychange', () => {
    const current = localDay();
    if (document.hidden || current === lastRealDay) return;
    if (selected === lastRealDay && days.has(current)) selectDay(current);
    if (calendar.open) drawCalendar();
    lastRealDay = current;
  });

  get('timetableFields').addEventListener('change', event => {
    const date = event.target.dataset.slot;
    if (!days.has(date)) return;
    const hours = event.target.valueAsNumber;
    if (!Number.isFinite(hours) || hours < 0 || hours > 6) {
      event.target.value = displayHours(minutesFor(date));
      get('timetableStatus').textContent = 'Enter a daily total between 0 and 6 hours.';
      return;
    }
    state.slots[date] = Math.round(hours * 60);
    save();
    render({ timetable: false });
    get('timetableStatus').textContent = 'Hours updated for ' + dateText(date) + '.' +
      (persistent ? '' : ' Changes last for this visit only.');
  });

  get('questionList').addEventListener('change', event => {
    const id = event.target.dataset.done;
    if (!id) return;
    if (event.target.checked) {
      event.target.checked = false;
      beginReflection(id, event.target);
      return;
    }
    delete state.done[id];
    save('Returned to the practice queue. Your previous note is kept for the next attempt.');
    render({ timetable: false });
    (document.querySelector('[data-done="' + CSS.escape(id) + '"]') ||
      document.querySelector('[data-view="' + view + '"]')).focus();
  });

  const reflectionDialog = get('reflectionDialog');
  const reflectionNote = get('reflectionNote');
  let pendingReflection;
  const drafts = new Map(); // Unsaved notes, kept if the dialog closes by accident.
  closeOnOutsideClick(reflectionDialog);

  function beginReflection(id, opener) {
    pendingReflection = { id, opener, practiceDay: selected };
    get('reflectionProblem').textContent = byId.get(id).title;
    reflectionNote.value = drafts.get(id) ?? state.reflections[id]?.note ?? '';
    get('reflectionError').textContent = '';
    reflectionDialog.showModal();
    reflectionNote.focus();
  }

  get('cancelReflection').addEventListener('click', () => reflectionDialog.close());
  reflectionDialog.addEventListener('close', () => {
    if (pendingReflection) drafts.set(pendingReflection.id, reflectionNote.value);
    if (pendingReflection?.opener?.isConnected) pendingReflection.opener.focus();
    pendingReflection = null;
  });
  reflectionNote.addEventListener('input', () => { get('reflectionError').textContent = ''; });
  get('reflectionForm').addEventListener('submit', event => {
    event.preventDefault();
    if (!pendingReflection) return;
    const note = reflectionNote.value.trim();
    if (!note || note.length > 1500) {
      get('reflectionError').textContent = 'Write a short learning note before marking the question done.';
      reflectionNote.focus();
      return;
    }
    const { id, practiceDay } = pendingReflection;
    state.reflections[id] = { note, completedAt: new Date().toISOString(), practiceDay };
    state.done[id] = true;
    drafts.delete(id);
    pendingReflection = null;
    reflectionDialog.close();
    save('Learning note saved and question marked done.');
    render({ timetable: false });
    (document.querySelector('[data-done="' + CSS.escape(id) + '"]') ||
      document.querySelector('[data-view="' + view + '"]')).focus();
  });
  get('questionList').addEventListener('click', event => {
    const id = event.target.closest('[data-review]')?.dataset.review;
    if (!id) return;
    if (state.review[id]) delete state.review[id];
    else state.review[id] = true;
    save(state.review[id] ? 'Saved to revisit.' : 'Removed from saved to revisit.');
    render({ timetable: false });
    (document.querySelector('[data-review="' + CSS.escape(id) + '"]') ||
      document.querySelector('[data-view="' + view + '"]')).focus();
  });

  get('notes').value = state.notes[selected] || '';
  get('notes').addEventListener('input', event => {
    state.notes[selected] = event.target.value;
    save(persistent ? '' : 'Notes updated.');
  });
  get('copy').addEventListener('click', async () => {
    const list = records => records.map(question => '- ' + question.title + ' · ' + question.url);
    const completed = questions.filter(question => !remaining(question))
      .sort((a, b) => state.reflections[b.id].completedAt.localeCompare(state.reflections[a.id].completedAt));
    const learning = completed.flatMap(question => {
      const { note, completedAt, practiceDay } = state.reflections[question.id];
      return [
        '### ' + question.title,
        '- Problem: ' + question.url,
        '- Platform: ' + question.platform,
        '- Completed at (UTC): ' + completedAt,
        '- Selected practice date: ' + practiceDay,
        '',
        ...note.split(/\r?\n/).map(line => '> ' + line),
        '',
      ];
    });
    const brief = [
      '# Vasavi’s spring 2027 DSA sprint', 'Exported at (UTC): ' + new Date().toISOString(), get('progressText').textContent,
      '', '## Completed problems and learning notes', ...learning,
      '', '## Saved to revisit', ...list(questions.filter(question => state.review[question.id])),
      '', '## Notes', ...Object.entries(state.notes).sort().filter(([, note]) => note.trim()).map(([day, note]) => day + '\n' + note),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(brief);
      get('copyText').hidden = true;
      get('copyStatus').textContent = 'Copied.';
    } catch {
      const fallback = get('copyText');
      fallback.hidden = false;
      fallback.value = brief;
      fallback.focus();
      fallback.select();
      get('copyStatus').textContent = 'Status selected. Copy it with Ctrl+C or Command+C.';
    }
  });

  render();
})();
