/**
 * 路由、全局交互与异步状态。
 * 页面内容由 hash 路由驱动，可直接部署到任意静态服务器。
 */

import {
  ALL_UNITS,
  BOOKS,
  TOTAL_UNITS,
  getBook,
  getUnit,
} from '../data/curriculum.js';
import { getAula1Detail } from '../data/aula1-detail.js';
import { contentStats, loadUnitContent } from './content-store.js';
import { escapeHtml } from './html.js';
import { icon } from './icons.js';
import {
  bookPage,
  guidePage,
  homePage,
  mapPage,
  notFoundPage,
  unitPage,
  unitTocList,
} from './pages.js';

const main = document.getElementById('app');
const header = document.getElementById('site-header');
const announcer = document.getElementById('route-announcer');
const searchDialog = document.getElementById('search-dialog');
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');
const searchCount = document.getElementById('search-count');
const menuDialog = document.getElementById('mobile-menu');
const tocDialog = document.getElementById('toc-dialog');
const tocBody = document.getElementById('toc-dialog-body');

let routeToken = 0;
let currentRoute = { name: 'home' };
let pendingScroll = null;
history.scrollRestoration = 'manual';

/* ------------------------------------------------------------------------- */
/* 搜索索引                                                                   */
/* ------------------------------------------------------------------------- */

const normalize = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const searchIndex = ALL_UNITS.map(({ book, unit }) => {
  const title = normalize(unit.title);
  const titleZh = normalize(unit.titleZh);
  const detail = book.id === 'aula-1' ? getAula1Detail(unit.number) : null;
  const activityText = detail
    ? detail.sections
        .flatMap((section) => section.activities.map((item) => `${item.title} ${item.zh}`))
        .join(' ')
    : '';
  const resources = unit.resources
    ? Object.values(unit.resources).flat().join(' ')
    : 'en el aula presentarse saludar despedirse';
  return {
    book,
    unit,
    title,
    titleZh,
    haystack: normalize(
      [
        `aula ${book.number}`,
        `libro ${book.number}`,
        book.level,
        book.levelName,
        `unidad ${unit.number}`,
        `第${unit.number}课`,
        unit.title,
        unit.titleZh,
        unit.goal,
        unit.goalZh,
        resources,
        activityText,
        book.tagline,
      ].join(' '),
    ),
  };
});

/* ------------------------------------------------------------------------- */
/* 路由                                                                       */
/* ------------------------------------------------------------------------- */

function parseRoute(hash) {
  let raw = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!raw || raw === '/') return { name: 'home' };
  raw = raw.split('?')[0].replace(/\/+$/, '');
  const segments = raw.split('/').filter(Boolean).map((part) => decodeURIComponent(part));

  if (segments.length === 1 && segments[0] === 'mapa') return { name: 'map' };
  if (segments.length === 1 && segments[0] === 'guia') return { name: 'guide' };

  if (segments[0] === 'libro') {
    if (segments.length === 2) {
      return { name: 'book', bookId: segments[1] };
    }
    if (segments.length === 3) {
      const idMatch = /^unidad-(\d+)$/.exec(segments[2]);
      const numberMatch = /^(\d+)$/.exec(segments[2]);
      const unitNumber = idMatch ? Number(idMatch[1]) : numberMatch ? Number(numberMatch[1]) : null;
      if (unitNumber !== null) {
        return { name: 'unit', bookId: segments[1], unitNumber };
      }
    }
    if (segments.length === 4 && segments[2] === 'unidad' && /^\d+$/.test(segments[3])) {
      return { name: 'unit', bookId: segments[1], unitNumber: Number(segments[3]) };
    }
  }
  return { name: 'notfound' };
}

function titleFor(route, book, unit) {
  if (route.name === 'home') return 'AULA 学习空间｜六册西语教材互动学习框架';
  if (route.name === 'map') return '全册课程地图｜AULA 学习空间';
  if (route.name === 'guide') return '内容维护指南｜AULA 学习空间';
  if (route.name === 'book' && book) return `Aula ${book.number}（${book.level}）· 课程目录｜AULA 学习空间`;
  if (route.name === 'unit' && book && unit) {
    return `Unidad ${unit.number} · ${unit.title}｜Aula ${book.number}｜AULA 学习空间`;
  }
  return '没有找到页面｜AULA 学习空间';
}

function scrollToSection(id, behavior = 'smooth') {
  const target = document.getElementById(id);
  if (!target) return;
  const offset = header ? header.offsetHeight + 18 : 0;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior });
}

async function renderRoute({ initial = false } = {}) {
  const token = ++routeToken;
  const route = parseRoute(location.hash || '#/');
  currentRoute = route;

  closeDialogs();
  document.documentElement.dataset.page = route.name;

  let html = '';
  let book = null;
  let unit = null;
  let needsLoading = false;

  if (route.name === 'home') {
    html = homePage();
  } else if (route.name === 'map') {
    html = mapPage();
  } else if (route.name === 'guide') {
    html = guidePage();
  } else if (route.name === 'book') {
    book = getBook(route.bookId);
    if (book) html = bookPage(book);
    else html = notFoundPage();
  } else if (route.name === 'unit') {
    book = getBook(route.bookId);
    unit = getUnit(book, route.unitNumber);
    if (book && unit) {
      needsLoading = true;
      main.classList.add('is-loading');
      main.setAttribute('aria-busy', 'true');
      const content = await loadUnitContent(book, unit);
      if (token !== routeToken) return;
      html = unitPage(book, unit, content);
    } else {
      html = notFoundPage();
    }
  } else {
    html = notFoundPage();
  }

  main.innerHTML = html;
  main.classList.remove('is-loading');
  main.setAttribute('aria-busy', 'false');
  document.title = titleFor(route, book, unit);
  updateHeaderNav(route);

  if (pendingScroll) {
    const target = pendingScroll;
    pendingScroll = null;
    requestAnimationFrame(() => scrollToSection(target, 'auto'));
  } else {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }

  if (route.name === 'book' && book) {
    hydrateBookProgress(book, token);
  }

  if (!initial) {
    main.focus({ preventScroll: true });
  }
  if (announcer) announcer.textContent = document.title;
}

async function hydrateBookProgress(book, token) {
  const contents = await Promise.all(book.units.map((unit) => loadUnitContent(book, unit)));
  if (token !== routeToken || currentRoute.name !== 'book') return;

  let ready = 0;
  book.units.forEach((unit, index) => {
    const stats = contentStats(contents[index]);
    if (stats.total <= 0) return;
    ready += 1;
    const row = main.querySelector(`[data-unit-row="${unit.number}"]`);
    const status = row?.querySelector('[data-unit-status]');
    if (status) {
      status.textContent = book.id === 'aula-1' ? '已补全' : `${stats.total} 个内容块`;
      status.classList.add('is-live');
    }
    row?.classList.add('has-content');
  });
  const counter = main.querySelector('[data-book-ready]');
  if (counter) counter.textContent = `${ready} / ${book.units.length}`;
}

function updateHeaderNav(route) {
  const activeKey =
    route.name === 'map' ? 'map' : ['home', 'book', 'unit'].includes(route.name) ? 'shelf' : null;
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const isActive = link.dataset.nav === activeKey;
    link.classList.toggle('is-current', isActive);
    if (isActive && (route.name === 'home' || route.name === 'map')) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

/* ------------------------------------------------------------------------- */
/* 对话框                                                                     */
/* ------------------------------------------------------------------------- */

function closeDialogs(except = null) {
  document.querySelectorAll('dialog[open]').forEach((dialog) => {
    if (dialog !== except) dialog.close();
  });
}

function openSearch(query = '') {
  closeDialogs();
  if (!searchDialog.open) searchDialog.showModal();
  searchInput.value = query;
  runSearch();
  requestAnimationFrame(() => {
    searchInput.focus();
    searchInput.select();
  });
}

function openMobileMenu() {
  if (searchDialog.open) searchDialog.close();
  if (!menuDialog.open) menuDialog.showModal();
}

function openToc() {
  if (currentRoute.name !== 'unit') return;
  const book = getBook(currentRoute.bookId);
  const unit = getUnit(book, currentRoute.unitNumber);
  if (!book || !unit) return;
  tocBody.innerHTML = `<div class="toc-drawer__book" style="--toc-bg:${book.cover.heroBg};">AULA ${book.number} <span>${escapeHtml(book.level)}</span></div>${unitTocList(book, unit.number)}`;
  if (!tocDialog.open) tocDialog.showModal();
}

/* ------------------------------------------------------------------------- */
/* 搜索                                                                       */
/* ------------------------------------------------------------------------- */

function search(query) {
  const normalized = normalize(query.trim());
  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];
  return searchIndex
    .map((entry) => {
      if (!tokens.every((token) => entry.haystack.includes(token))) return null;
      let score = 0;
      for (const token of tokens) {
        if (entry.title.startsWith(token)) score += 10;
        else if (entry.title.includes(token)) score += 6;
        if (entry.titleZh.includes(token)) score += 7;
        if (normalize(entry.book.level) === token) score += 5;
      }
      return { entry, score };
    })
    .filter(Boolean)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.entry.book.number - b.entry.book.number ||
        a.entry.unit.startPage - b.entry.unit.startPage,
    )
    .map(({ entry }) => entry);
}

const searchSuggestions = ['朋友', '城市', '工作', '教育', 'A2', 'B1.1'];

function searchResultTemplate({ book, unit }) {
  return `<li>
    <a class="search-result" href="#/libro/${book.id}/${unit.id}" data-search-result style="--c:${book.cover.bg};">
      <span class="search-result__book">AULA ${book.number} <i></i> ${escapeHtml(book.level)}</span>
      <span class="search-result__main">
        <strong lang="es">${escapeHtml(unit.title)}</strong>
        <span class="search-result__zh">${escapeHtml(unit.titleZh)}</span>
        <small>${escapeHtml(unit.goalZh)}</small>
      </span>
      <span class="search-result__unit">U${unit.number}<small>P. ${escapeHtml(unit.pages)}</small></span>
      ${icon('arrow-up-right', { size: 18, className: 'search-result__arrow' })}
    </a>
  </li>`;
}

function runSearch() {
  const query = searchInput.value.trim();
  searchResults.scrollTop = 0;
  if (!query) {
    searchCount.textContent = `共 ${TOTAL_UNITS} 个课次`;
    searchResults.innerHTML = `<div class="search-empty">
      <p class="search-empty__title">想找哪一课？</p>
      <p>可以搜索课次标题、中文主题、学习任务或教材级别。试试这些关键词：</p>
      <div class="search-chips">
        ${searchSuggestions.map((word) => `<button type="button" data-search-fill="${escapeHtml(word)}">${escapeHtml(word)}</button>`).join('')}
      </div>
      <div class="search-empty__levels" aria-label="按级别浏览">
        ${BOOKS.map((book) => `<a href="#/libro/${book.id}" data-search-result style="--c:${book.cover.bg};"><span>${escapeHtml(book.level)}</span><small>Aula ${book.number} · ${book.units.length} 课</small></a>`).join('')}
      </div>
    </div>`;
    return;
  }

  const matches = search(query);
  const limit = 12;
  const shown = matches.slice(0, limit);
  searchCount.textContent = matches.length
    ? `${matches.length} 个结果${matches.length > limit ? ` · 显示前 ${limit} 个` : ''}`
    : '没有匹配的课次';

  if (!matches.length) {
    searchResults.innerHTML = `<div class="search-empty search-empty--noresult">
      <span class="search-empty__art">${icon('compass', { size: 34 })}</span>
      <p class="search-empty__title">地图上暂时没有「${escapeHtml(query)}」。</p>
      <p>试试更短的关键词，例如「工作」「城市」或教材级别。</p>
      <div class="search-chips">
        ${['A1', 'A2', 'B1.1', 'B2.2'].map((word) => `<button type="button" data-search-fill="${word}">${word}</button>`).join('')}
      </div>
    </div>`;
    return;
  }

  searchResults.innerHTML = `<ul class="search-list">${shown.map(searchResultTemplate).join('')}</ul>`;
}

function focusSearchResult(direction) {
  const items = [...searchResults.querySelectorAll('[data-search-result]')];
  if (!items.length) return;
  const current = items.indexOf(document.activeElement);
  let next;
  if (current === -1) {
    next = direction > 0 ? 0 : items.length - 1;
  } else {
    next = (current + direction + items.length) % items.length;
  }
  items[next].focus();
}

/* ------------------------------------------------------------------------- */
/* 模块标签页与测验                                                           */
/* ------------------------------------------------------------------------- */

function activateModuleTab(tab, { focus = false } = {}) {
  if (!tab) return;
  const shell = tab.closest('.learning-shell');
  if (!shell) return;
  const tabs = [...shell.querySelectorAll('[role="tab"]')];
  const panels = [...shell.querySelectorAll('[data-module-panel]')];
  const id = tab.dataset.moduleTab;

  tabs.forEach((item) => {
    const active = item === tab;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
  });
  panels.forEach((panel) => {
    panel.hidden = panel.dataset.modulePanel !== id;
  });
  if (focus) tab.focus();
}

function resetQuiz(quiz) {
  quiz.classList.remove('is-correct', 'is-wrong');
  quiz.querySelectorAll('.quiz-option').forEach((option) => {
    option.classList.remove('is-correct', 'is-wrong', 'is-answer');
    const mark = option.querySelector('.quiz-option__mark');
    if (mark) mark.textContent = '';
  });
  const feedback = quiz.querySelector('.block-quiz__feedback');
  if (feedback) feedback.textContent = '';
  const explanation = quiz.querySelector('.block-quiz__explanation');
  if (explanation) explanation.hidden = true;
}

function checkQuiz(quiz) {
  const selected = quiz.querySelector('[data-quiz-option]:checked');
  const feedback = quiz.querySelector('.block-quiz__feedback');
  if (!selected) {
    if (feedback) feedback.textContent = '请先选择一个答案。';
    return;
  }
  const correct = Number(selected.value) === Number(quiz.dataset.answer);
  resetQuiz(quiz);
  quiz.classList.add(correct ? 'is-correct' : 'is-wrong');
  const selectedLabel = selected.closest('.quiz-option');
  if (selectedLabel) {
    selectedLabel.classList.add(correct ? 'is-correct' : 'is-wrong');
    const mark = selectedLabel.querySelector('.quiz-option__mark');
    if (mark) mark.textContent = correct ? '正确' : '再想想';
  }
  if (!correct) {
    const answerLabel = quiz.querySelector(
      `.quiz-option input[value="${Number(quiz.dataset.answer)}"]`,
    )?.closest('.quiz-option');
    answerLabel?.classList.add('is-answer');
    const answerMark = answerLabel?.querySelector('.quiz-option__mark');
    if (answerMark) answerMark.textContent = '正确答案';
  }
  if (feedback) feedback.textContent = correct ? '回答正确。' : '再想一想。';
  const explanation = quiz.querySelector('.block-quiz__explanation');
  if (explanation && quiz.dataset.explanation) {
    explanation.textContent = quiz.dataset.explanation;
    explanation.hidden = false;
  }
}

/* ------------------------------------------------------------------------- */
/* 复制                                                                       */
/* ------------------------------------------------------------------------- */

async function copyText(button) {
  const text = button.dataset.copy ?? '';
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    helper.remove();
  }
  if (!copied) return;
  const label = button.querySelector('span');
  const previous = label?.textContent ?? '';
  button.classList.add('is-copied');
  if (label) label.textContent = '已复制';
  window.setTimeout(() => {
    button.classList.remove('is-copied');
    if (label) label.textContent = previous;
  }, 1600);
}

/* ------------------------------------------------------------------------- */
/* 互动学习组件：词汇揭示、填空、配对                                           */
/* ------------------------------------------------------------------------- */

const normalizeAnswer = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:'"“”‘’]/g, '')
    .replace(/\s+/g, ' ');

function updateLexiconToggle(lexicon) {
  const toggle = lexicon.querySelector('[data-lexicon-toggle]');
  if (!toggle) return;
  const items = [...lexicon.querySelectorAll('[data-lexicon-item]')];
  const allRevealed = items.length > 0 && items.every((item) => item.getAttribute('aria-pressed') === 'true');
  toggle.textContent = allRevealed ? toggle.dataset.hide : toggle.dataset.show;
  toggle.setAttribute('aria-pressed', String(allRevealed));
}

function setLexicon(lexicon, revealed) {
  lexicon.querySelectorAll('[data-lexicon-item]').forEach((item) => {
    item.classList.toggle('is-revealed', revealed);
    item.setAttribute('aria-pressed', String(revealed));
  });
  updateLexiconToggle(lexicon);
}

function checkFill(block) {
  const inputs = [...block.querySelectorAll('[data-fill-input]')];
  let correct = 0;
  inputs.forEach((input) => {
    let answers = [];
    try {
      answers = JSON.parse(input.dataset.answers || '[]');
    } catch {
      answers = [];
    }
    const value = normalizeAnswer(input.value);
    const ok = value.length > 0 && answers.some((answer) => normalizeAnswer(answer) === value);
    input.classList.toggle('is-correct', ok);
    input.classList.toggle('is-wrong', !ok && value.length > 0);
    const mark = input.closest('.fill-row')?.querySelector('.fill-row__mark');
    if (mark) mark.textContent = ok ? '✓' : value ? '×' : '—';
    if (ok) correct += 1;
  });
  const feedback = block.querySelector('[data-fill-feedback]');
  if (feedback) {
    feedback.textContent = `正确 ${correct} / ${inputs.length}`;
    feedback.classList.toggle('is-complete', correct === inputs.length);
  }
}

function solveFill(block) {
  block.querySelectorAll('[data-fill-input]').forEach((input) => {
    try {
      const answers = JSON.parse(input.dataset.answers || '[]');
      input.value = answers[0] ?? '';
    } catch {
      input.value = '';
    }
    input.classList.remove('is-wrong');
    input.classList.add('is-correct');
    const mark = input.closest('.fill-row')?.querySelector('.fill-row__mark');
    if (mark) mark.textContent = '✓';
  });
  const feedback = block.querySelector('[data-fill-feedback]');
  if (feedback) {
    feedback.textContent = '已显示参考答案';
    feedback.classList.remove('is-complete');
  }
}

function resetFill(block) {
  block.querySelectorAll('[data-fill-input]').forEach((input) => {
    input.value = '';
    input.classList.remove('is-correct', 'is-wrong');
    const mark = input.closest('.fill-row')?.querySelector('.fill-row__mark');
    if (mark) mark.textContent = '';
  });
  const feedback = block.querySelector('[data-fill-feedback]');
  if (feedback) {
    feedback.textContent = '';
    feedback.classList.remove('is-complete');
  }
}

function checkMatch(block) {
  const rows = [...block.querySelectorAll('[data-match-row]')];
  let correct = 0;
  rows.forEach((row) => {
    const select = row.querySelector('[data-match-select]');
    if (!select) return;
    const ok = select.value.length > 0 && select.value === select.dataset.answer;
    row.classList.toggle('is-correct', ok);
    row.classList.toggle('is-wrong', !ok && select.value.length > 0);
    const mark = row.querySelector('.match-row__mark');
    if (mark) mark.textContent = ok ? '✓' : select.value ? '×' : '—';
    if (ok) correct += 1;
  });
  const feedback = block.querySelector('[data-match-feedback]');
  if (feedback) {
    feedback.textContent = `正确 ${correct} / ${rows.length}`;
    feedback.classList.toggle('is-complete', correct === rows.length);
  }
}

function solveMatch(block) {
  block.querySelectorAll('[data-match-row]').forEach((row) => {
    const select = row.querySelector('[data-match-select]');
    if (select) select.value = select.dataset.answer;
    row.classList.remove('is-wrong');
    row.classList.add('is-correct');
    const mark = row.querySelector('.match-row__mark');
    if (mark) mark.textContent = '✓';
  });
  const feedback = block.querySelector('[data-match-feedback]');
  if (feedback) {
    feedback.textContent = '已显示参考答案';
    feedback.classList.remove('is-complete');
  }
}

function resetMatch(block) {
  block.querySelectorAll('[data-match-row]').forEach((row) => {
    const select = row.querySelector('[data-match-select]');
    if (select) select.value = '';
    row.classList.remove('is-correct', 'is-wrong');
    const mark = row.querySelector('.match-row__mark');
    if (mark) mark.textContent = '';
  });
  const feedback = block.querySelector('[data-match-feedback]');
  if (feedback) {
    feedback.textContent = '';
    feedback.classList.remove('is-complete');
  }
}

/* ------------------------------------------------------------------------- */
/* 事件绑定                                                                   */
/* ------------------------------------------------------------------------- */

document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  if (target.closest('[data-skip-main]')) {
    event.preventDefault();
    main.focus();
    main.scrollIntoView({ block: 'start' });
    return;
  }

  const closer = target.closest('[data-close-dialog]');
  if (closer) {
    closer.closest('dialog')?.close();
    return;
  }

  const lexiconItem = target.closest('[data-lexicon-item]');
  if (lexiconItem) {
    const revealed = lexiconItem.getAttribute('aria-pressed') !== 'true';
    lexiconItem.classList.toggle('is-revealed', revealed);
    lexiconItem.setAttribute('aria-pressed', String(revealed));
    const lexicon = lexiconItem.closest('[data-lexicon]');
    if (lexicon) updateLexiconToggle(lexicon);
    return;
  }

  const lexiconToggle = target.closest('[data-lexicon-toggle]');
  if (lexiconToggle) {
    const lexicon = lexiconToggle.closest('[data-lexicon]');
    if (!lexicon) return;
    const reveal = lexiconToggle.getAttribute('aria-pressed') !== 'true';
    setLexicon(lexicon, reveal);
    return;
  }

  const lexiconReset = target.closest('[data-lexicon-reset]');
  if (lexiconReset) {
    const lexicon = lexiconReset.closest('[data-lexicon]');
    if (lexicon) setLexicon(lexicon, false);
    return;
  }

  const fillCheck = target.closest('[data-fill-check]');
  if (fillCheck) {
    const block = fillCheck.closest('[data-fill]');
    if (block) checkFill(block);
    return;
  }

  const fillSolve = target.closest('[data-fill-solve]');
  if (fillSolve) {
    const block = fillSolve.closest('[data-fill]');
    if (block) solveFill(block);
    return;
  }

  const fillReset = target.closest('[data-fill-reset]');
  if (fillReset) {
    const block = fillReset.closest('[data-fill]');
    if (block) resetFill(block);
    return;
  }

  const matchCheck = target.closest('[data-match-check]');
  if (matchCheck) {
    const block = matchCheck.closest('[data-match]');
    if (block) checkMatch(block);
    return;
  }

  const matchSolve = target.closest('[data-match-solve]');
  if (matchSolve) {
    const block = matchSolve.closest('[data-match]');
    if (block) solveMatch(block);
    return;
  }

  const matchReset = target.closest('[data-match-reset]');
  if (matchReset) {
    const block = matchReset.closest('[data-match]');
    if (block) resetMatch(block);
    return;
  }

  const homeSectionLink = target.closest('[data-home-section]');
  if (homeSectionLink) {
    event.preventDefault();
    const targetSection = homeSectionLink.dataset.homeSection;
    closeDialogs();
    if (currentRoute.name === 'home') {
      scrollToSection(targetSection);
    } else {
      pendingScroll = targetSection;
      if (location.hash === '#/' || location.hash === '') {
        renderRoute();
      } else {
        location.hash = '#/';
      }
    }
    return;
  }

  if (target.closest('[data-open-search]')) {
    openSearch();
    return;
  }

  if (target.closest('[data-open-menu]')) {
    openMobileMenu();
    return;
  }

  if (target.closest('[data-open-toc]')) {
    openToc();
    return;
  }

  const searchFill = target.closest('[data-search-fill]');
  if (searchFill) {
    searchInput.value = searchFill.dataset.searchFill ?? '';
    runSearch();
    searchInput.focus();
    return;
  }

  if (target.closest('[data-search-result]')) {
    closeDialogs();
    return;
  }

  const mapJump = target.closest('[data-map-jump]');
  if (mapJump) {
    event.preventDefault();
    scrollToSection(`libro-${mapJump.dataset.mapJump}`);
    return;
  }

  const tab = target.closest('[data-module-tab]');
  if (tab) {
    activateModuleTab(tab);
    return;
  }

  const quizButton = target.closest('[data-quiz-check]');
  if (quizButton) {
    const quiz = quizButton.closest('[data-quiz]');
    if (quiz) checkQuiz(quiz);
    return;
  }

  const copyButton = target.closest('[data-copy]');
  if (copyButton) {
    copyText(copyButton);
    return;
  }

  const tocLink = target.closest('#toc-dialog a');
  if (tocLink) {
    tocDialog.close();
    return;
  }

  const menuLink = target.closest('#mobile-menu a');
  if (menuLink) {
    menuDialog.close();
  }
});

document.addEventListener('change', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const input = target.closest('[data-quiz-option]');
  if (input) {
    resetQuiz(input.closest('[data-quiz]'));
    return;
  }
  const select = target.closest('[data-match-select]');
  if (select) {
    const row = select.closest('[data-match-row]');
    row?.classList.remove('is-correct', 'is-wrong');
    const mark = row?.querySelector('.match-row__mark');
    if (mark) mark.textContent = '';
    const feedback = select.closest('[data-match]')?.querySelector('[data-match-feedback]');
    if (feedback) {
      feedback.textContent = '';
      feedback.classList.remove('is-complete');
    }
  }
});

document.addEventListener('input', (event) => {
  const target = event.target instanceof Element ? event.target : null;
  const input = target?.closest('[data-fill-input]');
  if (!input) return;
  input.classList.remove('is-correct', 'is-wrong');
  const mark = input.closest('.fill-row')?.querySelector('.fill-row__mark');
  if (mark) mark.textContent = '';
  const feedback = input.closest('[data-fill]')?.querySelector('[data-fill-feedback]');
  if (feedback) {
    feedback.textContent = '';
    feedback.classList.remove('is-complete');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented) return;

  const tab = event.target instanceof Element ? event.target.closest('[role="tab"]') : null;
  if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
    const tabs = [...tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')];
    const current = tabs.indexOf(tab);
    let next = current;
    if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    event.preventDefault();
    activateModuleTab(tabs[next], { focus: true });
    return;
  }

  if (searchDialog.open) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (event.target === searchInput || event.target.closest('#search-results')) {
        event.preventDefault();
        focusSearchResult(event.key === 'ArrowDown' ? 1 : -1);
      }
    } else if (event.key === 'Enter' && event.target === searchInput) {
      const first = searchResults.querySelector('[data-search-result]');
      if (first) {
        event.preventDefault();
        first.click();
      }
    }
    return;
  }

  const typing =
    event.target instanceof Element &&
    (event.target.matches('input, textarea, select, [contenteditable="true"]') ||
      event.target.closest('[contenteditable="true"]'));
  if (typing) return;

  if (event.key === '/' || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) {
    const anyDialog = document.querySelector('dialog[open]');
    if (anyDialog) return;
    event.preventDefault();
    openSearch();
  }
});

searchInput.addEventListener('input', runSearch);

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});

window.addEventListener('hashchange', () => renderRoute());
window.addEventListener('scroll', () => {
  header?.classList.toggle('is-scrolled', window.scrollY > 8);
}, { passive: true });

/* 启动 */
renderRoute({ initial: true });

// 便于未来扩展与调试：只暴露只读概况，不依赖任何全局业务逻辑。
window.__AULA__ = Object.freeze({
  books: BOOKS.length,
  units: TOTAL_UNITS,
  version: '1.0.0',
});
