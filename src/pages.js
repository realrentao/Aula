/**
 * 页面模板。只负责把目录数据 / 内容数据变成 HTML；
 * 路由、事件与异步状态更新由 app.js 负责。
 */

import {
  ALL_UNITS,
  BOOKS,
  MODULE_SETS,
  RESOURCE_GROUPS,
  TOTAL_UNITS,
  contentPath,
  modulesForUnit,
  sequentialNeighbors,
} from '../data/curriculum.js';
import {
  AULA1_DETAILS,
  countAudioTracks,
  countSectionActivities,
  getAula1Detail,
} from '../data/aula1-detail.js';
import { readableInk, rgba } from './color.js';
import { breadcrumbs, coverTemplate } from './components.js';
import { contentStats, firstPopulatedModule } from './content-store.js';
import { renderBlocks } from './content-renderer.js';
import { escapeHtml, inline } from './html.js';
import { icon } from './icons.js';

const pad2 = (value) => String(value).padStart(2, '0');
const PAPER = '#f5f0e5';
const AULA1_ALL_DETAILS = Object.values(AULA1_DETAILS);
const AULA1_TOTAL_ACTIVITIES = AULA1_ALL_DETAILS.reduce(
  (total, detail) => total + countSectionActivities(detail),
  0,
);
const AULA1_AUDIO = AULA1_ALL_DETAILS.reduce(
  (totals, detail) => {
    const counts = countAudioTracks(detail);
    totals.core += counts.core;
    totals.extra += counts.extra;
    totals.total += counts.total;
    return totals;
  },
  { core: 0, extra: 0, total: 0 },
);

function isAula1(book) {
  return book?.id === 'aula-1';
}

function activityCount(book, unit) {
  if (!isAula1(book)) return 0;
  const detail = getAula1Detail(unit.number);
  return detail ? countSectionActivities(detail) : 0;
}

function unitStyle(unit) {
  const ink = readableInk(unit.color, PAPER, 4.6);
  return `--unit:${unit.color};--unit-ink:${ink};--unit-soft:${rgba(unit.color, 0.08)};--unit-soft-strong:${rgba(unit.color, 0.15)};`;
}

function resourceTotals() {
  return Object.fromEntries(
    RESOURCE_GROUPS.map((group) => [
      group.key,
      ALL_UNITS.reduce(
        (total, { unit }) => total + (unit.resources?.[group.key]?.length ?? 0),
        0,
      ),
    ]),
  );
}

/* ------------------------------------------------------------------------- */
/* 首页                                                                       */
/* ------------------------------------------------------------------------- */

function bookCard(book) {
  return `<a class="book-card" href="#/libro/${book.id}" style="--cover-bg:${book.cover.bg};--cover-hero:${book.cover.heroBg};" data-book-card="${book.id}">
    <div class="book-card__media">
      <span class="book-card__libro">LIBRO ${pad2(book.number)}</span>
      <span class="book-card__edition">NUEVA EDICIÓN</span>
      ${coverTemplate(book, 'cover--card')}
    </div>
    <div class="book-card__body">
      <div class="book-card__top">
        <span class="book-card__stage">${escapeHtml(book.levelName)}</span>
        <span class="book-card__level">${escapeHtml(book.level)}</span>
      </div>
      <h3><span>AULA</span> ${book.number}</h3>
      <p class="book-card__tagline">${escapeHtml(book.tagline)}</p>
      <p class="book-card__desc">${escapeHtml(book.description)}</p>
      <div class="book-card__footer">
        <span class="book-card__units${isAula1(book) ? ' is-ready' : ''}">${book.units.length} 个课次${isAula1(book) ? ' · 已补全' : ' · 框架就绪'}</span>
        <span class="book-card__cta">进入课程 ${icon('arrow-right', { size: 18 })}</span>
      </div>
    </div>
  </a>`;
}

function heroStack() {
  const rotations = [-8, -6, -3, 1, 4, 7];
  const lefts = [6, 18, 30, 42, 54, 66];
  const bottoms = [24, 19, 16, 15, 17, 22];
  return BOOKS.map(
    (book, index) => `<a class="hero__book" href="#/libro/${book.id}" style="--rot:${rotations[index]}deg;--left:${lefts[index]}%;--bottom:${bottoms[index]}%;--z:${index + 1};" aria-label="打开 ${escapeHtml(book.title)}，${escapeHtml(book.level)}">
      ${coverTemplate(book, 'cover--hero')}
    </a>`,
  ).join('');
}

export function homePage() {
  const totals = resourceTotals();
  const activeUnits = ALL_UNITS.filter(({ unit }) => unit.resources !== null).length;

  return `<div class="page page--home">
    <section class="hero">
      <div class="container hero__grid">
        <div class="hero__copy">
          <p class="hero__kicker">
            <span class="rainbow-dots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>
            <span>CURSO DE ESPAÑOL · NUEVA EDICIÓN</span>
          </p>
          <h1 class="hero__title">
            <span class="hero__line">把西语课堂，</span>
            <span class="hero__line">装进一块</span>
            <span class="hero__line"><span class="marker">会生长</span>的屏幕。</span>
          </h1>
          <p class="hero__lead">以《Aula Nueva Edición》六册教材为路线：保留原书中真正有学习价值的照片、插画与漫画，把讲解、题目和练习重新做成网页原生互动内容；其余五册保留空白框架，等待逐课扩展。</p>
          <div class="hero__actions">
            <a class="btn btn--ink" href="#/libro/aula-1"><span>从 Aula 1 开始</span>${icon('arrow-right', { size: 19 })}</a>
            <a class="btn btn--line" href="#/mapa"><span>查看全册课程地图</span>${icon('map', { size: 18 })}</a>
          </div>
          <dl class="hero__stats">
            <div><dt>册教材</dt><dd>6</dd></div>
            <div><dt>个课次</dt><dd>${TOTAL_UNITS}</dd></div>
            <div><dt>条目录资源</dt><dd>${totals.comunicativos + totals.gramaticales + totals.lexicos}</dd></div>
          </dl>
        </div>

        <div class="hero__stage" aria-label="六册教材封面风格示意">
          <span class="hero__stage-top">ELIGE TU CURSO <i></i> 6 CURSOS</span>
          <span class="hero__ghost" aria-hidden="true">AULA</span>
          <div class="hero__stack">${heroStack()}</div>
          <div class="hero__stage-caption"><strong>A1 → B2.2</strong><span>SEIS CURSOS · UNA RUTA</span></div>
          <div class="hero__seal" aria-hidden="true"><strong>${TOTAL_UNITS}</strong><span>unidades</span><small>listas para crecer</small></div>
        </div>
      </div>
    </section>

    <nav class="route-ribbon" aria-label="按级别浏览六册教材">
      <div class="container route-ribbon__track">
        ${BOOKS.map(
          (book) => `<a class="route-step" href="#/libro/${book.id}" style="--c:${book.cover.heroBg};--cn:${book.cover.number};">
            <span class="route-step__no">${pad2(book.number)}</span>
            <span class="route-step__body"><small>${escapeHtml(book.levelName)}</small><strong>${escapeHtml(book.level)}</strong><span>${book.units.length} 个课次</span></span>
            ${icon('chevron-right', { size: 18, className: 'route-step__arrow' })}
          </a>`,
        ).join('')}
      </div>
    </nav>

    <section class="section section--shelf" id="libros" aria-labelledby="shelf-title">
      <div class="container">
        <header class="section-head">
          <div>
            <p class="kicker">BIBLIOTECA · 6 CURSOS</p>
            <h2 id="shelf-title">从哪一册开始？</h2>
          </div>
          <p class="section-head__desc">六册按 CEFR 级别顺序排列，从 A1 一路走到 B2.2。Aula 1 已补全为可直接学习的示范册，其余五册保留同样的目录与页面结构。</p>
        </header>
        <div class="book-grid">${BOOKS.map(bookCard).join('')}</div>
      </div>
    </section>

    <section class="section section--structure" id="estructura" aria-labelledby="structure-title">
      <div class="container feature-grid">
        <div class="feature-copy">
          <p class="kicker">UNA RUTA CLARA</p>
          <h2 id="structure-title">留下原书插图，<br>把每一课<br>重新做成互动练习。</h2>
          <p class="feature-copy__lead">Aula 1 的 Unidad 1 只提取原书插图；人物介绍、对话、提示与练习全部用网页原生组件重写：可揭晓词汇、配对、填空、自动判分与配套音频。Aula 2–6 保留空白框架，等待逐课扩展。</p>
          <a class="text-link text-link--big" href="#/mapa"><span>打开 47 个课次的全景地图</span>${icon('arrow-right', { size: 19 })}</a>
        </div>
        <ol class="steps">
          <li class="step">
            <span class="step__num">01</span>
            <div><h3>选择一册教材</h3><p>从 A1 到 B2.2，六册沿用同一套视觉与交互语法，又各自保留原书的封面色彩。</p></div>
          </li>
          <li class="step">
            <span class="step__num">02</span>
            <div><h3>打开一个课次</h3><p>Unidad 1 为图文互动示范课：原书照片、人物、图标、海报与漫画重排为可操作练习，下方保留活动编号与 89 条音频索引。</p></div>
          </li>
          <li class="step">
            <span class="step__num">03</span>
            <div><h3>逐课填入内容</h3><p>第一册作为体例样板；其他课次仍以 JSON 块扩充，支持文本、词汇卡、语法表、提示、链接与选择题。</p></div>
          </li>
        </ol>
      </div>

      <div class="container pillars-wrap">
        <div class="pillars-heading">
          <p class="kicker">TRES LÍNEAS DE RECURSOS</p>
          <h3>每课都从三条线出发</h3>
          <p>这是原书目录为每一课建立的资源框架。单元页会把它整理成一张“本课导览”，方便你随时知道这一课在练什么。</p>
        </div>
        <div class="pillars">
          ${RESOURCE_GROUPS.map(
            (group) => `<article class="pillar" style="--accent:${group.color};--accent-ink:${readableInk(group.color, '#fffdf8')};--accent-soft:${rgba(group.color, 0.08)};">
              <p class="pillar__es">${escapeHtml(group.es)}</p>
              <h4>${escapeHtml(group.zh)}</h4>
              <p>${escapeHtml(group.description)}</p>
              <div class="pillar__count"><strong>${totals[group.key]}</strong><span>条目录资源<br>分布在 ${activeUnits} 个正式单元</span></div>
            </article>`,
          ).join('')}
        </div>
      </div>
    </section>

    <section class="framework-banner" aria-labelledby="banner-title">
      <div class="container framework-banner__inner">
        <div class="framework-banner__number" aria-hidden="true"><strong>${BOOKS[0].units.length}</strong><span>unidades<br>en Aula 1</span></div>
        <div class="framework-banner__copy">
          <p class="eyebrow eyebrow--light">AULA 1 · CONTENIDO COMPLETO</p>
          <h2 id="banner-title">原书插图留下。<br>题目与练习，重新写成互动课。</h2>
          <p>Unidad 1 已按这一方式重做：30 幅原书插图、网页原生讲解、填空、配对、选择与自测；Aula 1 其余课次保留活动编号、音频与学习要点，Aula 2–6 保持空白框架。</p>
        </div>
        <div class="framework-banner__actions">
          <a class="btn btn--yellow" href="#/mapa"><span>打开全册地图</span>${icon('map', { size: 18 })}</a>
          <a class="btn btn--ghost-light" href="#/guia"><span>内容维护指南</span>${icon('notebook', { size: 18 })}</a>
        </div>
      </div>
    </section>
  </div>`;
}

/* ------------------------------------------------------------------------- */
/* 教材首页                                                                   */
/* ------------------------------------------------------------------------- */

function bookModuleLegend(book) {
  const modules = MODULE_SETS[book.moduleSet];
  const complete = isAula1(book);
  return `<div class="aside-card">
    <p class="kicker">ESTRUCTURA</p>
    <h2>本册如何展开</h2>
    <p class="aside-card__lead">${complete ? '5 个原书栏目贯穿 Aula 1 的每一课；导入单元「En el aula」单独起步。' : `${modules.length} 个模块贯穿本册每一课，形成一条熟悉、可预期的学习路线。`}</p>
    <ol class="aside-modules">
      ${modules
        .map(
          (module, index) => `<li>
            <span class="aside-modules__num">${pad2(index + 1)}</span>
            <span><strong lang="es">${escapeHtml(module.title)}</strong><small>${escapeHtml(module.zh)}</small></span>
          </li>`,
        )
        .join('')}
    </ol>
    <p class="aside-note">${complete ? `第一册保留原书栏目与活动顺序：${AULA1_TOTAL_ACTIVITIES} 项活动、${AULA1_AUDIO.core} 条课文音频与 ${AULA1_AUDIO.extra} 条「Más ejercicios」听力。Unidad 1 已加入 30 幅原书插图并重做为图文互动课。` : book.units.some((unit) => unit.moduleSet === 'starter') ? '导入单元「En el aula」单独设置，从课堂起步后再进入正式单元。' : '每个模块都是一个内容插槽，可按课次逐步加入讲解、练习与互动活动。'}</p>
  </div>`;
}

function bookUnitRow(book, unit) {
  const resourceChips = unit.resources
    ? RESOURCE_GROUPS.map((group) => {
        const count = unit.resources[group.key].length;
        return `<span class="resource-chip"><i style="background:${group.color}"></i>${group.short} ${count}</span>`;
      }).join('')
    : '<span class="resource-chip resource-chip--plain">课堂起步 · 不单列资源</span>';
  const sourceChip = isAula1(book)
    ? `<span class="resource-chip resource-chip--source"><i style="background:${unit.color}"></i>原书 ${activityCount(book, unit)} 项活动</span>`
    : '';

  return `<a class="unit-row" href="#/libro/${book.id}/${unit.id}" style="${unitStyle(unit)}" data-unit-row="${unit.number}">
    <span class="unit-row__number" aria-hidden="true">${pad2(unit.number)}</span>
    <span class="unit-row__main">
      <span class="unit-row__meta"><span>UNIDAD ${unit.number}</span><i></i><span>PÁG. ${escapeHtml(unit.pages)}</span>${unit.number === 0 ? '<em class="unit-row__tag">导入单元</em>' : ''}${isAula1(book) && unit.number === 1 ? '<em class="unit-row__tag unit-row__tag--rich">图文互动</em>' : ''}</span>
      <strong class="unit-row__title" lang="es">${escapeHtml(unit.title)}</strong>
      <span class="unit-row__zh">${escapeHtml(unit.titleZh)}</span>
      <span class="unit-row__goal"><b>本课任务</b>${escapeHtml(unit.goalZh)}</span>
      <span class="unit-row__resources">${sourceChip}${resourceChips}</span>
    </span>
    <span class="unit-row__side">
      <span class="unit-row__status" data-unit-status="${unit.number}">${isAula1(book) ? '已补全' : '框架就绪'}</span>
      <span class="unit-row__arrow">${icon('arrow-right', { size: 23 })}</span>
    </span>
  </a>`;
}

export function bookPage(book) {
  const firstUnit = book.units[0];
  const nextBook = BOOKS[book.number] ?? null;
  const lastNumber = book.units[book.units.length - 1].number;
  const heroStyle = `--book-bg:${book.cover.heroBg};--book-cover:${book.cover.bg};--book-number:${book.cover.number};--book-soft:${rgba(book.cover.bg, 0.1)};`;
  const ctaLabel = firstUnit.number === 0 ? '从导入单元开始' : `从 Unidad ${firstUnit.number} 开始`;
  const readyInitial = isAula1(book) ? book.units.length : 0;

  return `<div class="page page--book" style="${heroStyle}">
    <section class="book-hero">
      <span class="book-hero__ghost" aria-hidden="true">${book.number}</span>
      <div class="container">
        ${breadcrumbs([
          { label: '全部教材', href: '#/' },
          { label: `Aula ${book.number}` },
        ])}
        <div class="book-hero__grid">
          <div class="book-hero__cover">${coverTemplate(book, 'cover--hero-main')}</div>
          <div class="book-hero__copy">
            <p class="eyebrow eyebrow--light">LIBRO ${pad2(book.number)} · ${escapeHtml(book.levelName)}</p>
            <h1>AULA ${book.number}<span>${escapeHtml(book.level)}</span></h1>
            <p class="book-hero__tagline">${escapeHtml(book.tagline)}</p>
            <p class="book-hero__desc">${escapeHtml(book.description)}</p>
            ${isAula1(book) ? `<p class="book-hero__note">${icon('check', { size: 16 })}<span>Unidad 1 图文互动版 · 30 幅原书插图 · ${AULA1_TOTAL_ACTIVITIES} 项活动 · ${AULA1_AUDIO.total} 条音频</span></p>` : ''}
            <div class="book-hero__stats">
              <div><strong>${book.units.length}</strong><span>个课次</span></div>
              <div><strong>${firstUnit.number}–${lastNumber}</strong><span>课次编号</span></div>
              <div><strong data-book-ready>${readyInitial} / ${book.units.length}</strong><span>内容已上线</span></div>
            </div>
            <div class="book-hero__actions">
              <a class="btn btn--yellow" href="#/libro/${book.id}/${firstUnit.id}"><span>${ctaLabel}</span>${icon('arrow-right', { size: 19 })}</a>
              <a class="btn btn--ghost-light" href="#/mapa"><span>全册地图</span>${icon('map', { size: 18 })}</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section book-index">
      <div class="container book-index__grid">
        <aside class="book-aside" aria-label="本册结构与附录">
          ${bookModuleLegend(book)}
          <div class="aside-appendix">
            <p class="aside-appendix__title">${icon('book-open', { size: 17 })} 附录线索</p>
            ${book.appendix
              .map(
                (item) => `<div class="aside-appendix__item"><span>${escapeHtml(item.title)}</span><small>${escapeHtml(item.zh)} · P. ${escapeHtml(item.page)}</small></div>`,
              )
              .join('')}
            <p class="aside-appendix__note">${isAula1(book) ? '本册附录中的 Más ejercicios 听力已按单元列在对应课次页末尾；Mi agenda 等页面本次不单独建页。' : '附录与练习页暂不在本次课次框架内，后续可沿用同一模板扩展。'}</p>
          </div>
          <a class="aside-guide-link" href="#/guia">${icon('notebook', { size: 18 })}<span><strong>${isAula1(book) ? '如何补充其他课次？' : '如何补充这一册的内容？'}</strong><small>查看内容文件与模块写法</small></span>${icon('arrow-right', { size: 17 })}</a>
        </aside>

        <div class="unit-index">
          <header class="section-head section-head--compact">
            <div>
              <p class="kicker">ÍNDICE DE UNIDADES</p>
              <h2>课程目录</h2>
            </div>
            <p class="section-head__desc">${isAula1(book) ? `${book.units.length} 个课次已按原书栏目与活动顺序搭建；Unidad 1 为图文互动示范课，含 ${AULA1_AUDIO.total} 条音频。` : `${book.units.length} 个课次，按原书顺序排列。点击任意一课，进入它的独立学习页面。`}</p>
          </header>
          <div class="unit-list">${book.units.map((unit) => bookUnitRow(book, unit)).join('')}</div>

          ${nextBook
            ? `<a class="next-book" href="#/libro/${nextBook.id}" style="--next-bg:${nextBook.cover.heroBg};">
                <span class="next-book__copy"><small>下一册 · LIBRO ${pad2(nextBook.number)} · ${escapeHtml(nextBook.level)}</small><strong>AULA ${nextBook.number}</strong><span>${escapeHtml(nextBook.tagline)}</span></span>
                <span class="next-book__arrow">${icon('arrow-right', { size: 26 })}</span>
              </a>`
            : `<a class="next-book" href="#/mapa" style="--next-bg:#172b3a;">
                <span class="next-book__copy"><small>本系列最后一册</small><strong>回到全册地图</strong><span>再看一眼六册教材的完整路线。</span></span>
                <span class="next-book__arrow">${icon('map', { size: 25 })}</span>
              </a>`}
        </div>
      </div>
    </section>
  </div>`;
}

/* ------------------------------------------------------------------------- */
/* 课次页面                                                                   */
/* ------------------------------------------------------------------------- */

function resourceCard(group, items) {
  return `<article class="resource-card" style="--accent:${group.color};--accent-ink:${readableInk(group.color, '#fffdf8')};--accent-soft:${rgba(group.color, 0.08)};">
    <header class="resource-card__head">
      <div><p class="resource-card__es" lang="es">${escapeHtml(group.es)}</p><h3>${escapeHtml(group.zh)}</h3></div>
      <span class="resource-card__count">${items.length}</span>
    </header>
    <ul class="resource-list">
      ${items.map((item) => `<li><span lang="es">${inline(item)}</span></li>`).join('')}
    </ul>
  </article>`;
}

function unitResourcesTemplate(unit, isComplete) {
  return `<section class="unit-block" aria-labelledby="resources-title">
    <header class="block-heading">
      <div><p class="kicker">MAPA DE RECURSOS</p><h2 id="resources-title">本课导览</h2></div>
      <p>${isComplete ? '以下条目直接取自原书目录，是本课的“学习地图”。上方栏目按原书顺序呈现互动内容、每项活动、配套音频与学习要点。' : '以下条目直接取自原书目录，是本课的“学习地图”。具体讲解、课文与练习将在下方模块中逐步补充。'}</p>
    </header>
    ${
      unit.resources
        ? `<div class="resource-grid">${RESOURCE_GROUPS.map((group) => resourceCard(group, unit.resources[group.key])).join('')}</div>`
        : `<div class="starter-note">
            <div class="starter-note__icon">${icon('sparkle', { size: 24 })}</div>
            <div><h3>这是一个课堂起步单元</h3><p>原书目录没有为导入单元单列交际、语法与词汇资源。它负责带你熟悉课堂用语、问候与提问，随后衔接 Unidad 1。上方栏目包含 3 项活动、全部 3 条音频与互动练习。</p></div>
          </div>`
    }
  </section>`;
}

function audioGroupTemplate(label, tracks) {
  const sorted = [...new Set(tracks)].sort((a, b) => a - b);
  if (!sorted.length) return '';
  const consecutive = sorted.every((track, index) => index === 0 || track === sorted[index - 1] + 1);
  const rangeLabel =
    sorted.length === 1
      ? `音频 ${pad2(sorted[0])}`
      : consecutive
        ? `音频 ${pad2(sorted[0])}–${pad2(sorted[sorted.length - 1])}`
        : `音频 ${sorted.map((track) => pad2(track)).join(', ')}`;
  const trackRows = sorted
    .map(
      (track) => `<div class="audio-row">
        <span class="audio-row__track">音频 ${pad2(track)}</span>
        <audio controls preload="none" src="assets/audio/aula-1/track-${pad2(track)}.mp3" aria-label="${escapeHtml(label)}，音频 ${pad2(track)}"></audio>
      </div>`,
    )
    .join('');

  return `<details class="audio-set"${sorted.length <= 2 ? ' open' : ''}>
    <summary>
      <span class="audio-set__title">${icon('volume', { size: 15 })}<span>${escapeHtml(label)}</span></span>
      <span class="audio-set__meta">${rangeLabel}</span>
      ${icon('chevron-down', { size: 16, className: 'audio-set__chevron' })}
    </summary>
    <div class="audio-set__body">${trackRows}</div>
  </details>`;
}

function activityAudioTemplate(audio) {
  if (!Array.isArray(audio) || audio.length === 0) return '';
  const groups = new Map();
  for (const item of audio) {
    if (!groups.has(item.label)) groups.set(item.label, []);
    groups.get(item.label).push(item.track);
  }
  return `<div class="audio-groups">${[...groups.entries()]
    .map(([label, tracks]) => audioGroupTemplate(`练习 ${label}`, tracks))
    .join('')}</div>`;
}

function extraAudioTemplate(detail) {
  return detail.extraAudio
    .map((group) =>
      audioGroupTemplate(`Más ejercicios · 练习 ${group.exercise}`, group.tracks),
    )
    .join('');
}

function sourceOutlineTemplate(module) {
  return `<div class="source-outline">
    <div class="source-outline__head">
      <span class="source-outline__label">${icon('book-open', { size: 16 })}<span>原书活动与音频 · ${escapeHtml(module.title)}</span></span>
      <span class="source-outline__pages">PÁGS. ${escapeHtml(module.pages)}</span>
    </div>
    <ol class="activity-list">
      ${module.activities
        .map(
          (item) => `<li class="activity-item">
            <span class="activity-item__num" aria-label="活动 ${item.number}">${item.number}.</span>
            <div class="activity-item__main">
              <div class="activity-item__titles">
                <h4 lang="es">${escapeHtml(item.title)}</h4>
                <span>${escapeHtml(item.zh)}</span>
              </div>
              ${activityAudioTemplate(item.audio)}
            </div>
          </li>`,
        )
        .join('')}
    </ol>
    ${
      module.after?.length
        ? `<div class="source-after">${module.after
            .map(
              (item) => `<span class="source-after__item">${icon(item.title === 'Vídeo' ? 'volume' : 'sparkle', { size: 15 })}<b lang="es">${escapeHtml(item.title)}</b><span>${escapeHtml(item.zh)}</span></span>`,
            )
            .join('')}</div>`
        : ''
    }
  </div>`;
}

function moduleEmptyTemplate(book, unit, module) {
  return `<div class="module-empty">
    <div class="module-empty__art" aria-hidden="true">${icon('notebook', { size: 34 })}</div>
    <p class="module-empty__eyebrow">CONTENIDO PENDIENTE</p>
    <h4>这个模块已经预留好了。</h4>
    <p>「${escapeHtml(module.zh)}」的学习内容将显示在这里。现在可以先看目录清单，或切换到其他模块。</p>
    <details class="editor-hint">
      <summary>${icon('notebook', { size: 16 })}<span>给站长：如何补充这个模块</span>${icon('chevron-down', { size: 16 })}</summary>
      <div class="editor-hint__body">
        <p>打开 <code>${escapeHtml(contentPath(book, unit))}</code>，在 <code>modules.${escapeHtml(module.id)}</code> 数组里加入内容块，保存并刷新即可，无需重新构建。</p>
        <a href="#/guia">查看内容块写法 ${icon('arrow-right', { size: 16 })}</a>
      </div>
    </details>
  </div>`;
}

function modulePanel({ book, unit, module, moduleIndex, blocks, active, context }) {
  const hasContent = blocks.length > 0;
  const activities = Array.isArray(module.activities) ? module.activities : [];
  const hasSource = activities.length > 0;
  const statusText = hasSource
    ? `${activities.length} 项活动${hasContent ? ` · ${blocks.length} 条要点` : ''}`
    : hasContent
      ? `${blocks.length} 个内容块`
      : '内容待补充';

  return `<section class="module-panel" id="panel-${module.id}" role="tabpanel" aria-labelledby="tab-${module.id}" data-module-panel="${module.id}" ${active ? '' : 'hidden'}>
    <header class="module-panel__head">
      <div class="module-panel__title">
        <span class="module-panel__index" aria-hidden="true">${pad2(moduleIndex + 1)}</span>
        <div>
          <p class="module-panel__es" lang="es">${escapeHtml(module.title)}</p>
          <h3>${escapeHtml(module.zh)}</h3>
          <p>${escapeHtml(module.desc)}</p>
        </div>
      </div>
      <span class="status-pill${hasContent || hasSource ? ' status-pill--live' : ''}">${statusText}</span>
    </header>
    <div class="module-panel__body">
      ${
        hasContent
          ? `<div class="module-notes">
              ${hasSource ? `<p class="module-notes__label"><span>互动学习</span><small>CONTENIDO INTERACTIVO</small></p>` : ''}
              ${renderBlocks(blocks, context)}
            </div>`
          : ''
      }
      ${hasSource ? sourceOutlineTemplate(module) : ''}
      ${!hasContent && !hasSource ? moduleEmptyTemplate(book, unit, module) : ''}
    </div>
  </section>`;
}

function lessonCard(entry, direction) {
  const { book, unit } = entry;
  return `<a class="lesson-card lesson-card--${direction}" href="#/libro/${book.id}/${unit.id}" style="${unitStyle(unit)}">
    <span class="lesson-card__dir">${icon(direction === 'prev' ? 'arrow-left' : 'arrow-right', { size: 17 })} ${direction === 'prev' ? '上一课' : '下一课'}</span>
    <small>AULA ${book.number} · ${escapeHtml(book.level)} · UNIDAD ${unit.number}</small>
    <strong lang="es">${escapeHtml(unit.title)}</strong>
    <span>${escapeHtml(unit.titleZh)}</span>
  </a>`;
}

export function unitTocList(book, activeNumber = null) {
  return `<nav class="unit-toc" aria-label="Aula ${book.number} 课次目录">
    ${book.units
      .map(
        (item) => `<a class="unit-toc__item${item.number === activeNumber ? ' is-active' : ''}" href="#/libro/${book.id}/${item.id}" style="${unitStyle(item)}"${item.number === activeNumber ? ' aria-current="page"' : ''}>
          <span class="unit-toc__num">${pad2(item.number)}</span>
          <span class="unit-toc__text"><strong lang="es">${escapeHtml(item.title)}</strong><small>${escapeHtml(item.titleZh)}</small></span>
          ${item.number === activeNumber ? '<span class="unit-toc__now">当前</span>' : ''}
        </a>`,
      )
      .join('')}
  </nav>`;
}

export function unitPage(book, unit, content) {
  const modules = modulesForUnit(book, unit);
  const stats = contentStats(content);
  const activeModule = firstPopulatedModule(content, modules);
  const neighbors = sequentialNeighbors(book, unit);
  const style = unitStyle(unit);
  const detail = isAula1(book) ? getAula1Detail(unit.number) : null;
  const isComplete = Boolean(detail);
  const totalActivities = modules.reduce(
    (total, module) => total + (module.activities?.length ?? 0),
    0,
  );
  const unitAudio = detail ? countAudioTracks(detail).total : 0;

  return `<div class="page page--unit" style="${style}">
    <section class="unit-hero">
      <div class="container">
        ${breadcrumbs([
          { label: '全部教材', href: '#/' },
          { label: `Aula ${book.number}`, href: `#/libro/${book.id}` },
          { label: `Unidad ${unit.number}` },
        ])}
        <div class="unit-mobilebar">
          <button class="btn btn--line btn--small" type="button" data-open-toc>${icon('menu', { size: 17 })}<span>本册目录</span></button>
          <a class="unit-mobilebar__back" href="#/libro/${book.id}">${icon('arrow-left', { size: 16 })} 返回 Aula ${book.number}</a>
        </div>
        <div class="unit-hero__grid">
          <div class="unit-hero__num" aria-hidden="true">${pad2(unit.number)}</div>
          <div class="unit-hero__copy">
            <p class="unit-hero__meta"><span>UNIDAD ${unit.number}</span><i></i><span>AULA ${book.number} · ${escapeHtml(book.level)}</span><i></i><span>PÁGS. ${escapeHtml(unit.pages)}</span>${isComplete ? `<i></i><span class="unit-hero__done">${icon('check', { size: 13 })}<span>内容已补全</span></span>` : ''}</p>
            <h1 lang="es">${escapeHtml(unit.title)}</h1>
            <p class="unit-hero__zh">${escapeHtml(unit.titleZh)}</p>
            <div class="unit-hero__goal">
              <span class="unit-hero__goal-label">本课任务</span>
              <div><p lang="es">${escapeHtml(unit.goal)}</p><span>${escapeHtml(unit.goalZh)}</span></div>
            </div>
            <ul class="unit-hero__pills" aria-label="本课概况">
              ${
                isComplete
                  ? `<li>${book.units.length} 课连续目录</li><li>${modules.length} 个原书栏目</li><li>${totalActivities} 项活动</li><li>${stats.total} 条互动内容</li><li>${unitAudio} 条音频</li>`
                  : `<li>${book.units.length} 课连续目录</li><li>${modules.length} 个学习模块</li><li data-unit-blocks-label>${stats.total} 个内容块</li>`
              }
            </ul>
          </div>
        </div>
      </div>
    </section>

    <div class="container unit-layout">
      <div class="unit-main">
        <section class="unit-block" aria-labelledby="path-title">
          <header class="block-heading">
            <div><p class="kicker">RUTA DE APRENDIZAJE</p><h2 id="path-title">${isComplete ? '按原书栏目，逐项展开' : '沿着模块，逐步展开'}</h2></div>
            <p>${isComplete ? '栏目顺序、活动编号与音频归属均对应 Aula 1 原书。点击栏目标签切换；插图与题目在网页中重新排版，以点击、选择、填空和自测等方式完成互动。' : '每个模块都是一个内容插槽。现在它们还是干净的画布，加入内容后会自动切换成学习视图。'}</p>
          </header>
          <div class="learning-shell">
            <div class="module-tabs" role="tablist" aria-label="选择学习模块">
              ${modules
                .map((module, index) => {
                  const count = isComplete
                    ? (module.activities?.length ?? 0)
                    : (stats.counts[module.id] ?? 0);
                  const isActive = module.id === activeModule;
                  return `<button class="module-tab${isActive ? ' is-active' : ''}" id="tab-${module.id}" type="button" role="tab" aria-selected="${isActive}" aria-controls="panel-${module.id}" tabindex="${isActive ? '0' : '-1'}" data-module-tab="${module.id}">
                    <span class="module-tab__index">${pad2(index + 1)}</span>
                    <span class="module-tab__label"><strong lang="es">${escapeHtml(module.title)}</strong><small>${escapeHtml(module.zh)}</small></span>
                    <span class="module-tab__count${count > 0 ? ' is-filled' : ''}" aria-label="${count} ${isComplete ? '项原书活动' : '个内容块'}">${count}</span>
                  </button>`;
                })
                .join('')}
            </div>
            <div class="module-panels">
              ${modules
                .map((module, index) =>
                  modulePanel({
                    book,
                    unit,
                    module,
                    moduleIndex: index,
                    blocks: content.modules[module.id] ?? [],
                    active: module.id === activeModule,
                    context: `${book.id}-${unit.id}-${module.id}`,
                  }),
                )
                .join('')}
            </div>
          </div>
        </section>

        ${unitResourcesTemplate(unit, isComplete)}

        ${
          detail?.extraAudio?.length
            ? `<section class="unit-block extra-audio" aria-labelledby="extra-audio-title">
                <header class="block-heading">
                  <div><p class="kicker">MÁS EJERCICIOS</p><h2 id="extra-audio-title">更多练习音频</h2></div>
                  <p>来自本册附录「Más ejercicios」中与本单元对应的听力。它们不属于正文栏目，按原书练习编号单独列在这里，方便学完后加练。</p>
                </header>
                <div class="extra-audio__box">
                  <div class="extra-audio__audio">
                    <p class="extra-audio__audio-label"><span>配套听力</span><small>AUDIOS · MÁS EJERCICIOS</small></p>
                    ${extraAudioTemplate(detail)}
                  </div>
                </div>
              </section>`
            : ''
        }

        <nav class="lesson-nav" aria-label="课次翻页">
          ${neighbors.previous ? lessonCard(neighbors.previous, 'prev') : `<div class="lesson-card lesson-card--disabled lesson-card--prev"><span class="lesson-card__dir">${icon('arrow-left', { size: 17 })} 上一课</span><strong>这里是全套课程的第一课</strong><span>从 Aula 1 的导入单元开始。</span></div>`}
          ${neighbors.next ? lessonCard(neighbors.next, 'next') : `<div class="lesson-card lesson-card--disabled lesson-card--next"><span class="lesson-card__dir">下一课 ${icon('arrow-right', { size: 17 })}</span><strong>这里是全套课程的最后一课</strong><span>恭喜走完整条 A1 → B2.2 路线。</span></div>`}
        </nav>
      </div>

      <aside class="unit-aside" aria-label="本册目录">
        <div class="unit-aside__sticky">
          <a class="unit-aside__book" href="#/libro/${book.id}">
            <span class="unit-aside__badge" style="background:${book.cover.heroBg};">AULA ${book.number}</span>
            <span><strong>${escapeHtml(book.level)} · ${escapeHtml(book.levelName)}</strong><small>${book.units.length} 个课次 · 返回本册首页</small></span>
          </a>
          <div class="unit-aside__heading"><span>本册目录</span><small>ÍNDICE</small></div>
          ${unitTocList(book, unit.number)}
          <div class="unit-aside__foot">
            <span><i style="background:${unit.color}"></i> 当前课次</span>
            <span>${book.units.length} 课</span>
          </div>
        </div>
      </aside>
    </div>
  </div>`;
}

/* ------------------------------------------------------------------------- */
/* 全册地图                                                                   */
/* ------------------------------------------------------------------------- */

export function mapPage() {
  return `<div class="page page--map">
    <section class="map-hero">
      <div class="container">
        <p class="kicker">MAPA COMPLETO</p>
        <h1>六册，四十七个课次，<br>一张走得通的地图。</h1>
        <p class="map-hero__lead">这里可以同时看到整套教材的骨架：每一册的级别、每一个课次的标题与页码。想直接从某一课开始，点进去即可。</p>
        <nav class="map-jump" aria-label="快速跳转到教材">
          ${BOOKS.map(
            (book) => `<a class="map-jump__item" href="#/mapa" data-map-jump="${book.id}" style="--c:${book.cover.bg};--cn:${book.cover.number};">
              <span class="map-jump__num">${pad2(book.number)}</span>
              <span><strong>${escapeHtml(book.level)}</strong><small>Aula ${book.number} · ${book.units.length} 课</small></span>
            </a>`,
          ).join('')}
        </nav>
      </div>
    </section>

    <div class="container map-books">
      ${BOOKS.map(
        (book) => `<section class="map-book" id="libro-${book.id}" style="--c:${book.cover.heroBg};--cover-bg:${book.cover.bg};">
          <header class="map-book__head">
            <div class="map-book__cover">${coverTemplate(book, 'cover--map')}</div>
            <div class="map-book__copy">
              <p class="eyebrow">LIBRO ${pad2(book.number)} · ${escapeHtml(book.levelName)}</p>
              <h2>AULA ${book.number}<span>${escapeHtml(book.level)}</span></h2>
              <p>${escapeHtml(book.description)}</p>
              <a class="text-link text-link--ink" href="#/libro/${book.id}"><span>进入本册首页</span>${icon('arrow-right', { size: 18 })}</a>
            </div>
            <div class="map-book__count"><strong>${book.units.length}</strong><span>个课次<br>${book.units[0].number}–${book.units[book.units.length - 1].number}</span></div>
          </header>
          <div class="map-units">
            ${book.units
              .map((unit) => {
                const ink = readableInk(unit.color, PAPER, 4.6);
                return `<a class="map-unit" href="#/libro/${book.id}/${unit.id}" style="--u:${unit.color};--uink:${ink};">
                  <span class="map-unit__num">${pad2(unit.number)}</span>
                  <span class="map-unit__text"><strong lang="es">${escapeHtml(unit.title)}</strong><small>${escapeHtml(unit.titleZh)}</small></span>
                  <span class="map-unit__pages">P. ${escapeHtml(unit.pages)}</span>
                  ${icon('chevron-right', { size: 17, className: 'map-unit__arrow' })}
                </a>`;
              })
              .join('')}
          </div>
        </section>`,
      ).join('')}
    </div>
  </div>`;
}

/* ------------------------------------------------------------------------- */
/* 内容维护指南                                                               */
/* ------------------------------------------------------------------------- */

function codeBlock(code) {
  return `<pre class="code-block"><code>${escapeHtml(code)}</code></pre>`;
}

const blockExamples = [
  {
    name: 'text',
    zh: '文本块',
    use: '段落与小标题，适合讲解、导入与补充说明。',
    code: `{
  "type": "text",
  "title": "可选的小标题",
  "paragraphs": ["第一段文字。", "第二段文字。"],
  "bullets": ["也可以加要点列表"]
}`,
  },
  {
    name: 'callout',
    zh: '提示卡',
    use: 'note / tip / culture 三种语气，用来放提醒、技巧或文化注记。',
    code: `{
  "type": "callout",
  "tone": "tip",
  "title": "小提示",
  "body": "支持 **粗体** 与 _斜体_。"
}`,
  },
  {
    name: 'vocabulary',
    zh: '词汇卡',
    use: '每张卡片一个词条，可附例句。',
    code: `{
  "type": "vocabulary",
  "title": "词汇卡",
  "items": [
    {
      "term": "la palabra",
      "translation": "词语",
      "example": "Une frase de ejemplo."
    }
  ]
}`,
  },
  {
    name: 'grammar',
    zh: '语法表',
    use: '用变格表、对照表或例句组讲解语法。',
    code: `{
  "type": "grammar",
  "title": "语法表",
  "head": ["人称", "变位"],
  "rows": [["yo", "hablo"], ["tú", "hablas"]],
  "examples": [
    { "sentence": "Hablo español.", "note": "例句说明（可选）" }
  ]
}`,
  },
  {
    name: 'quiz',
    zh: '单项选择题',
    use: '提供即时判断与反馈，answer 从 0 开始计数。',
    code: `{
  "type": "quiz",
  "question": "¿Cómo estás?",
  "options": ["Muy bien, gracias.", "Hasta luego."],
  "answer": 0,
  "explanation": "回答问候用 Muy bien, gracias."
}`,
  },
  {
    name: 'links',
    zh: '链接列表',
    use: '补充外部阅读、音频或参考资源，链接需含 https://。',
    code: `{
  "type": "links",
  "title": "延伸学习",
  "items": [
    { "label": "资源名称", "url": "https://example.com", "note": "可选说明" }
  ]
}`,
  },
];

export function guidePage() {
  return `<div class="page page--guide">
    <section class="guide-hero">
      <div class="container guide-hero__inner">
        <p class="kicker">PARA MANTENER EL SITIO</p>
        <h1>一课一课，<br>把内容放进来。</h1>
        <p>不需要构建工具，也不需要改页面模板。每一课对应一个 JSON 文件；把内容块放进对应模块，刷新页面就能看到。</p>
        ${breadcrumbs([{ label: '全部教材', href: '#/' }, { label: '内容维护指南' }])}
      </div>
    </section>

    <div class="container guide-layout">
      <div class="guide-main">
        <section class="guide-section" aria-labelledby="guide-steps-title">
          <p class="kicker">TRES PASOS</p>
          <h2 id="guide-steps-title">补充一课内容的三步</h2>
          <ol class="guide-steps">
            <li>
              <span class="guide-steps__num">01</span>
              <div>
                <h3>找到这一课的内容文件</h3>
                <p>文件按「册 / 课次」分目录存放。例如 Aula 1 的 Unidad 1 对应：</p>
                <div class="copy-line"><code>data/content/aula-1/unidad-1.json</code><button type="button" class="copy-btn" data-copy="${escapeHtml(contentPath({ id: 'aula-1' }, { id: 'unidad-1' }))}" aria-label="复制文件路径">${icon('copy', { size: 16 })}<span>复制</span></button></div>
              </div>
            </li>
            <li>
              <span class="guide-steps__num">02</span>
              <div>
                <h3>把内容块放进对应模块的数组</h3>
                <p>每个模块已经是 <code>[]</code>。在数组里加入一个或多个内容块，按数组顺序从上到下显示。</p>
                ${codeBlock(`{
  "unit": "aula-1/unidad-1",
  "modules": {
    "empezar": [
      { "type": "text", "paragraphs": ["这里是一段导入。"] }
    ],
    "comprender": [],
    "explorar": [],
    "practicar": [],
    "viajar": []
  }
}`)}
              </div>
            </li>
            <li>
              <span class="guide-steps__num">03</span>
              <div>
                <h3>保存、刷新，然后检查</h3>
                <p>刷新正在浏览的课次即可看到内容。若改了目录数据或想检查格式，在项目目录运行：</p>
                <div class="copy-line"><code>npm run check</code><button type="button" class="copy-btn" data-copy="npm run check" aria-label="复制检查命令">${icon('copy', { size: 16 })}<span>复制</span></button></div>
                <p class="guide-note">${icon('info', { size: 16 })} 内容数组非空的模块会自动切换为学习视图；该课状态也会在教材首页更新为“n 个内容块”。</p>
              </div>
            </li>
          </ol>
        </section>

        <section class="guide-section" aria-labelledby="guide-blocks-title">
          <p class="kicker">BLOQUES DE CONTENIDO</p>
          <h2 id="guide-blocks-title">六种内容块，按需组合</h2>
          <p class="guide-lead">字符串中可以使用 <code>**粗体**</code> 与 <code>_斜体_</code>；所有普通文本都会安全转义。内容块的顺序就是页面上的阅读顺序。</p>
          <div class="block-guide-grid">
            ${blockExamples
              .map(
                (example) => `<article class="block-guide" id="bloque-${example.name}">
                  <header><span class="block-guide__type">${example.name}</span><h3>${example.zh}</h3></header>
                  <p>${example.use}</p>
                  ${codeBlock(example.code)}
                </article>`,
              )
              .join('')}
          </div>
        </section>

        <section class="guide-section" aria-labelledby="guide-new-title">
          <p class="kicker">EXTENDER EL MAPA</p>
          <h2 id="guide-new-title">要新增课次或教材？</h2>
          <p class="guide-lead">目录、页面与导航都由 <code>data/curriculum.js</code> 驱动。新增课次时，在对应教材的 <code>units</code> 数组里补上一条数据，再运行下面的命令生成空白内容文件即可，无需手改任何 HTML。</p>
          <div class="copy-line"><code>npm run content:init</code><button type="button" class="copy-btn" data-copy="npm run content:init" aria-label="复制初始化命令">${icon('copy', { size: 16 })}<span>复制</span></button></div>
          <p class="guide-lead">该命令只创建缺失的 JSON 文件，不会覆盖已经写好的内容。更多字段说明见项目根目录的 <a href="docs/guia-de-contenido.md" target="_blank" rel="noopener">内容维护手册</a>。</p>
        </section>
      </div>
    </div>
  </div>`;
}

/* ------------------------------------------------------------------------- */
/* 404                                                                        */
/* ------------------------------------------------------------------------- */

export function notFoundPage() {
  return `<div class="page page--notfound">
    <section class="notfound">
      <div class="container notfound__inner">
        <p class="notfound__code">4<span>0</span>4</p>
        <p class="kicker">ESTA PÁGINA NO ESTÁ EN EL MAPA</p>
        <h1>这一页不在课程地图里。</h1>
        <p>链接可能写错了，或者这个课次还没有被加入目录。回到书架重新选择，或打开全册地图找一找。</p>
        <div class="notfound__actions">
          <a class="btn btn--ink" href="#/"><span>回到教材书架</span>${icon('arrow-right', { size: 18 })}</a>
          <a class="btn btn--line" href="#/mapa"><span>打开全册地图</span>${icon('map', { size: 18 })}</a>
        </div>
      </div>
    </section>
  </div>`;
}
