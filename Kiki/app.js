/**
 * Francie pro Kiki – logika kvízu na slepé mapě
 */

(function () {
  const MAP_SVG_URL = 'img/france.svg';
  const QUESTIONS_PER_ROUND = 8;
  const TOLERANCE_SVG = 38; // maximální vzdálenost v souřadnicích SVG pro uznání odpovědi

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const screens = {
    start: $('#screen-start'),
    quiz: $('#screen-quiz'),
    result: $('#screen-result'),
  };
  const mapContainer = $('#map-container');
  const questionText = $('#question-text');
  const feedbackEl = $('#feedback');
  const scoreText = $('#score-text');
  const btnNext = $('#btn-next');
  const btnAgain = $('#btn-again');
  const btnBack = $('#btn-back');

  let svgElement = null;
  let currentCategory = null;
  let questions = [];
  let currentIndex = 0;
  let correctCount = 0;
  let answered = false;

  /** Načte SVG a vloží ho do kontejneru; vrací Promise */
  function loadMap() {
    if (svgElement) return Promise.resolve();
    return fetch(MAP_SVG_URL)
      .then((r) => r.text())
      .then((html) => {
        const wrap = document.createElement('div');
        wrap.innerHTML = html.trim();
        const svg = wrap.querySelector('svg');
        if (!svg) throw new Error('SVG nenalezeno');
        svg.setAttribute('aria-hidden', 'true');
        mapContainer.innerHTML = '';
        mapContainer.appendChild(svg);
        svgElement = svg;
      });
  }

  /** Převod pozice z obrazovky (event) na souřadnice v SVG viewBox */
  function screenToSvg(svg, clientX, clientY) {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    return pt.matrixTransform(ctm.inverse());
  }

  /** Vzdálenost dvou bodů */
  function distance(a, b) {
    return Math.hypot(a.x - b[0], a.y - b[1]);
  }

  /** Zobrazí pouze obrazovku s daným id */
  function showScreen(name) {
    Object.keys(screens).forEach((key) => {
      screens[key].classList.toggle('hidden', key !== name);
    });
  }

  /** Spustí kolo kvízu pro danou kategorii */
  function startQuiz(category) {
    currentCategory = category;
    const items = getItemsByCategory(category || null);
    if (items.length === 0) return;
    questions = shuffleArray(items).slice(0, QUESTIONS_PER_ROUND);
    currentIndex = 0;
    correctCount = 0;
    answered = false;
    loadMap().then(() => {
      showScreen('quiz');
      feedbackEl.hidden = true;
      feedbackEl.className = 'feedback';
      btnNext.classList.add('hidden');
      nextQuestion();
    });
  }

  /** Aktualizuje text skóre */
  function updateScore() {
    scoreText.textContent = `${correctCount} / ${currentIndex}`;
  }

  /** Odstraní zvýraznění a tečky z mapy */
  function clearMapHighlights() {
    if (!svgElement) return;
    $$('.marker-dot', mapContainer).forEach((el) => el.remove());
    $$('.highlight-correct, .highlight-wrong', svgElement).forEach((el) => {
      el.classList.remove('highlight-correct', 'highlight-wrong');
    });
  }

  /** Přidá tečku na mapu v SVG souřadnicích */
  function addMarker(svg, x, y, className) {
    const ns = 'http://www.w3.org/2000/svg';
    const circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('cx', x);
    circle.setAttribute('cy', y);
    circle.setAttribute('r', 8);
    circle.setAttribute('class', className);
    svg.appendChild(circle);
  }

  /** Zobrazí další otázku nebo výsledek */
  function nextQuestion() {
    clearMapHighlights();
    if (currentIndex >= questions.length) {
      showResult();
      return;
    }
    const item = questions[currentIndex];
    const label = item.nameFr || item.name;
    questionText.textContent = `Kde leží ${label}?`;
    questionText.setAttribute('aria-label', `Kde leží ${label}? Klepni na mapu.`);
    updateScore();
    answered = false;
  }

  /** Zpracuje klepnutí na mapu */
  function onMapClick(e) {
    if (answered || !svgElement || currentIndex >= questions.length) return;
    const target = e.target.closest('svg');
    if (!target || target !== svgElement) return;

    const pt = screenToSvg(svgElement, e.clientX, e.clientY);
    if (!pt) return;

    const item = questions[currentIndex];
    const dist = distance(pt, item.coords);
    const isCorrect = dist <= TOLERANCE_SVG;

    answered = true;
    if (isCorrect) correctCount++;

    feedbackEl.hidden = false;
    feedbackEl.textContent = isCorrect ? 'Správně!' : 'Špatně.';
    feedbackEl.className = 'feedback ' + (isCorrect ? 'correct' : 'wrong');

    addMarker(svgElement, item.coords[0], item.coords[1], 'marker-dot');

    currentIndex++;
    updateScore();

    btnNext.classList.remove('hidden');
    btnNext.textContent = currentIndex >= questions.length ? 'Výsledek' : 'Další otázka';
    btnNext.focus();
  }

  /** Přejde na další otázku po kliku na tlačítko (bez zpoždění) */
  function onNextClick() {
    if (currentIndex >= questions.length) {
      showResult();
    } else {
      nextQuestion();
      btnNext.classList.add('hidden');
    }
  }

  /** Zobrazí výsledek kola */
  function showResult() {
    showScreen('result');
    const total = questions.length;
    const pct = total ? Math.round((100 * correctCount) / total) : 0;
    $('#result-summary').textContent = `Máš ${correctCount} z ${total} (${pct} %).`;
    btnNext.classList.add('hidden');
    btnNext.textContent = 'Další otázka';
  }

  /** Zpět na výběr kategorie */
  function onBackClick() {
    showScreen('start');
  }

  /** Inicializace: načtení mapy a posluchače */
  function init() {
    loadMap();

    $$('.btn-category').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-category') || null;
        startQuiz(cat);
      });
    });

    mapContainer.addEventListener('click', onMapClick);
    mapContainer.addEventListener('touchend', (e) => {
      e.preventDefault();
      const touch = e.changedTouches && e.changedTouches[0];
      if (touch) {
        const fakeEvent = {
          clientX: touch.clientX,
          clientY: touch.clientY,
          target: e.target,
          preventDefault: () => {},
        };
        onMapClick(fakeEvent);
      }
    }, { passive: false });

    btnNext.addEventListener('click', onNextClick);
    btnAgain.addEventListener('click', () => startQuiz(currentCategory));
    btnBack.addEventListener('click', onBackClick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
