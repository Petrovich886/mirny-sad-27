/* =====================================================================
   МИРНЫЙ САД 27 — живое пространство главной страницы
   Экран Ожидания (зёрна, сменяющиеся сиянием) и Купол духовного единения.
   Всё работает без сервера: зёрна читаются из разметки страницы,
   практика единения — локальная, данные никуда не отправляются.
   ===================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function motionOff() {
    return reduceMotion || document.documentElement.classList.contains('reduce-motion');
  }

  /* ------------------------------------------------------------------
     Экран Ожидания: зерно открывается, сияет и сменяется
     ------------------------------------------------------------------ */
  function initOracle() {
    var oracle = document.querySelector('[data-oracle]');
    if (!oracle) return;

    // Берём зёрна из скрытой разметки страницы (работает офлайн и без fetch)
    var items = [];
    document.querySelectorAll('[data-oracle-source] .oracle-grain').forEach(function (el) {
      items.push({
        title: el.getAttribute('data-title') || '',
        text: el.textContent.trim()
      });
    });
    if (!items.length) return;

    var titleEl = oracle.querySelector('.oracle__title');
    var textEl = oracle.querySelector('.oracle__text');
    var idx = Math.floor(Math.random() * items.length);
    var autoTimer = null;
    var fadeTimer = null;
    var speakBtn = oracle.querySelector('[data-oracle-speak]');
    function isSpeaking() { return speakBtn && speakBtn.getAttribute('aria-pressed') === 'true'; }

    function render(i, animate) {
      clearTimeout(fadeTimer);
      var g = items[i];
      function apply() {
        fadeTimer = null;
        titleEl.textContent = 'Зерно Истины №' + g.title;
        textEl.textContent = g.text;
        oracle.classList.remove('is-fading');
      }
      if (animate && !motionOff()) {
        oracle.classList.add('is-fading');
        fadeTimer = setTimeout(apply, 700);
      } else {
        apply();
      }
    }

    function next() {
      if (isSpeaking() && window.msSpeak) window.msSpeak('', speakBtn);
      idx = (idx + 1) % items.length;
      render(idx, true);
    }

    // Первая отрисовка — сразу, без затухания
    render(idx, false);

    oracle.querySelectorAll('[data-oracle-next]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        next();
        restartAuto();
      });
    });

    oracle.querySelectorAll('[data-oracle-speak]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (window.msSpeak) {
          render(idx, false);
          var g = items[idx];
          window.msSpeak('Зерно Истины. ' + g.title + '. ' + g.text, btn);
        }
      });
    });

    var autoBtn = oracle.querySelector('[data-oracle-auto]');
    function restartAuto() {
      clearInterval(autoTimer);
      if (autoBtn && autoBtn.getAttribute('aria-pressed') === 'true') startAuto();
    }
    function startAuto() {
      clearInterval(autoTimer);
      // спокойный темп: смена примерно раз в 26 секунд
      if (document.hidden) return;
      autoTimer = setInterval(function () { if (!document.hidden && !isSpeaking()) next(); }, 26000);
    }
    if (autoBtn) {
      autoBtn.addEventListener('click', function () {
        var on = autoBtn.getAttribute('aria-pressed') === 'true';
        autoBtn.setAttribute('aria-pressed', String(!on));
        if (!on) {
          autoBtn.querySelector('span').textContent = 'Остановить тихую смену';
          startAuto();
          if (window.msToast) window.msToast('Зёрна будут мягко сменяться');
        } else {
          autoBtn.querySelector('span').textContent = 'Тихая смена зёрен';
          clearInterval(autoTimer);
        }
      });
    }

    document.addEventListener('ms27:motion', function () {
      if (motionOff() && fadeTimer !== null) render(idx, false);
    });

    // Пауза, если вкладка не видима — бережём внимание и ресурс
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) clearInterval(autoTimer);
      else restartAuto();
    });
  }

  /* ------------------------------------------------------------------
     Купол духовного единения
     ------------------------------------------------------------------ */
  function initCupola() {
    var cupola = document.querySelector('[data-cupola]');
    if (!cupola) return;

    var practice = cupola.querySelector('.cupola__practice');
    var timerEl = cupola.querySelector('.cupola__timer');
    var orbWord = cupola.querySelector('.cupola__orb span');
    var chosenEl = cupola.querySelector('[data-cupola-chosen]');
    var startBtn = cupola.querySelector('[data-cupola-start]');
    var finishBtn = cupola.querySelector('[data-cupola-finish]');
    var gratitude = document.querySelector('.gratitude');
    var tick = null;
    var elapsed = 0;
    var chosen = null;

    function fmt(sec) {
      var m = Math.floor(sec / 60), s = sec % 60;
      return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }

    // Дыхательные подсказки на орбе
    var breathTimer = null;
    function startBreathWords() {
      if (motionOff()) { orbWord.textContent = 'тишина'; return; }
      var inhale = true;
      orbWord.textContent = 'вдох';
      breathTimer = setInterval(function () {
        orbWord.textContent = inhale ? 'выдох' : 'вдох';
        inhale = !inhale;
      }, 3500);
    }
    function stopBreathWords() { clearInterval(breathTimer); }

    cupola.querySelectorAll('.cupola__path').forEach(function (btn) {
      btn.addEventListener('click', function () {
        cupola.querySelectorAll('.cupola__path').forEach(function (b) {
          b.setAttribute('aria-pressed', 'false');
        });
        btn.setAttribute('aria-pressed', 'true');
        chosen = btn.getAttribute('data-path') || btn.textContent.trim();
        if (chosenEl) chosenEl.textContent = chosen;
        practice.classList.add('open');
        practice.scrollIntoView({ behavior: motionOff() ? 'auto' : 'smooth', block: 'center' });
        if (window.msToast) window.msToast('Путь выбран: ' + chosen + '. Начните, когда будете готовы.');
      });
    });

    if (startBtn) {
      startBtn.addEventListener('click', function () {
        clearInterval(tick);
        elapsed = 0;
        timerEl.textContent = fmt(0);
        tick = setInterval(function () {
          elapsed += 1;
          timerEl.textContent = fmt(elapsed);
        }, 1000);
        startBreathWords();
        startBtn.disabled = true;
        finishBtn.disabled = false;
      });
    }

    if (finishBtn) {
      finishBtn.addEventListener('click', function () {
        clearInterval(tick);
        stopBreathWords();
        startBtn.disabled = false;
        finishBtn.disabled = true;
        if (gratitude) {
          gratitude.classList.add('open');
          var closeBtn = gratitude.querySelector('.gratitude__close');
          if (closeBtn) closeBtn.focus();
        }
      });
    }

    if (gratitude) {
      gratitude.querySelectorAll('[data-gratitude-close]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          gratitude.classList.remove('open');
        });
      });
      gratitude.addEventListener('click', function (e) {
        if (e.target === gratitude) gratitude.classList.remove('open');
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && gratitude.classList.contains('open')) {
          gratitude.classList.remove('open');
        }
      });
    }

    // Бережное напоминание — строго по желанию и только пока открыта вкладка
    var remindBtn = cupola.querySelector('[data-cupola-remind]');
    var remindTimer = null;
    if (remindBtn) {
      remindBtn.addEventListener('click', function () {
        var on = remindBtn.getAttribute('aria-pressed') === 'true';
        remindBtn.setAttribute('aria-pressed', String(!on));
        remindBtn.textContent = !on
          ? 'Напоминание включено на этой странице'
          : 'Включить мягкое напоминание';
        clearTimeout(remindTimer);
        if (!on && window.msToast) {
          window.msToast('Через час страница тихо напомнит о единении — пока она открыта');
          remindTimer = setTimeout(function () {
            if (remindBtn.getAttribute('aria-pressed') === 'true' && window.msToast) {
              window.msToast('Тихое напоминание: если хотите — минута единения с Семьёй');
            }
          }, 3600000);
        }
      });
    }
  }

  initOracle();
  initCupola();
})();
