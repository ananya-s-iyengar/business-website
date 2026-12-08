/* ==========================================================================
   AUREL Studio — fictional demonstration project
   Global behaviour: header, mobile navigation, GSAP animation, reveals
   ========================================================================== */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header: theme, scrolled state, hide on scroll down ---------- */
  var darkTheme = header && header.getAttribute('data-theme') === 'dark';
  var lastY = window.scrollY;
  var ticking = false;

  function updateHeader() {
    ticking = false;
    if (!header) return;
    var y = window.scrollY;
    var scrolled = y > 40;
    header.classList.toggle('is-scrolled', scrolled);
    header.classList.toggle('on-dark', darkTheme && !scrolled);
    var goingDown = y > lastY + 4;
    var goingUp = y < lastY - 4;
    var menuOpen = doc.classList.contains('menu-open');
    if (!menuOpen && goingDown && y > 520 && !header.contains(document.activeElement)) {
      header.classList.add('is-hidden');
    } else if (goingUp || y < 520) {
      header.classList.remove('is-hidden');
    }
    if (goingDown || goingUp) lastY = y;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(updateHeader); }
  }, { passive: true });
  updateHeader();

  /* ---------- Mobile navigation ---------- */
  var mqDesktop = window.matchMedia('(min-width: 960px)');

  function setMenu(open) {
    if (!toggle || !nav) return;
    doc.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      var first = nav.querySelector('a');
      if (first) window.setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
    }
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (!doc.classList.contains('menu-open')) return;
      if (e.key === 'Escape') { setMenu(false); toggle.focus(); return; }
      if (e.key === 'Tab') {
        // keep focus inside brand / toggle / nav links while the overlay is open
        var items = [].slice.call(document.querySelectorAll('.brand, .nav-toggle, .nav a'));
        var idx = items.indexOf(document.activeElement);
        if (e.shiftKey && idx <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
        else if (!e.shiftKey && idx === items.length - 1) { e.preventDefault(); items[0].focus(); }
      }
    });
    var onBreakpoint = function (e) { if (e.matches) setMenu(false); };
    if (mqDesktop.addEventListener) mqDesktop.addEventListener('change', onBreakpoint);
    else mqDesktop.addListener(onBreakpoint);
  }

  /* ---------- In-page anchors: smooth scroll + focus management ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    if (history.pushState) history.pushState(null, '', '#' + id);
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* ---------- Marquee: duplicate content for a seamless loop ---------- */
  document.querySelectorAll('.marquee__track').forEach(function (track) {
    var group = track.querySelector('.marquee__group');
    if (!group) return;
    var clone = group.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  });

  /* ---------- Animation ---------- */
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  function showAll() {
    document.querySelectorAll('[data-reveal], [data-hero]').forEach(function (el) { el.classList.add('is-visible'); });
  }

  function observerFallback() {
    if (!('IntersectionObserver' in window)) { showAll(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });
    document.querySelectorAll('[data-hero]').forEach(function (el) { el.classList.add('is-visible'); });
  }

  if (reduceMotion.matches) {
    showAll();
  } else if (!hasGsap) {
    observerFallback();
  } else {
    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    gsap.defaults({ ease: 'power3.out' });

    /* Hero intro */
    var heroTitle = document.querySelector('.hero__title');
    if (heroTitle) {
      var inners = heroTitle.querySelectorAll('.line__inner');
      var heroImg = document.querySelector('.hero__media img');
      var others = [].slice.call(document.querySelectorAll('.hero [data-hero]')).filter(function (el) { return el !== heroTitle; });
      gsap.set(inners, { yPercent: 115 });
      heroTitle.classList.add('is-visible');
      var tl = gsap.timeline({ delay: 0.15 });
      if (heroImg) tl.fromTo(heroImg, { scale: 1.18 }, { scale: 1, duration: 2.6, ease: 'power2.out' }, 0);
      tl.to(inners, { yPercent: 0, duration: 1.3, stagger: 0.14, ease: 'power4.out' }, 0.2);
      tl.fromTo(others, { opacity: 0, y: 26 }, {
        opacity: 1, y: 0, duration: 1, stagger: 0.12,
        onStart: function () { others.forEach(function (el) { el.classList.add('is-visible'); }); }
      }, 0.65);
      if (heroImg) {
        gsap.to(heroImg, {
          yPercent: 9, ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
        });
      }
    }

    /* Scroll reveals */
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      var kind = el.getAttribute('data-reveal');
      var delay = parseFloat(el.getAttribute('data-delay') || '0');
      window.ScrollTrigger.create({
        trigger: el, start: 'top 90%', once: true,
        onEnter: function () {
          el.classList.add('is-visible');
          if (kind === 'image') {
            gsap.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, {
              clipPath: 'inset(0 0 0% 0)', duration: 1.5, delay: delay, ease: 'power3.inOut',
              onComplete: function () { gsap.set(el, { clearProps: 'clipPath' }); }
            });
          } else {
            gsap.fromTo(el, { opacity: 0, y: kind === 'fade' ? 0 : 36 }, {
              opacity: 1, y: 0, duration: 1.1, delay: delay,
              onComplete: function () { gsap.set(el, { clearProps: 'transform' }); }
            });
          }
        }
      });
    });

    /* Gentle parallax on marked images */
    document.querySelectorAll('[data-parallax]').forEach(function (img) {
      gsap.fromTo(img, { yPercent: -5 }, {
        yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    window.addEventListener('load', function () { window.ScrollTrigger.refresh(); });
  }

  /* If the user toggles reduced motion mid-session, make sure nothing stays hidden */
  var onMotionChange = function (e) { if (e.matches) showAll(); };
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', onMotionChange);
  else reduceMotion.addListener(onMotionChange);
})();
