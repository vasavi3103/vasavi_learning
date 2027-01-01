(() => {
  // January 9, 2027 at midnight in India. Links to a winter day or phase still open the winter sprint.
  const semesterStarts = Date.UTC(2027, 0, 8, 18, 30);
  function useSemesterView() {
    const { searchParams, hash } = new URL(location.href);
    return Date.now() >= semesterStarts && ['', '#practice', '#study-timer'].includes(hash) && searchParams.get('view') !== 'winter';
  }
  const semester = useSemesterView();
  document.documentElement.dataset.sprintView = semester ? 'semester' : 'winter';
  window.addEventListener('hashchange', () => {
    if (useSemesterView() !== semester) location.reload();
  });

  function loadScripts(urls) {
    for (const url of urls) {
      const script = document.createElement('script');
      script.async = false;
      script.src = url;
      document.body.append(script);
    }
  }

  window.StartSprintView = () => {
    if (!semester) {
      const extras = document.getElementById('winter-extras').content.querySelectorAll('script[src]');
      if (Date.now() >= semesterStarts) {
        const back = document.createElement('a');
        back.href = location.pathname.split('/').pop();
        back.textContent = 'This semester’s 100';
        document.querySelector('.hero-nav').append(back);
      }
      loadScripts([...extras].map(script => script.getAttribute('src')));
      return;
    }

    const template = document.getElementById('semester-view');
    document.querySelectorAll('[data-winter-style]').forEach(style => style.remove());
    document.getElementById('semester-style').media = 'all';
    document.title = 'Vasavi’s 100-question semester sprint';
    // Both sprints share the nav, drawings, timer and help dialog.
    const shared = ['.sketchbook', '.edition-nav', '#clockPanel', '#clockAnnouncement', '#helpBtn', '#helpDialog']
      .map(selector => document.querySelector(selector));
    const view = template.content.cloneNode(true);
    view.prepend(...shared.slice(0, 2));
    view.append(...shared.slice(2));
    document.body.replaceChildren(view);
    document.body.classList.add('semester');
    // Semester evenings are short, so add a 25 minute choice.
    const short = document.querySelector('#clockPresets [data-mins="45"]').cloneNode();
    short.dataset.mins = '25';
    short.textContent = '25 min';
    short.setAttribute('aria-pressed', 'false');
    document.getElementById('clockPresets').prepend(short);

    loadScripts([
      'zz_Backend/semester-sprint-questions.js',
      '../assets/desk-buddies/animals.js',
      'zz_Backend/semester-sprint.js',
      'zz_Backend/sprint-clock.js',
      'zz_Backend/study-buddy.js',
      'zz_Backend/step-scene.js',
      'zz_Backend/step-motion.js',
    ]);
  };
})();
