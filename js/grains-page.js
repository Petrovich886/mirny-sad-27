/* =====================================================================
   МИРНЫЙ САД 27 — два контура чтения Зёрен Истины
   Контур №1 — первозданный монолит потока (исторический архив).
   Контур №2 — монтажная синхронная разметка: те же зёрна, бережно
   разделённые на короткие строки для уставшего взгляда и субтитров.
   Переключение — мгновенное, внутри страницы, без перезагрузки.
   ===================================================================== */
(function () {
  'use strict';

  var grains = Array.prototype.slice.call(document.querySelectorAll('.grain-full'));
  if (!grains.length) return;

  /* Разметка на короткие строки: разбиваем длинные абзацы по предложениям.
     Текст не меняется ни на букву — меняется только перенос строк. */
  function splitSentences(text) {
    var parts = text.match(/[^.!?…»]+[.!?…»]+["»]?|\S[^.!?…»]*$/g);
    return parts ? parts.map(function (s) { return s.trim(); }).filter(Boolean) : [text];
  }

  grains.forEach(function (grain) {
    var body = grain.querySelector('.grain-full__body');
    if (!body) return;
    var original = Array.prototype.slice.call(body.querySelectorAll('p'));
    original.forEach(function (p) {
      if (p.textContent.length < 260) return; // короткие абзацы не режем
      var sentences = splitSentences(p.textContent);
      if (sentences.length < 2 || sentences.join(' ').replace(/\s+/g, '') !== p.textContent.replace(/\s+/g, '')) return;
      p.setAttribute('data-monolith', '');
      var frag = document.createDocumentFragment();
      // группируем по 1–2 предложения для спокойного ритма
      for (var i = 0; i < sentences.length; i += 2) {
        var np = document.createElement('p');
        np.setAttribute('data-punchy', '');
        np.hidden = true;
        np.textContent = sentences.slice(i, i + 2).join(' ');
        frag.appendChild(np);
      }
      body.insertBefore(frag, p.nextSibling);
    });
  });

  function setMode(punchy) {
    grains.forEach(function (grain) {
      grain.classList.toggle('punchy', punchy);
      grain.querySelectorAll('[data-monolith]').forEach(function (p) { p.hidden = punchy; });
      grain.querySelectorAll('[data-punchy]').forEach(function (p) { p.hidden = !punchy; });
    });
    document.querySelectorAll('[data-mode]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String((btn.getAttribute('data-mode') === 'punchy') === punchy));
    });
    var note = document.querySelector('[data-mode-note]');
    if (note) {
      note.textContent = punchy
        ? 'Контур №2: те же зёрна короткими строками — для уставшего взгляда, субтитров и монтажа.'
        : 'Контур №1: первозданный монолит потока — зёрна в том виде, в каком они излились.';
    }
    try { localStorage.setItem('ms27.grainmode', punchy ? 'punchy' : 'monolith'); } catch (e) {}
  }

  document.querySelectorAll('[data-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setMode(btn.getAttribute('data-mode') === 'punchy');
    });
  });

  var savedMode = null;
  try { savedMode = localStorage.getItem('ms27.grainmode'); } catch (e) {}
  setMode(savedMode === 'punchy');

  /* Переход к зерну по номеру */
  var jump = document.querySelector('[data-grain-jump]');
  if (jump) {
    jump.addEventListener('change', function () {
      var target = document.getElementById('grain-' + jump.value);
      if (target) {
        target.scrollIntoView({ behavior: document.documentElement.classList.contains('reduce-motion') || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  }
})();
