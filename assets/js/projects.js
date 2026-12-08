/* ==========================================================================
   AUREL Studio — fictional demonstration project
   Projects page: category filter + accessible project viewer (<dialog>)
   ========================================================================== */
(function () {
  'use strict';

  var gallery = document.getElementById('gallery');
  var dialog = document.getElementById('project-dialog');
  if (!gallery || !dialog) return;

  var projects = [].slice.call(gallery.querySelectorAll('.project'));
  var chips = [].slice.call(document.querySelectorAll('.filters .chip'));
  var countEl = document.getElementById('filter-count');
  var emptyNote = document.getElementById('empty-note');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Filter ---------- */
  function visibleProjects() {
    return projects.filter(function (p) { return !p.hidden; });
  }

  function applyFilter(cat) {
    projects.forEach(function (p) {
      var cats = (p.getAttribute('data-category') || '').split(' ');
      p.hidden = !(cat === 'all' || cats.indexOf(cat) !== -1);
    });
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === cat));
    });
    var n = visibleProjects().length;
    if (countEl) countEl.textContent = 'Showing ' + n + ' of ' + projects.length + ' concept projects';
    if (emptyNote) emptyNote.hidden = n !== 0;
    // keep the staggered layout tidy: offset every second *visible* project
    visibleProjects().forEach(function (p, i) { p.classList.toggle('is-offset', i % 2 === 1); });
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { applyFilter(chip.getAttribute('data-filter')); });
  });

  /* ---------- Dialog ---------- */
  var els = {
    img: dialog.querySelector('.pdialog__img'),
    num: dialog.querySelector('.pdialog__num'),
    title: dialog.querySelector('.pdialog__title'),
    tags: dialog.querySelector('.pdialog__tags'),
    desc: dialog.querySelector('.pdialog__desc'),
    meta: dialog.querySelector('.pdialog__meta'),
    count: dialog.querySelector('.pdialog__count'),
    prev: dialog.querySelector('.pdialog__prev'),
    next: dialog.querySelector('.pdialog__next'),
    close: dialog.querySelector('.pdialog__close')
  };
  var current = null;
  var opener = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fill(project) {
    current = project;
    var list = visibleProjects();
    var idx = list.indexOf(project);
    var small = project.querySelector('.media img');
    els.img.src = project.getAttribute('data-large') || small.currentSrc || small.src;
    els.img.alt = small.alt;
    els.num.textContent = project.querySelector('.project__num').textContent;
    els.title.textContent = project.querySelector('.project__title').textContent;
    els.tags.innerHTML = project.querySelector('.tags').innerHTML;
    els.desc.innerHTML = project.querySelector('.project__long').innerHTML;
    var meta = [
      ['Typology', project.getAttribute('data-typology')],
      ['Setting', project.getAttribute('data-setting')],
      ['Materials', project.getAttribute('data-materials')],
      ['Status', 'Fictional concept — not a built project']
    ];
    els.meta.innerHTML = meta.map(function (m) {
      return '<div><dt>' + esc(m[0]) + '</dt><dd>' + esc(m[1] || '') + '</dd></div>';
    }).join('');
    els.count.textContent = (idx + 1) + ' / ' + list.length;
    var single = list.length < 2;
    els.prev.disabled = single;
    els.next.disabled = single;
    els.prev.setAttribute('aria-disabled', String(single));
    els.next.setAttribute('aria-disabled', String(single));
    dialog.setAttribute('aria-labelledby', 'pdialog-title');
    if (history.replaceState) history.replaceState(null, '', '#' + project.id);
  }

  function open(project, trigger) {
    opener = trigger || document.activeElement;
    fill(project);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    document.documentElement.style.overflow = 'hidden';
    els.close.focus({ preventScroll: true });
  }

  function step(dir) {
    var list = visibleProjects();
    if (list.length < 2) return;
    var idx = list.indexOf(current);
    fill(list[(idx + dir + list.length) % list.length]);
  }

  function onClosed() {
    document.documentElement.style.overflow = '';
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }

  gallery.addEventListener('click', function (e) {
    var btn = e.target.closest('.project__open');
    if (btn) open(btn.closest('.project'), btn);
  });
  els.close.addEventListener('click', function () { dialog.close(); });
  els.prev.addEventListener('click', function () { step(-1); });
  els.next.addEventListener('click', function () { step(1); });
  dialog.addEventListener('close', onClosed);
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) dialog.close(); // backdrop click
  });
  dialog.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { step(1); }
    if (e.key === 'ArrowLeft') { step(-1); }
  });

  /* ---------- Deep links from the home page: projects.html#casa-alba ---------- */
  function fromHash() {
    var id = location.hash.slice(1);
    if (!id) return;
    var p = document.getElementById(id);
    if (p && p.classList.contains('project')) {
      applyFilter('all');
      p.scrollIntoView({ behavior: 'auto', block: 'center' });
      window.setTimeout(function () { open(p, p.querySelector('.project__open')); }, reduceMotion.matches ? 0 : 350);
    }
  }

  applyFilter('all');
  fromHash();
  window.addEventListener('hashchange', function () { if (!dialog.open) fromHash(); });
})();
