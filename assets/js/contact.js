/* ==========================================================================
   AUREL Studio — fictional demonstration project
   Contact form: client-side validation. DEMO ONLY — nothing is transmitted.
   ========================================================================== */
(function () {
  'use strict';

  var form = document.getElementById('enquiry-form');
  if (!form) return;

  var success = document.getElementById('form-success');
  var status = document.getElementById('form-status');
  var resetBtn = document.getElementById('form-reset');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    name: function (v) {
      if (!v.trim()) return 'Please enter your name.';
      if (v.trim().length < 2) return 'Your name should be at least 2 characters.';
      return '';
    },
    email: function (v) {
      if (!v.trim()) return 'Please enter your email address.';
      if (!EMAIL.test(v.trim())) return 'Please enter a valid email address, e.g. name@example.com.';
      return '';
    },
    phone: function (v) {
      if (!v.trim()) return '';
      if (!/^[+()\d\s.-]{7,20}$/.test(v.trim())) return 'Use digits, spaces, + or - only (7–20 characters).';
      return '';
    },
    enquiry: function (v) { return v ? '' : 'Please choose an enquiry type.'; },
    message: function (v) {
      var t = v.trim();
      if (!t) return 'Please tell us a little about your project.';
      if (t.length < 20) return 'Please write at least 20 characters (' + t.length + ' so far).';
      if (t.length > 1500) return 'Please keep your message under 1,500 characters.';
      return '';
    },
    consent: function (_v, el) { return el.checked ? '' : 'Please confirm you understand this is a demonstration form.'; }
  };

  function fieldWrap(input) { return input.closest('.field') || input.closest('.check-field'); }

  function setError(input, msg) {
    var wrap = fieldWrap(input);
    var err = document.getElementById(input.id + '-error');
    wrap.classList.toggle('has-error', !!msg);
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      err.querySelector('span').textContent = msg;
    } else {
      input.removeAttribute('aria-invalid');
      err.querySelector('span').textContent = '';
    }
  }

  function validate(input) {
    var rule = rules[input.name];
    if (!rule) return true;
    var msg = rule(input.value, input);
    setError(input, msg);
    return !msg;
  }

  var inputs = [].slice.call(form.querySelectorAll('[name]'));

  inputs.forEach(function (input) {
    input.addEventListener('blur', function () { if (input.value || input.type === 'checkbox' || input.dataset.touched) validate(input); input.dataset.touched = '1'; });
    input.addEventListener('input', function () { if (fieldWrap(input).classList.contains('has-error')) validate(input); });
    input.addEventListener('change', function () { if (input.type === 'checkbox' || input.tagName === 'SELECT') validate(input); });
  });

  var counter = document.getElementById('message-count');
  var msg = form.elements.message;
  if (counter && msg) {
    var upd = function () { counter.textContent = msg.value.length + ' / 1500'; };
    msg.addEventListener('input', upd); upd();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    inputs.forEach(function (input) {
      if (!validate(input) && !firstBad) firstBad = input;
    });
    if (firstBad) {
      status.textContent = 'Please correct the highlighted fields.';
      firstBad.focus();
      return;
    }
    status.textContent = '';
    // DEMO BEHAVIOUR: deliberately no fetch()/XHR here. Data never leaves the browser.
    form.hidden = true;
    success.hidden = false;
    var heading = success.querySelector('h2');
    heading.setAttribute('tabindex', '-1');
    heading.focus();
    success.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  });

  resetBtn.addEventListener('click', function () {
    form.reset();
    inputs.forEach(function (i) { setError(i, ''); delete i.dataset.touched; });
    if (counter) counter.textContent = '0 / 1500';
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
})();
