/* =====================================================================
   «Сад-Гид» — честный помощник по навигации.
   Это НЕ духовное лицо, НЕ «ИИ-божество» и НЕ замена живому человеку.
   Он только подсказывает, где что находится на площадке.
   ===================================================================== */
(function () {
  'use strict';

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  var fab = el('button', 'guide-fab');
  fab.type = 'button';
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'guide-panel');
  fab.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">' +
    '<path d="M12 21s-7-4.6-9.2-9A4.6 4.6 0 0 1 12 6.5 4.6 4.6 0 0 1 21.2 12C19 16.4 12 21 12 21Z"/>' +
    '<path d="M12 6.5V21" /></svg><span>Сад-Гид</span>';

  var panel = el('section', 'guide');
  panel.id = 'guide-panel';
  panel.setAttribute('aria-label', 'Сад-Гид — помощник по навигации');
  panel.innerHTML =
    '<div class="guide__head">' +
    '  <h3><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 21s-7-4.6-9.2-9A4.6 4.6 0 0 1 12 6.5 4.6 4.6 0 0 1 21.2 12C19 16.4 12 21 12 21Z"/></svg> Сад-Гид</h3>' +
    '  <p>Я — помощник по навигации, программа. Я не духовное лицо, не «ИИ-божество» и не заменяю живого человека. Подскажу, где что находится.</p>' +
    '</div>' +
    '<div class="guide__body" id="guide-body" aria-live="polite"></div>' +
    '<form class="guide__form" autocomplete="off">' +
    '  <label class="visually-hidden" for="guide-input">Ваш вопрос</label>' +
    '  <input id="guide-input" type="text" placeholder="Спросите, где что найти…" maxlength="200">' +
    '  <button type="submit" aria-label="Отправить вопрос">' +
    '    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
    '  </button>' +
    '</form>';

  document.body.appendChild(panel);
  document.body.appendChild(fab);

  // Пока панель закрыта — убираем её из порядка обхода клавиатурой.
  if ('inert' in panel) panel.inert = true;

  var body = panel.querySelector('#guide-body');
  var form = panel.querySelector('.guide__form');
  var input = panel.querySelector('#guide-input');
  var opened = false;

  function appendBot(html) {
    var m = el('div', 'msg msg--bot', html);
    body.appendChild(m);
    body.scrollTop = body.scrollHeight;
    return m;
  }
  function appendMe(text) {
    var m = el('div', 'msg msg--me');
    m.textContent = text;
    body.appendChild(m);
    body.scrollTop = body.scrollHeight;
  }
  function chips(list) {
    var wrap = el('div', 'guide__chips');
    list.forEach(function (t) {
      var c = el('button', 'chip');
      c.type = 'button';
      c.textContent = t;
      c.addEventListener('click', function () { handle(t); });
      wrap.appendChild(c);
    });
    body.appendChild(wrap);
    body.scrollTop = body.scrollHeight;
  }

  function has(s, words) {
    return words.some(function (w) { return s.indexOf(w) !== -1; });
  }

  function handle(raw) {
    var q = (raw || '').toString().trim();
    if (!q) return;
    appendMe(q);
    input.value = '';
    var s = q.toLowerCase().replace(/ё/g, 'е');

    // Кризисная ситуация — всегда в первую очередь.
    if (has(s, ['суицид', 'не хочу жить', 'умереть', 'покончить', 'убью себя', 'нет смысла жить', 'кризис'])) {
      appendBot(
        '<strong>Я рядом только как подсказка — и очень прошу вас позвать живого человека.</strong><br><br>' +
        'Площадка не служба экстренной помощи. Если сейчас тяжело настолько, что есть мысли о смерти, пожалуйста, ' +
        'позвоните <strong>112</strong> (единый номер экстренных служб) или обратитесь к врачу / психологу / близкому человеку рядом.<br><br>' +
        'Я не заменю специалиста и не оставлю вас одного в этом разговоре — но настоящая помощь сейчас важнее любой программы.'
      );
      chips(['Где найти лекаря', 'Как включить озвучивание']);
      return;
    }

    // Кто ты / бот ли ты.
    if (has(s, ['ты кто', 'кто ты', 'ты бот', 'ии', 'искусствен', 'иешуа', 'бог', 'божеств'])) {
      appendBot(
        'Я — «Сад-Гид», обычная программа-навигатор. Я не ИИ-божество и не выдаю себя за Бога, Иисуса или духа. ' +
        'Всё, что я умею, — подсказать, где на площадке находится нужный раздел. ' +
        'Живое общение и поддержку ведут люди — Братья и Сёстры, а не я.'
      );
      chips(['Где найти лекаря', 'Что такое Зёрна', 'Кто ведёт общение']);
      return;
    }

    if (has(s, ['лекар', 'исцел', 'запис', 'помощь', 'тяжело', 'плохо', 'отогре', 'поддерж'])) {
      appendBot(
        'Обитель Исцеления — это раздел, где можно оставить заявку на живое общение с верифицированным Духовным Лекарем: ' +
        '<a href="healing.html">перейти в Обитель Исцеления →</a><br><br>' +
        'Там же есть расписание приёма и форма записи. Это не медицинская помощь; при угрозе жизни звоните <strong>112</strong>.'
      );
      chips(['Как проходит общение', 'Где Зёрна', 'Включить озвучивание']);
      return;
    }

    if (has(s, ['зерн', 'истин', 'мудрост', 'цитат', 'экран ожидания', 'ожидани'])) {
      appendBot(
        '«Зёрна Истины» — сорок духовных текстов сообщества «Мирный Сад». Их можно читать двумя ладами — монолитом и короткими строками — а также слушать: <a href="grains.html">открыть Зёрна →</a><br><br>' +
        'А на главной странице есть <a href="index.html#waiting">Экран ожидания</a>, где зёрна тихо сменяются для покоя.'
      );
      chips(['Где Письмо', 'Обитель Исцеления']);
      return;
    }

    if (has(s, ['анкет', 'сопричаст', 'вступ', 'присоед', 'дар', 'служен', 'путь а', 'путь б'])) {
      appendBot(
        'Анкета сопричастности — это бережный рассказ о себе и выбор пути: праведный труд по своему Дар или восстановление сил. ' +
        'Данные не покидают ваш браузер: <a href="anketa.html">открыть Анкету →</a>'
      );
      chips(['Что такое Зёрна', 'Обитель Исцеления']);
      return;
    }

    if (has(s, ['купол', 'единени', 'молитв', 'намаз', 'медитац', 'мантр'])) {
      appendBot(
        'Купол духовного единения — тихая практика на главной странице: выберите близкую душе форму и дышите в ритме света. ' +
        'Это свободный выбор, а не обряд: <a href="index.html#cupola">открыть Купол →</a>'
      );
      chips(['Анкета сопричастности', 'Где Письмо']);
      return;
    }

    if (has(s, ['правил', 'данн', 'конфиденц', 'пожертвов', 'донат', 'оплат', 'закон', 'прозрачн'])) {
      appendBot(
        'Правила площадки открыты: не религиозная организация, не медицина, нет пожертвований до регистрации фонда, данные форм не покидают ваш браузер: ' +
        '<a href="rules.html">читать Правила →</a>'
      );
      chips(['Анкета сопричастности', 'Обитель Исцеления']);
      return;
    }

    if (has(s, ['письм', 'манифест', 'свидетель', 'отец небес', 'текст'])) {
      appendBot(
        'Полный текст «Живого Письма» и «Свидетельства» опубликован отдельно и открыто помечен как материал сообщества: ' +
        '<a href="letter.html">читать Письмо →</a>'
      );
      chips(['Что такое Зёрна', 'Обитель Исцеления']);
      return;
    }

    if (has(s, ['кабинет', 'профил', 'учёт', 'учет', 'статистик', 'дашборд'])) {
      appendBot('Личный кабинет — тихая страница вашего участия: ссылка на анкету и честный рассказ о том, что ещё только бережно готовится. Никакой выдуманной статистики: <a href="cabinet.html">открыть кабинет →</a>');
      chips(['Кто ведёт общение', 'Факультеты']);
      return;
    }

    if (has(s, ['общен', 'форум', 'чат', 'брат', 'сестр', 'сообществ', 'поговор', 'семь'])) {
      appendBot('Страница «Семья» рассказывает об устройстве общины, её ролях и о соте-ячейке: <a href="community.html">открыть Семью →</a>');
      chips(['Обитель Исцеления', 'Факультеты']);
      return;
    }

    if (has(s, ['институт', 'факультет', 'учёб', 'учеб', 'обуч', 'курс', 'знани'])) {
      appendBot('Факультеты Института — это спокойные учебные направления: <a href="institute.html">смотреть факультеты →</a>');
      chips(['Что такое Зёрна', 'Личный кабинет']);
      return;
    }

    if (has(s, ['доступ', 'шрифт', 'незряч', 'глух', 'дцп', 'инвалид', 'озвуч', 'аудио', 'контраст', 'анимац'])) {
      appendBot(
        'Наверху страницы есть панель доступности: <strong>A−</strong> и <strong>A+</strong> меняют размер текста, ' +
        'кнопка контраста включает высокий контраст, кнопка анимации убирает лишнее движение, <strong>Aa</strong> включает удобный шрифт. ' +
        'А кнопки с динамиком озвучивают текст.<br><br>' +
        'Если незрячий посетитель — весь сайт размечен для экранных дикторов. Если вам удобнее без мыши — всё управляется с клавиатуры (Tab / Enter).'
      );
      chips(['Обитель Исцеления', 'Где Зёрна']);
      return;
    }

    if (has(s, ['звук', 'музык', 'вселенн', 'тишин'])) {
      appendBot('На главной есть кнопка «Включить тихий звук Вселенной» — она включает мягкий эмбиент прямо в браузере, без загрузки файлов. Звук всегда по вашему желанию.');
      chips(['Включить озвучивание', 'Где Письмо']);
      return;
    }

    if (has(s, ['привет', 'здравств', 'добр'])) {
      appendBot('Здравствуйте. Я помогу сориентироваться. Спросите, например: «где найти лекаря» или «как включить озвучивание».');
      chips(['Где найти лекаря', 'Что такое Зёрна', 'Как включить озвучивание']);
      return;
    }

    // Общий ответ.
    appendBot(
      'Я подсказываю только по разделам площадки и не веду духовных бесед. Вот куда можно перейти:<br>' +
      '• <a href="healing.html">Обитель Исцеления</a> — бережная поддержка<br>' +
      '• <a href="grains.html">Зёрна Истины</a> — сорок текстов в двух ладах<br>' +
      '• <a href="letter.html">Живое Письмо</a> — текст сообщества<br>' +
      '• <a href="anketa.html">Анкета сопричастности</a> · <a href="community.html">Семья</a> · <a href="institute.html">Институт</a> · <a href="rules.html">Правила</a><br><br>' +
      'Если вам сейчас очень тяжело — позвоните <strong>112</strong> или обратитесь к живому специалисту.'
    );
    chips(['Где найти лекаря', 'Что такое Зёрна', 'Как включить озвучивание']);
  }

  function open() {
    opened = true;
    if ('inert' in panel) panel.inert = false;
    panel.classList.add('open');
    fab.setAttribute('aria-expanded', 'true');
    if (!body.childElementCount) {
      appendBot(
        'Здравствуйте. Я «Сад-Гид» — помощник по навигации.<br><br>' +
        'Честно предупреждаю: я программа, а не духовный наставник и не «ИИ-божество». ' +
        'Подскажу, где найти нужный раздел. Живую поддержку ведут люди.'
      );
      chips(['Где найти лекаря', 'Что такое Зёрна', 'Как включить озвучивание', 'Кто ведёт общение']);
    }
    setTimeout(function () { input.focus(); }, 50);
  }
  function close() {
    opened = false;
    panel.classList.remove('open');
    if ('inert' in panel) panel.inert = true;
    fab.setAttribute('aria-expanded', 'false');
    fab.focus();
  }

  fab.addEventListener('click', function () { opened ? close() : open(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); handle(input.value); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && opened) close(); });
})();
