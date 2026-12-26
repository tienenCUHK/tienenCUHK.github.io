/* Yinghan Zhang — site interactions
   theme toggle · mobile nav · scrollspy
   ================================================================ */
(function () {
  'use strict';

  var doc = document.documentElement;

  /* ---------- Theme toggle ---------- */
  var themeBtn = document.getElementById('theme-toggle');

  function isZh() {
    return doc.getAttribute('lang') === 'zh-CN' || doc.getAttribute('data-lang') === 'zh';
  }

  function syncThemeButton() {
    if (!themeBtn) return;
    var isDark = doc.getAttribute('data-theme') === 'dark';
    var label;
    var title;
    if (isZh()) {
      label = isDark ? '切换到浅色主题' : '切换到深色主题';
      title = '切换浅色 / 深色主题';
    } else {
      label = isDark ? 'Switch to light theme' : 'Switch to dark theme';
      title = 'Toggle light / dark theme';
    }
    themeBtn.setAttribute('aria-label', label);
    themeBtn.setAttribute('title', title);
  }

  if (themeBtn) {
    syncThemeButton();
    themeBtn.addEventListener('click', function () {
      var next = doc.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      doc.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {}
      syncThemeButton();
    });
  }

  document.addEventListener('langchange', syncThemeButton);

  /* ---------- Mobile navigation ---------- */
  var header = document.getElementById('site-header');
  var navToggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');

  function closeNav() {
    if (!header || !navToggle) return;
    header.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (header && navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });

    document.addEventListener('click', function (e) {
      if (!header.contains(e.target)) closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------- Scrollspy ---------- */
  if (nav) {
    var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
    var sections = links
      .map(function (link) {
        var id = link.getAttribute('href').slice(1);
        var el = document.getElementById(id);
        return el ? { id: id, link: link, el: el } : null;
      })
      .filter(Boolean);

    function setActive(id) {
      links.forEach(function (link) {
        var active = link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', active);
        if (active) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    if ('IntersectionObserver' in window && sections.length) {
      var visible = {};

      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            visible[entry.target.id] = entry.isIntersecting;
          });

          // Pick the first visible section in document order.
          var current = sections.find(function (s) { return visible[s.id]; });
          if (current) setActive(current.id);
        },
        { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
      );

      sections.forEach(function (s) { observer.observe(s.el); });

      // Clear highlight when back at the very top (hero).
      var hero = document.querySelector('.hero');
      if (hero && 'IntersectionObserver' in window) {
        var heroObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting && entry.intersectionRatio > 0.4) {
                links.forEach(function (link) {
                  link.classList.remove('is-active');
                  link.removeAttribute('aria-current');
                });
              }
            });
          },
          { threshold: [0, 0.4, 0.7] }
        );
        heroObserver.observe(hero);
      }
    }
  }
})();
