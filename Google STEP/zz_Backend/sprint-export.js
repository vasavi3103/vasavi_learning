// Moves winter sprint progress between the browser and a Markdown snapshot.
(function () {
  const button = document.getElementById('copyProgressBtn');
  const status = document.getElementById('copyProgressStatus');
  const manual = document.getElementById('copyProgressText');
  if (!button) return;

  let copiedTimer;

  const clean = text => text.replace(/\s+/g, ' ').trim();

  // Read titles now, before KaTeX replaces the $...$ parts with rendered math.
  const titles = new Map();
  document.querySelectorAll('.problem-title, .day-title').forEach(el => {
    titles.set(el.closest('.problem-row') || el, clean(el.textContent.replace(/\$([^$]*)\$/g, (match, math) => math.replace(/[\\_]/g, ''))));
  });

  function buildMarkdown() {
    const sections = [];
    let done = 0;
    let total = 0;
    let noteDays = 0;

    document.querySelectorAll('.day-card').forEach(card => {
      const rows = [...card.querySelectorAll('.problem-row')];
      const ticked = rows.filter(row => row.querySelector('input[type="checkbox"]').checked);
      const notes = card.querySelector('.notes-textarea');
      const noteText = notes ? notes.value.trim() : '';
      total += rows.length;
      done += ticked.length;
      if (noteText) noteDays++;
      if (!ticked.length && !noteText) return;

      const lines = [`## Day ${card.dataset.day}: ${titles.get(card.querySelector('.day-title'))} (${ticked.length}/${rows.length})`, ''];
      ticked.forEach(row => {
        const level = row.querySelector('.lvl');
        const title = titles.get(row);
        lines.push(`- [x] ${title}${level ? ` (${clean(level.textContent)})` : ''}`);
      });
      if (noteText) {
        if (ticked.length) lines.push('');
        lines.push('**Notes**', '');
        // Quoting keeps any # or - she typed from changing the file's structure.
        noteText.split(/\r?\n/).forEach(line => lines.push(line ? `> ${line}` : '>'));
      }
      sections.push(lines.join('\n'));
    });

    const now = new Date();
    const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
    const head = `# Vasavi's sprint progress\n\nCopied on ${date}. Done: ${done}/${total}. Days with notes: ${noteDays}.`;
    const body = sections.length ? sections.join('\n\n') : 'Nothing ticked and no notes yet.';
    return { text: `${head}\n\n${body}\n`, done, noteDays };
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      manual.value = text;
      manual.hidden = false;
      manual.select();
      try { return document.execCommand('copy'); }
      catch (fallbackError) { return false; }
    }
  }

  button.addEventListener('click', async () => {
    manual.hidden = true;
    const progress = buildMarkdown();
    const copied = await copy(progress.text);
    clearTimeout(copiedTimer);
    button.classList.toggle('is-copied', copied);
    if (copied) {
      copiedTimer = setTimeout(() => button.classList.remove('is-copied'), 2500);
      manual.hidden = true;
      button.focus({ preventScroll: true });
      status.textContent = `Copied ${progress.done} done and notes from ${progress.noteDays} ${progress.noteDays === 1 ? 'day' : 'days'}. Paste it into your sprint progress file.`;
    } else {
      status.textContent = 'Copying was blocked. Select the text below and press Ctrl+C.';
      manual.focus();
      manual.select();
    }
  });
  function planImport(text) {
    const lines = text.trim().split(/\r?\n/);
    const total = document.querySelectorAll('.day-card .problem-row').length;
    const counts = lines.find(line => /^Copied on \d{4}-\d{2}-\d{2}\. Done: \d+\/\d+\. Days with notes: \d+\.$/.test(line));
    if (lines[0] !== "# Vasavi's sprint progress" || !counts?.includes('/' + total + '.')) {
      throw Error('Choose a Markdown export from this winter sprint.');
    }
    const days = new Map([...document.querySelectorAll('.day-card')].map(card => [card.dataset.day, card]));
    const seen = new Set(), ticks = new Set(), notes = [], skipped = [];
    let day, card, quote;
    function finishNotes() {
      const value = quote?.join('\n').trim();
      if (value && card) notes.push({ day, field: card.querySelector('.notes-textarea'), value });
      quote = null;
    }
    for (const line of lines) {
      const heading = line.match(/^## Day (\d+): (.+) \(\d+\/\d+\)$/);
      if (heading) {
        finishNotes();
        day = heading[1];
        if (seen.has(day)) throw Error('Day ' + day + ' is listed twice.');
        seen.add(day);
        card = days.get(day);
        if (!card || titles.get(card.querySelector('.day-title')) !== clean(heading[2])) {
          skipped.push('Day ' + day + ' does not match this sprint.');
          card = null;
        }
      } else if (line === '**Notes**' && card) {
        if (quote) throw Error('Day ' + day + ' has more than one notes section.');
        quote = [];
      } else if (quote && /^>( |$)/.test(line)) {
        quote.push(line.replace(/^> ?/, ''));
      } else if (/^- \[x\] /i.test(line)) {
        const name = clean(line.slice(6));
        const rows = card ? [...card.querySelectorAll('.problem-row')] : [];
        const matches = rows.filter(row => {
          const title = titles.get(row);
          const level = row.querySelector('.lvl');
          return name === title || (level && name === title + ' (' + clean(level.textContent) + ')');
        });
        if (matches.length === 1) ticks.add(matches[0].querySelector('input[type="checkbox"]'));
        else skipped.push((day ? 'Day ' + day + ' · ' : '') + name);
      }
    }
    finishNotes();
    return { ticks: [...ticks], notes, skipped };
  }

  window.attachSprintImport = isPersistent => {
    const get = id => document.getElementById(id);
    const file = get('importProgressFile'), input = get('importProgressText');
    const preview = get('previewProgress'), apply = get('applyProgress');
    const feedback = get('importProgressStatus'), review = get('importProgressReview');
    const items = get('importProgressItems');
    let plan;
    function clear() {
      plan = null;
      apply.hidden = review.hidden = true;
      review.open = false;
      items.replaceChildren();
      feedback.textContent = '';
    }
    input.addEventListener('input', () => {
      file.value = '';
      preview.disabled = false;
      clear();
    });
    file.addEventListener('change', async () => {
      clear();
      const chosen = file.files[0];
      if (!chosen) return;
      input.value = '';
      preview.disabled = true;
      try {
        if (chosen.size > 250000) throw Error('Choose a sprint export under 250 KB.');
        const text = await chosen.text();
        if (file.files[0] === chosen) input.value = text;
      } catch (error) {
        if (file.files[0] === chosen) feedback.textContent = error.message;
      } finally {
        if (!file.files[0] || file.files[0] === chosen) preview.disabled = false;
      }
    });
    function pending() {
      return {
        ticks: plan.ticks.filter(cb => !cb.checked),
        notes: plan.notes.filter(({ field }) => !field.value.trim()),
        conflicts: plan.notes.filter(({ field, value }) => field.value.trim() && field.value.trim() !== value),
      };
    }
    function list(text) {
      const li = document.createElement('li');
      li.textContent = text;
      items.append(li);
    }
    preview.addEventListener('click', () => {
      clear();
      try { plan = planImport(input.value); }
      catch (error) { feedback.textContent = error.message; return; }
      const { ticks, notes, conflicts } = pending();
      feedback.textContent = 'Ready to add ' + ticks.length + ' ticks and ' + notes.length + ' days of notes. ' +
        (plan.ticks.length - ticks.length) + ' ticks already saved. ' + conflicts.length + ' existing notes kept. ' +
        plan.skipped.length + ' unmatched entries skipped.';
      for (const cb of ticks) list('Day ' + cb.closest('.day-card').dataset.day + ' · ' + titles.get(cb.closest('.problem-row')));
      for (const { day, value } of notes) list('Day ' + day + ' notes\n' + value);
      for (const { day, value } of conflicts) list('Day ' + day + ' keeps its current note. Imported note\n' + value);
      for (const entry of plan.skipped) list('Skipped · ' + entry);
      review.hidden = !items.children.length;
      apply.hidden = !ticks.length && !notes.length;
    });
    apply.addEventListener('click', () => {
      if (!plan) return;
      const { ticks, notes } = pending();
      for (const cb of ticks) {
        cb.checked = true;
        cb.dispatchEvent(new Event('change', { bubbles: true }));
      }
      for (const { field, value } of notes) {
        field.value = value;
        field.dispatchEvent(new Event('input', { bubbles: true }));
      }
      apply.hidden = true;
      plan = null;
      feedback.textContent = 'Imported ' + ticks.length + ' ticks and ' + notes.length + ' days of notes.' +
        (isPersistent() ? '' : ' Browser storage is blocked. Changes last for this visit only.');
      preview.focus();
    });
  };
})();
