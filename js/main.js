/* =====================================================================
   МИРНЫЙ САД 27 — общие скрипты
   Звёздное полотно, дыхание света, доступность, озвучивание.
   Всё работает офлайн и без внешних библиотек.
   ===================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
     Настройки доступности (память в localStorage)
     ------------------------------------------------------------------ */
  var A11Y_KEY = 'ms27.a11y';
  var prefs = { scale: 1, contrast: false, motion: reduceMotion, legible: false };

  try {
    var saved = JSON.parse(localStorage.getItem(A11Y_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      prefs.scale = saved.scale || 1;
      prefs.contrast = !!saved.contrast;
      prefs.motion = saved.motion != null ? !!saved.motion : reduceMotion;
      prefs.legible = !!saved.legible;
    }
  } catch (e) { /* localStorage может быть недоступен — не мешаем работе */ }

  function savePrefs() {
    try { localStorage.setItem(A11Y_KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  function applyPrefs() {
    // Масштаб интерфейса через CSS zoom — работает и для текста в px, и для вёрстки.
    root.style.setProperty('--ui-zoom', String(prefs.scale));
    root.classList.toggle('hc', prefs.contrast);
    root.classList.toggle('reduce-motion', prefs.motion);
    root.classList.toggle('legible', prefs.legible);

    document.querySelectorAll('[data-a11y]').forEach(function (btn) {
      var k = btn.getAttribute('data-a11y');
      if (k === 'contrast') btn.setAttribute('aria-pressed', String(prefs.contrast));
      if (k === 'motion') btn.setAttribute('aria-pressed', String(prefs.motion));
      if (k === 'legible') btn.setAttribute('aria-pressed', String(prefs.legible));
    });
  }

  function bindA11y() {
    document.querySelectorAll('[data-a11y]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var k = btn.getAttribute('data-a11y');
        if (k === 'font-inc') prefs.scale = Math.min(1.4, Math.round((prefs.scale + 0.1) * 10) / 10);
        else if (k === 'font-dec') prefs.scale = Math.max(0.9, Math.round((prefs.scale - 0.1) * 10) / 10);
        else if (k === 'contrast') prefs.contrast = !prefs.contrast;
        else if (k === 'motion') prefs.motion = !prefs.motion;
        else if (k === 'legible') prefs.legible = !prefs.legible;
        else if (k === 'reset') prefs = { scale: 1, contrast: false, motion: reduceMotion, legible: false };
        applyPrefs();
        savePrefs();
        if (k === 'font-inc' || k === 'font-dec') toast('Размер текста: ' + Math.round(prefs.scale * 100) + '%');
        if (k === 'contrast') toast(prefs.contrast ? 'Высокий контраст включён' : 'Высокий контраст выключен');
        if (k === 'motion') toast(prefs.motion ? 'Анимация уменьшена' : 'Анимация включена');
        if (k === 'legible') toast(prefs.legible ? 'Удобный шрифт включён' : 'Удобный шрифт выключен');
        if (k === 'reset') toast('Настройки сброшены');
      });
    });
  }

  /* ------------------------------------------------------------------
     Тост-уведомление
     ------------------------------------------------------------------ */
  var toastEl = document.createElement('div');
  toastEl.className = 'toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);
  var toastTimer = null;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }
  window.msToast = toast;

  /* ------------------------------------------------------------------
     Мобильное меню
     ------------------------------------------------------------------ */
  function bindMenu() {
    var toggle = document.querySelector('.menu-toggle');
    var links = document.querySelector('.nav-links');
    if (!toggle || !links) return;
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        links.classList.remove('open');
        document.body.classList.remove('menu-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ------------------------------------------------------------------
     Звёздное полотно + параллакс
     ------------------------------------------------------------------ */
  function initStarfield(canvas) {
    var ctx = canvas.getContext('2d');
    var stars = [];
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w, h, raf;
    var pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    function resize() {
      var rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(190, (w * h) / 8200));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.5 + 0.3,
          d: Math.random() * 0.6 + 0.4,
          phase: Math.random() * Math.PI * 2,
          drift: Math.random() * 0.16 + 0.03,
          warm: Math.random() > 0.82
        });
      }
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        // мерцание синхронизировано с дыханием (период 7 с)
        var breath = 0.5 + 0.5 * Math.sin((t / 7000) * Math.PI * 2 + s.phase);
        var alpha = (0.22 + breath * 0.78) * s.d;

        var px = s.x + pointer.x * s.drift * 26;
        var py = s.y + pointer.y * s.drift * 26 + (prefs.motion ? 0 : (t * 0.0009 * s.drift));
        py = ((py % h) + h) % h;

        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        var color = s.warm ? '255,232,190' : '210,228,248';
        ctx.fillStyle = 'rgba(' + color + ',' + alpha.toFixed(3) + ')';
        if (s.r > 1.1) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'rgba(' + color + ',' + (alpha * 0.7).toFixed(3) + ')';
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      raf = requestAnimationFrame(draw);
    }

    function loop() {
      cancelAnimationFrame(raf);
      if (prefs.motion) {
        // статичный кадр для режима «меньше анимации»
        draw(0);
        cancelAnimationFrame(raf);
      } else {
        raf = requestAnimationFrame(draw);
      }
    }

    canvas.addEventListener('pointermove', function (e) {
      var rect = canvas.getBoundingClientRect();
      pointer.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });
    canvas.addEventListener('pointerleave', function () { pointer.tx = 0; pointer.ty = 0; });

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { resize(); if (prefs.motion) loop(); });
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }
    resize();
    loop();

    // перезапуск при смене режима анимации
    document.addEventListener('ms27:motion', loop);
  }

  document.querySelectorAll('canvas.starfield').forEach(initStarfield);

  /* ------------------------------------------------------------------
     Появление блоков при прокрутке
     ------------------------------------------------------------------ */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || prefs.motion) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });

    // Страховка: содержимое никогда не должно оставаться невидимым,
    // даже если IntersectionObserver не сработал (старый браузер, сбой рендера).
    setTimeout(function () {
      els.forEach(function (el) { el.classList.add('is-in'); });
    }, 2500);
  }

  /* ------------------------------------------------------------------
     Озвучивание (Web Speech API)
     ------------------------------------------------------------------ */
  var currentUtter = null;
  var currentSpeakBtn = null;
  function speak(text, btn) {
    if (!('speechSynthesis' in window)) {
      toast('Озвучивание не поддерживается этим браузером');
      return;
    }
    if (currentUtter && btn && btn === currentSpeakBtn) {
      window.speechSynthesis.cancel();
      currentUtter = null;
      currentSpeakBtn = null;
      btn.classList.remove('is-speaking');
      btn.setAttribute('aria-pressed', 'false');
      return;
    }
    if (currentSpeakBtn) { currentSpeakBtn.classList.remove('is-speaking'); currentSpeakBtn.setAttribute('aria-pressed', 'false'); }
    currentUtter = null;
    currentSpeakBtn = null;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ru-RU';
    u.rate = 0.92;
    u.pitch = 1;
    currentUtter = u;
    currentSpeakBtn = btn || null;
    if (btn) {
      btn.classList.add('is-speaking');
      btn.setAttribute('aria-pressed', 'true');
    }
    u.onend = u.onerror = function () {
      if (currentUtter !== u) return;
      if (btn) { btn.classList.remove('is-speaking'); btn.setAttribute('aria-pressed', 'false'); }
      currentUtter = null;
      currentSpeakBtn = null;
    };
    window.speechSynthesis.speak(u);
  }
  window.msSpeak = speak;

  function bindSpeak() {
    document.querySelectorAll('[data-speak]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sel = btn.getAttribute('data-speak');
        var text;
        if (sel && sel !== 'self') {
          var el = document.querySelector(sel);
          text = el ? el.innerText : '';
        } else {
          text = btn.getAttribute('data-speak-text') || btn.innerText;
        }
        speak(text, btn);
      });
    });
  }

  /* ------------------------------------------------------------------
     «Голос Вселенной» — тихий эмбиент на Web Audio (без файлов)
     ------------------------------------------------------------------ */
  function bindSound() {
    var btn = document.querySelector('.hero__sound');
    if (!btn) return;
    var ctx = null, master = null, mute = null, lfo = null, lfoGain = null, nodes = [];
    var on = false;

    function build() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.16;
      mute = ctx.createGain();
      mute.gain.value = 0;
      master.connect(mute);
      mute.connect(ctx.destination);

      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      filter.Q.value = 0.4;
      filter.connect(master);

      // мягкий аккорд (квинта + октава), слегка расстроенный
      var freqs = [110, 164.81, 220, 246.94];
      nodes = freqs.map(function (f) {
        var osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        var g = ctx.createGain();
        g.gain.value = f > 200 ? 0.08 : 0.16;
        osc.connect(g); g.connect(filter);
        osc.start();
        return osc;
      });

      // «дыхание» громкости в унисон со светом (7 секунд — один вдох-выдох)
      lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 1 / 7; // 7 секунд, синхронно с мерцанием света
      lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.12;
      lfo.connect(lfoGain);
      lfoGain.connect(master.gain);
      lfo.start();
      return true;
    }

    btn.addEventListener('click', function () {
      if (!ctx && !build()) { toast('Звук недоступен в этом браузере'); return; }
      if (ctx.state === 'suspended') ctx.resume();
      on = !on;
      var now = ctx.currentTime;
      mute.gain.cancelScheduledValues(now);
      mute.gain.setValueAtTime(mute.gain.value, now);
      mute.gain.linearRampToValueAtTime(on ? 1 : 0, now + (on ? 1.6 : 1.0));
      btn.setAttribute('aria-pressed', String(on));
      btn.querySelector('.sound-label').textContent = on ? 'Тишина (выключить звук)' : 'Включить тихий звук Вселенной';
      toast(on ? 'Тихий звук Вселенной включён' : 'Звук выключен');
    });
  }

  /* ------------------------------------------------------------------
     Демонстрационные формы
     ------------------------------------------------------------------ */
  function bindForms() {
    document.querySelectorAll('form.js-form').forEach(function (form) {
      var key = 'ms27.healingDraft';
      var fields = Array.prototype.slice.call(form.querySelectorAll('[data-draft-field]'));
      var ok = form.querySelector('.form-ok');
      function status(message) {
        if (ok) { ok.textContent = message; ok.classList.add('show'); }
        toast(message);
      }
      try {
        var draft = JSON.parse(sessionStorage.getItem(key) || 'null');
        if (Array.isArray(draft)) fields.forEach(function (f, i) {
          if (f.type === 'checkbox') f.checked = draft[i] === true;
          else if (typeof draft[i] === 'string') f.value = draft[i];
        });
      } catch (e) {}
      function saveDraft() {
        try {
          sessionStorage.setItem(key, JSON.stringify(fields.map(function (f) {
            return f.type === 'checkbox' ? f.checked : f.value;
          })));
          status('Черновик сохранён в этой вкладке. Ничего не отправлено.');
        } catch (e) { status('Не удалось сохранить черновик. Введённый текст оставлен в форме.'); }
      }
      form.addEventListener('submit', function (e) { e.preventDefault(); saveDraft(); });
      var save = form.querySelector('[data-draft-save]');
      if (save) save.addEventListener('click', saveDraft);
      var clear = form.querySelector('[data-draft-clear]');
      if (clear) clear.addEventListener('click', function () {
        try { sessionStorage.removeItem(key); }
        catch (e) { status('Не удалось удалить сохранённый черновик.'); return; }
        form.reset();
        status('Черновик удалён.');
      });
    });
  }

  /* ------------------------------------------------------------------
     Инициализация
     ------------------------------------------------------------------ */
  applyPrefs();
  bindA11y();
  bindMenu();
  initReveal();
  bindSpeak();
  bindSound();
  bindForms();

  // сообщаем звёздному полю о смене режима анимации
  document.querySelectorAll('[data-a11y="motion"], [data-a11y="reset"]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.dispatchEvent(new Event('ms27:motion'));
    });
  });

  // клавиша Esc закрывает меню
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var links = document.querySelector('.nav-links');
      if (links && links.classList.contains('open')) {
        links.classList.remove('open');
        document.body.classList.remove('menu-open');
        var t = document.querySelector('.menu-toggle');
        if (t) t.setAttribute('aria-expanded', 'false');
      }
    }
  });
})();
