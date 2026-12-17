/* Academia Olympic — interações da página */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var header = document.querySelector('.site-header');
  var navToggle = document.getElementById('nav-toggle');
  var mobileNav = document.getElementById('mobile-nav');

  /* ---------- Cabeçalho e navegação ativa ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var sectionIds = ['inicio', 'sobre', 'modalidades', 'estrutura', 'planos', 'contato'];
  var sections = sectionIds.map(function (id) { return document.getElementById(id); }).filter(Boolean);

  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 20);

    var probe = window.scrollY + (header ? header.offsetHeight : 0) + Math.min(window.innerHeight * 0.32, 260);
    var current = 'inicio';
    sections.forEach(function (section) {
      if (section.offsetTop <= probe) current = section.id;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
      current = 'contato';
    }
    navLinks.forEach(function (link) {
      var match = link.getAttribute('href') === '#' + current;
      link.classList.toggle('is-active', match);
      if (match) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  var scrollTicking = false;
  window.addEventListener('scroll', function () {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      onScroll();
      scrollTicking = false;
    });
  }, { passive: true });
  onScroll();

  /* ---------- Menu móvel ---------- */
  function setMenu(open) {
    if (!navToggle || !mobileNav) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    mobileNav.classList.toggle('is-open', open);
    mobileNav.setAttribute('aria-hidden', String(!open));
    if ('inert' in mobileNav) mobileNav.inert = !open;
    document.body.classList.toggle('menu-open', open);
    if (open && header) header.classList.add('is-scrolled');
    if (!open) onScroll();
    if (open) {
      var firstLink = mobileNav.querySelector('a');
      if (firstLink) window.setTimeout(function () { firstLink.focus(); }, 180);
    }
  }

  if (mobileNav && 'inert' in mobileNav) mobileNav.inert = true;

  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', function () {
      setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
    });
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980) setMenu(false);
    });
  }

  /* ---------- Revelação ao rolar ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Horário de funcionamento (America/Sao_Paulo) ---------- */
  var schedule = {
    0: null,           // domingo — fechado
    1: [360, 1320],    // segunda — 06h às 22h
    2: [360, 1320],    // terça
    3: [360, 1320],    // quarta
    4: [360, 1320],    // quinta
    5: [360, 1260],    // sexta — 06h às 21h
    6: [540, 720]      // sábado — 09h às 12h
  };
  var weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  var dayNames = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var heroPill = document.getElementById('hero-status');
  var heroText = document.getElementById('hero-status-text');
  var heroDetail = document.getElementById('hero-status-detail');
  var contactPill = document.getElementById('contact-status');
  var contactText = document.getElementById('contact-status-text');
  var contactDetail = document.getElementById('contact-status-detail');
  var hoursList = document.getElementById('hours-list');

  function fmtTime(minutes) {
    var h = Math.floor(minutes / 60);
    var m = minutes % 60;
    return m === 0 ? h + 'h' : h + 'h' + (m < 10 ? '0' : '') + m;
  }

  function getLocalNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Sao_Paulo', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date());
      var data = {};
      parts.forEach(function (part) { data[part.type] = part.value; });
      var day = weekdayMap[data.weekday];
      var hour = parseInt(data.hour, 10) % 24;
      var minute = parseInt(data.minute, 10);
      if (typeof day === 'number' && !isNaN(hour) && !isNaN(minute)) {
        return { day: day, minutes: hour * 60 + minute };
      }
    } catch (err) { /* usa o horário local como alternativa */ }
    var now = new Date();
    return { day: now.getDay(), minutes: now.getHours() * 60 + now.getMinutes() };
  }

  function nextOpening(day, minutes) {
    for (var offset = 0; offset <= 7; offset++) {
      var d = (day + offset) % 7;
      var range = schedule[d];
      if (!range) continue;
      if (offset === 0 && minutes >= range[0]) continue;
      var prefix = offset === 0 ? 'hoje' : offset === 1 ? 'amanhã' : dayNames[d];
      return prefix === 'hoje' || prefix === 'amanhã' ? prefix + ' às ' + fmtTime(range[0]) : prefix + ', às ' + fmtTime(range[0]);
    }
    return '';
  }

  function setText(el, text) {
    if (el && el.textContent !== text) el.textContent = text;
  }

  function updateOpenStatus() {
    var now = getLocalNow();
    var range = schedule[now.day];
    var isOpen = !!range && now.minutes >= range[0] && now.minutes < range[1];
    var heroLabel, contactLabel;

    if (isOpen) {
      var closeLabel = fmtTime(range[1]);
      heroLabel = 'Aberto agora';
      contactLabel = 'Aberto agora';
      setText(heroDetail, 'Fecha às ' + closeLabel + ' · ' + dayNames[now.day]);
      setText(contactDetail, 'Fecha às ' + closeLabel + ' · horário de Brasília (GMT-3)');
    } else {
      var opens = nextOpening(now.day, now.minutes);
      heroLabel = 'Fechado agora';
      contactLabel = 'Fechado agora';
      setText(heroDetail, 'Abre ' + opens);
      setText(contactDetail, 'Abre ' + opens + ' · horário de Brasília (GMT-3)');
    }

    [heroPill, contactPill].forEach(function (pill) {
      if (!pill) return;
      pill.classList.toggle('is-open', isOpen);
      pill.classList.toggle('is-closed', !isOpen);
    });
    setText(heroText, heroLabel);
    setText(contactText, contactLabel);

    if (hoursList) {
      Array.prototype.forEach.call(hoursList.children, function (row) {
        var days = (row.getAttribute('data-days') || '').split(',');
        row.classList.toggle('is-today', days.indexOf(String(now.day)) !== -1);
      });
    }
  }

  updateOpenStatus();
  window.setInterval(updateOpenStatus, 30000);

  /* ---------- Ano no rodapé ---------- */
  var yearEl = document.getElementById('ano-atual');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Galeria / lightbox ---------- */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery__item'));
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxCounter = document.getElementById('lightbox-counter');
  var lightboxClose = lightbox ? lightbox.querySelector('.lightbox__close') : null;
  var lightboxPrev = lightbox ? lightbox.querySelector('[data-lightbox-prev]') : null;
  var lightboxNext = lightbox ? lightbox.querySelector('[data-lightbox-next]') : null;
  var currentPhoto = 0;
  var lastFocused = null;
  var lightboxOpen = false;
  var closeTimer = null;

  function preloadPhoto(index) {
    if (!galleryItems.length) return;
    var item = galleryItems[(index + galleryItems.length) % galleryItems.length];
    var preload = new Image();
    preload.src = item.getAttribute('data-full');
  }

  function showPhoto(index) {
    if (!galleryItems.length) return;
    currentPhoto = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentPhoto];
    lightboxImg.src = item.getAttribute('data-full');
    lightboxImg.alt = item.getAttribute('data-alt') || item.getAttribute('aria-label') || '';
    lightboxCaption.textContent = item.getAttribute('data-caption') || '';
    lightboxCounter.textContent = (currentPhoto + 1) + ' / ' + galleryItems.length;
    preloadPhoto(currentPhoto + 1);
    preloadPhoto(currentPhoto - 1);
  }

  function openLightbox(index) {
    if (!lightbox) return;
    window.clearTimeout(closeTimer);
    lastFocused = document.activeElement;
    showPhoto(index);
    lightbox.hidden = false;
    lightboxOpen = true;
    document.body.classList.add('lightbox-open');
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { lightbox.classList.add('is-open'); });
    });
    if (lightboxClose) window.setTimeout(function () { lightboxClose.focus(); }, 60);
  }

  function closeLightbox() {
    if (!lightbox || !lightboxOpen) return;
    lightboxOpen = false;
    lightbox.classList.remove('is-open');
    document.body.classList.remove('lightbox-open');
    closeTimer = window.setTimeout(function () {
      lightbox.hidden = true;
      lightboxImg.removeAttribute('src');
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
      lastFocused = null;
    }, reduceMotion ? 0 : 240);
  }

  function trapLightboxFocus(event) {
    if (!lightboxOpen || event.key !== 'Tab') return;
    var focusable = [lightboxClose, lightboxPrev, lightboxNext].filter(Boolean);
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (lightbox) {
    galleryItems.forEach(function (item, index) {
      item.addEventListener('click', function () { openLightbox(index); });
    });
    lightbox.querySelectorAll('[data-lightbox-close]').forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });
    if (lightboxPrev) lightboxPrev.addEventListener('click', function () { showPhoto(currentPhoto - 1); });
    if (lightboxNext) lightboxNext.addEventListener('click', function () { showPhoto(currentPhoto + 1); });
  }

  /* ---------- Teclado ---------- */
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (lightboxOpen) closeLightbox();
      else if (mobileNav && mobileNav.classList.contains('is-open')) {
        setMenu(false);
        if (navToggle) navToggle.focus();
      }
    }
    if (lightboxOpen) {
      if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(currentPhoto - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(currentPhoto + 1); }
      trapLightboxFocus(event);
    }
  });
})();
