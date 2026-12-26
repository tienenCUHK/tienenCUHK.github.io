/* Yinghan Zhang — bilingual interface (English / 中文)
   Translations live next to each element as data-zh / data-zh-* attributes.
   English fallback is preserved in memory and restored on switch back.
   ================================================================ */
(function () {
  'use strict';

  var doc = document.documentElement;
  var STORAGE_KEY = 'lang';
  var lang = 'en';

  try {
    lang = localStorage.getItem(STORAGE_KEY) === 'zh' ? 'zh' : 'en';
  } catch (e) {}

  function swapAttr(zhAttr, attr, storeKey) {
    var nodes = document.querySelectorAll('[' + zhAttr + ']');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.dataset[storeKey] === undefined) {
        el.dataset[storeKey] = el.getAttribute(attr) || '';
      }
      el.setAttribute(attr, lang === 'zh' ? el.getAttribute(zhAttr) : el.dataset[storeKey]);
    }
  }

  function apply(next) {
    lang = next === 'zh' ? 'zh' : 'en';
    doc.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');
    doc.setAttribute('data-lang', lang);

    // Element content (innerHTML) — includes <title>.
    var nodes = document.querySelectorAll('[data-zh]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.tagName === 'TITLE') {
        if (el.dataset.enText === undefined) el.dataset.enText = el.textContent;
        el.textContent = lang === 'zh' ? el.getAttribute('data-zh') : el.dataset.enText;
        continue;
      }
      if (el.dataset.enHtml === undefined) el.dataset.enHtml = el.innerHTML;
      el.innerHTML = lang === 'zh' ? el.getAttribute('data-zh') : el.dataset.enHtml;
    }

    // Attribute translations.
    swapAttr('data-zh-aria-label', 'aria-label', 'enAriaLabel');
    swapAttr('data-zh-title', 'title', 'enTitle');
    swapAttr('data-zh-alt', 'alt', 'enAlt');
    swapAttr('data-zh-content', 'content', 'enContent');

    // Language toggle state.
    var toggles = document.querySelectorAll('.lang-toggle');
    for (var t = 0; t < toggles.length; t++) {
      var btn = toggles[t];
      btn.setAttribute('aria-label', lang === 'zh' ? '切换语言为英文' : 'Switch language to Chinese');
      btn.setAttribute('title', lang === 'zh' ? 'Switch to English' : '切换到中文');
      var opts = btn.querySelectorAll('[data-lang-opt]');
      for (var o = 0; o < opts.length; o++) {
        var opt = opts[o];
        var active = opt.getAttribute('data-lang-opt') === lang;
        opt.classList.toggle('is-active', active);
        opt.setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }

    try {
      document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
    } catch (e) {}
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.lang-toggle') : null;
    if (!btn) return;
    var next = lang === 'zh' ? 'en' : 'zh';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (err) {}
    apply(next);
  });

  apply(lang);
})();
