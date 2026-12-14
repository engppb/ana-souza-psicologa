/* =========================================================
   Ana Souza — main.js
   Navegação, reveal, intro, microinterações
   ========================================================= */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Tema / JS ---------- */
  document.documentElement.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- Intro (somente home) ---------- */
  var intro = $('#intro');
  if (intro) {
    var seen = false;
    try { seen = sessionStorage.getItem('as:intro') === '1'; } catch (e) {}

    function finishIntro() {
      if (!intro || intro.classList.contains('go')) return;
      intro.classList.add('go');
      try { sessionStorage.setItem('as:intro', '1'); } catch (e) {}
      var hero = $('#hero');
      if (hero) hero.classList.add('on');
      setTimeout(function () { intro.style.display = 'none'; }, 1400);
    }

    if (seen || reduceMotion) {
      intro.style.display = 'none';
      var h = $('#hero');
      if (h) h.classList.add('on');
    } else {
      intro.addEventListener('click', finishIntro);
      setTimeout(finishIntro, 2300);
      // libera o hero imediatamente por baixo da cortina
      setTimeout(function () { var hero = $('#hero'); if (hero) hero.classList.add('on'); }, 400);
    }
  } else {
    var heroEl = $('#hero');
    if (heroEl) heroEl.classList.add('on');
  }

  /* ---------- Nav ---------- */
  var nav = $('#nav');
  var burger = $('.burger');

  function onScrollNav() {
    if (nav) nav.classList.toggle('s', window.scrollY > 30);
  }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        burger.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860 && nav.classList.contains('open')) {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ---------- Link ativo pela URL ---------- */
  (function () {
    var here = location.pathname.split('/').pop() || 'index.html';
    $$('.nav-links a').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      if (href === here || (here === 'index.html' && href === './')) {
        a.setAttribute('aria-current', 'page');
      }
    });
  })();

  /* ---------- Reveal ---------- */
  var rv = $$('.rv');
  if (rv.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

      rv.forEach(function (el) { io.observe(el); });

      // rede de segurança: nada fica invisível
      setTimeout(function () {
        rv.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('in');
        });
      }, 2600);
    } else {
      rv.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- Barra de progresso ---------- */
  var sp = $('#sp');
  if (sp) {
    var updateSp = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      sp.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    };
    updateSp();
    window.addEventListener('scroll', updateSp, { passive: true });
    window.addEventListener('resize', updateSp);
  }

  /* ---------- Glow ---------- */
  var glow = $('#glow');
  if (glow && finePointer && !reduceMotion) {
    document.addEventListener('pointermove', function (e) {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    }, { passive: true });
  }

  /* ---------- Card spotlight ---------- */
  if (finePointer && !reduceMotion) {
    $$('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Poster tilt ---------- */
  var poster = $('#pst');
  if (poster && finePointer && !reduceMotion) {
    poster.addEventListener('pointermove', function (e) {
      var r = poster.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      poster.style.transform = 'perspective(900px) rotateY(' + (x * 7) + 'deg) rotateX(' + (-y * 7) + 'deg)';
    });
    poster.addEventListener('pointerleave', function () { poster.style.transform = ''; });
  }

  /* ---------- Modal TCC ---------- */
  $$('[data-modal-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var m = document.getElementById(btn.getAttribute('data-modal-open'));
      if (!m) return;
      if (typeof m.showModal === 'function') m.showModal();
      else m.setAttribute('open', '');
      document.body.classList.add('modal-open');
    });
  });
  $$('dialog.modal').forEach(function (m) {
    m.addEventListener('close', function () { document.body.classList.remove('modal-open'); });
    m.addEventListener('click', function (e) {
      var r = m.getBoundingClientRect();
      var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) m.close();
    });
  });
  $$('[data-modal-close]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var m = btn.closest('dialog');
      if (m) m.close();
    });
  });

  /* ---------- Ano ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Parallax suave da foto do hero ---------- */
  var heroImg = $('.ph img');
  if (heroImg && finePointer && !reduceMotion) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y < 1000) heroImg.style.marginTop = (y * -0.045) + 'px';
        ticking = false;
      });
    }, { passive: true });
  }
})();
