/* =====================================================================
   МИРНЫЙ САД 27 — Анкета сопричастности
   Бережный пошаговый выбор пути. Данные НЕ покидают браузер:
   сохраняются только на этом устройстве (localStorage), по желанию
   их можно стереть одной кнопкой. Сеть не используется вообще.
   ===================================================================== */
(function () {
  'use strict';

  var STORE_KEY = 'ms27.anketa';

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { return null; }
  }
  function save(data) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function initWizard() {
    var wizard = document.querySelector('[data-wizard]');
    if (!wizard) return;

    var steps = Array.prototype.slice.call(wizard.querySelectorAll('.wizard__step'));
    var progress = wizard.querySelectorAll('.wizard__progress span');
    var state = load() || {};
    var current = 0;
    // последний шаг — сводка; туда ведёт только кнопка завершения
    var skipLast = true;

    function showStep(n) {
      current = Math.max(0, Math.min(steps.length - 1, n));
      steps.forEach(function (s, i) {
        s.classList.toggle('active', i === current);
        s.setAttribute('aria-hidden', String(i !== current));
      });
      progress.forEach(function (p, i) {
        p.classList.toggle('done', i <= current);
      });
      var first = steps[current].querySelector('input, textarea, select, button:not([data-step-back])');
      if (first && current > 0) first.focus({ preventScroll: true });
    }

    wizard.querySelectorAll('[data-step-next]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (typeof skipLast !== 'undefined' && skipLast && current === steps.length - 2) return;
        showStep(current + 1);
      });
    });
    wizard.querySelectorAll('[data-step-back]').forEach(function (btn) {
      btn.addEventListener('click', function () { showStep(current - 1); });
    });

    // Обращение Брат/Сестра по выбору — мягко и уважительно
    var asSelect = wizard.querySelector('[name="appeal"]');
    var ageInput = wizard.querySelector('[name="age"]');
    var appealOut = wizard.querySelectorAll('[data-appeal]');
    function updateAppeal() {
      var a = asSelect ? asSelect.value : '';
      var age = ageInput && ageInput.value ? ' ' + ageInput.value : '';
      var word = a === 'sister' ? 'Сестра' : a === 'brother' ? 'Брат' : 'Дорогая Душа';
      appealOut.forEach(function (el) { el.textContent = word + (a ? age : ''); });
      state.appeal = a; state.age = ageInput ? ageInput.value : '';
      save(state);
    }
    if (asSelect) asSelect.addEventListener('change', updateAppeal);
    if (ageInput) ageInput.addEventListener('input', updateAppeal);

    // Текстовые поля -> сохранение
    wizard.querySelectorAll('[name]').forEach(function (field) {
      if (field.type === 'radio' || field.type === 'checkbox') return;
      field.addEventListener('input', function () {
        state[field.name] = field.value;
        save(state);
      });
    });

    // Выбор пути А / Б
    wizard.querySelectorAll('.pathcard').forEach(function (card) {
      card.addEventListener('click', function () {
        wizard.querySelectorAll('.pathcard').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        card.setAttribute('aria-pressed', 'true');
        state.path = card.getAttribute('data-path');
        save(state);
        var blockA = wizard.querySelector('[data-path-block="a"]');
        var blockB = wizard.querySelector('[data-path-block="b"]');
        if (blockA) blockA.hidden = state.path !== 'a';
        if (blockB) blockB.hidden = state.path !== 'b';
      });
    });

    // Выбор служения / устремления
    wizard.querySelectorAll('.gift').forEach(function (gift) {
      gift.addEventListener('click', function () {
        var group = gift.closest('[data-gift-group]');
        group.querySelectorAll('.gift').forEach(function (g) { g.setAttribute('aria-pressed', 'false'); });
        gift.setAttribute('aria-pressed', 'true');
        state[group.getAttribute('data-gift-group')] = gift.getAttribute('data-gift');
        save(state);
      });
    });

    // Итоговая сводка
    var summaryBtn = wizard.querySelector('[data-wizard-finish]');
    if (summaryBtn) {
      summaryBtn.addEventListener('click', function () {
        wizard.querySelectorAll('[name]').forEach(function (field) {
          if (field.type !== 'radio' && field.type !== 'checkbox') state[field.name] = field.value;
        });
        if (!state.path) {
          if (window.msToast) window.msToast('Выбери путь — труд или восстановление сил. Это свободно и без оценок.');
          return;
        }
        save(state);
        fillSummary();
        showStep(steps.length - 1);
      });
    }

    function fillSummary() {
      var map = {
        city: 'Земная обитель', age: 'Возраст', about: 'Слово о себе',
        hours: 'Временной ресурс', path: 'Выбранный путь',
        gift_a: 'Служение (Путь А)', gift_custom_a: 'Иной дар своими словами',
        gift_b: 'Устремление (Путь Б)', gift_custom_b: 'Иное устремление своими словами'
      };
      Object.keys(map).forEach(function (key) {
        var dd = wizard.querySelector('[data-sum="' + key + '"]');
        if (!dd) return;
        var v = state[key];
        if (key === 'path') v = v === 'a' ? 'Путь А — праведный труд' : v === 'b' ? 'Путь Б — восстановление сил' : '';
        if (key === 'gift_a' || key === 'gift_b') {
          var g = v ? wizard.querySelector('.gift[data-gift="' + v + '"] .gift__name') : null;
          v = g ? g.textContent.trim() : (v || '');
        }
        dd.textContent = v || '—';
      });
    }

    // Восстановление из памяти устройства
    if (load()) {
      wizard.querySelectorAll('[name]').forEach(function (field) {
        if (state[field.name] != null && field.type !== 'radio' && field.type !== 'checkbox') {
          field.value = state[field.name];
        }
      });
      updateAppeal();
      if (state.path) {
        var card = wizard.querySelector('.pathcard[data-path="' + state.path + '"]');
        if (card) card.click();
      }
      ['gift_a', 'gift_b'].forEach(function (gk) {
        if (state[gk]) {
          var g = wizard.querySelector('.gift[data-gift="' + state[gk] + '"]');
          if (g) g.setAttribute('aria-pressed', 'true');
        }
      });
    }

    // Полное стирание — право человека забвения на своём устройстве
    var wipeBtn = wizard.querySelector('[data-wizard-wipe]');
    if (wipeBtn) {
      wipeBtn.addEventListener('click', function () {
        try { localStorage.removeItem(STORE_KEY); } catch (e) {}
        wizard.reset();
        wizard.querySelectorAll('[data-path-block]').forEach(function (b) { b.hidden = true; });
        appealOut.forEach(function (el) { el.textContent = 'Дорогая Душа'; });
        wizard.querySelectorAll('[data-sum]').forEach(function (el) { el.textContent = '—'; });
        wizard.querySelectorAll('[aria-pressed="true"]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        state = {};
        showStep(0);
        if (window.msToast) window.msToast('Анкета стёрта с этого устройства');
      });
    }

    showStep(0);
  }

  initWizard();
})();
