/**
 * 内容块渲染器。
 * 当前支持：text / callout / vocabulary / grammar / quiz / links /
 * illustration / lexicon / profiles / fill / match。
 * 每个函数的输出都会进入页面的 module panel；没有内容时由页面显示占位状态。
 */

import { escapeHtml, inline, safeUrl } from './html.js';
import { icon } from './icons.js';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function titleTag(title, className = 'block-title', titleZh = '') {
  if (!title && !titleZh) return '';
  return `<h4 class="${className}">${title ? inline(title) : ''}${
    titleZh ? `<small class="block-title__zh">${inline(titleZh)}</small>` : ''
  }</h4>`;
}

function blockTitle(block, className = 'block-title') {
  return titleTag(block.title, className, block.titleZh);
}

function introHtml(text, translation = '') {
  const original = text ? `<p class="block-intro">${inline(text)}</p>` : '';
  const zh = translation
    ? `<p class="block-intro block-intro--zh"><span class="block-intro__label">中文</span>${inline(translation)}</p>`
    : '';
  return original + zh;
}

function translationBox(text) {
  if (!text) return '';
  return `<div class="block-translation">
    <span class="block-translation__label">中文对照</span>
    <p>${inline(text)}</p>
  </div>`;
}

function renderText(block) {
  const paragraphs = Array.isArray(block.paragraphs)
    ? block.paragraphs.map((text) => `<p>${inline(text)}</p>`).join('')
    : '';
  const bullets = Array.isArray(block.bullets)
    ? `<ul class="block-list">${block.bullets.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`
    : '';
  return `<article class="content-block block-text">
    ${blockTitle(block)}
    <div class="block-prose">${paragraphs}${bullets}</div>
    ${translationBox(block.translation)}
  </article>`;
}

function renderCallout(block) {
  const tone = ['note', 'tip', 'culture'].includes(block.tone) ? block.tone : 'note';
  const iconName = tone === 'culture' ? 'compass' : tone === 'tip' ? 'sparkle' : 'info';
  return `<aside class="content-block block-callout block-callout--${tone}">
    <div class="block-callout__icon">${icon(iconName, { size: 22 })}</div>
    <div>
      ${blockTitle(block, 'block-callout__title')}
      <p>${inline(block.body)}</p>
      ${translationBox(block.translation)}
    </div>
  </aside>`;
}

function renderVocabulary(block) {
  const items = block.items
    .map(
      (item) => `<article class="vocab-card">
        <div class="vocab-card__head">
          <strong lang="es">${inline(item.term)}</strong>
          <span>${inline(item.translation)}</span>
        </div>
        ${item.example ? `<p class="vocab-card__example">${inline(item.example)}</p>` : ''}
        ${item.exampleZh ? `<p class="vocab-card__example-zh">${inline(item.exampleZh)}</p>` : ''}
      </article>`,
    )
    .join('');
  return `<article class="content-block block-vocabulary">
    ${blockTitle(block)}
    <div class="vocab-grid">${items}</div>
  </article>`;
}

function renderGrammar(block) {
  const paragraphs = Array.isArray(block.paragraphs)
    ? `<div class="block-prose">${block.paragraphs.map((text) => `<p>${inline(text)}</p>`).join('')}</div>`
    : '';
  const bullets = Array.isArray(block.bullets) && block.bullets.length
    ? `<ul class="block-list">${block.bullets.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`
    : '';

  let table = '';
  if (Array.isArray(block.rows) && block.rows.length) {
    const columns = Math.max(
      Array.isArray(block.head) ? block.head.length : 0,
      ...block.rows.map((row) => (Array.isArray(row) ? row.length : 0)),
    );
    const head = Array.isArray(block.head)
      ? `<thead><tr>${block.head.map((cell) => `<th scope="col">${inline(cell)}</th>`).join('')}</tr></thead>`
      : '';
    const rows = block.rows
      .map(
        (row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join('')}</tr>`,
      )
      .join('');
    table = `<div class="grammar-table-wrap"><table class="grammar-table${columns >= 4 ? ' grammar-table--wide' : ''}">${head}<tbody>${rows}</tbody></table></div>`;
  }

  const examples = Array.isArray(block.examples) && block.examples.length
    ? `<div class="grammar-examples">
        ${block.examples
          .map(
            (example) => `<div class="grammar-example">
              <p lang="es">${inline(example.sentence)}</p>
              ${example.translation ? `<span class="grammar-example__translation">${inline(example.translation)}</span>` : ''}
              ${example.note ? `<span>${inline(example.note)}</span>` : ''}
            </div>`,
          )
          .join('')}
      </div>`
    : '';

  return `<article class="content-block block-grammar">
    ${blockTitle(block)}
    ${paragraphs}
    ${bullets}
    ${table}
    ${examples}
  </article>`;
}

function renderQuiz(block, id) {
  const options = block.options
    .map(
      (option, index) => {
        const optionZh = Array.isArray(block.optionsZh) ? block.optionsZh[index] : '';
        return `<label class="quiz-option">
        <input type="radio" name="${escapeHtml(id)}" value="${index}" data-quiz-option>
        <span class="quiz-option__letter">${LETTERS[index] ?? index + 1}</span>
        <span class="quiz-option__text">${inline(option)}${optionZh ? `<small class="quiz-option__zh">${inline(optionZh)}</small>` : ''}</span>
        <span class="quiz-option__mark" aria-hidden="true"></span>
      </label>`;
      },
    )
    .join('');

  return `<article class="content-block block-quiz" data-quiz data-answer="${Number(block.answer)}" data-explanation="${escapeHtml(block.explanation ?? '')}">
    <div class="block-quiz__head">
      <span class="block-eyebrow">${icon('sparkle', { size: 15 })} COMPRUEBA · 自测</span>
      ${blockTitle(block)}
    </div>
    <div class="block-quiz__prompt">
      <p class="block-quiz__question">${inline(block.question)}</p>
      ${block.questionZh ? `<p class="block-quiz__question-zh">${inline(block.questionZh)}</p>` : ''}
    </div>
    <div class="quiz-options" role="radiogroup" aria-label="${escapeHtml(block.title || '单项选择')}">${options}</div>
    <div class="block-quiz__actions">
      <button class="btn btn--small btn--ink" type="button" data-quiz-check>检查答案</button>
      <span class="block-quiz__feedback" role="status" aria-live="polite"></span>
    </div>
    <p class="block-quiz__explanation" hidden></p>
  </article>`;
}

function renderLinks(block) {
  const items = block.items
    .map((item) => {
      const url = safeUrl(item.url);
      const external = /^https?:/i.test(url);
      return `<li>
        <a href="${escapeHtml(url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>
          <span>
            <strong>${inline(item.label)}</strong>
            ${item.note ? `<small>${inline(item.note)}</small>` : ''}
          </span>
          ${icon(external ? 'external' : 'arrow-right', { size: 18 })}
        </a>
      </li>`;
    })
    .join('');
  return `<article class="content-block block-links">
    ${blockTitle(block)}
    <ul class="block-links">${items}</ul>
  </article>`;
}

function renderIllustration(block) {
  const columns = [1, 2, 3, 4].includes(Number(block.columns)) ? Number(block.columns) : 3;
  const variant = ['masonry', 'cards', 'figures'].includes(block.variant)
    ? block.variant
    : 'masonry';
  const items = Array.isArray(block.items) ? block.items : [];
  return `<article class="content-block block-illustration">
    ${blockTitle(block)}
    ${introHtml(block.intro, block.introZh)}
    <div class="illustration-grid illustration-grid--${variant}" style="--cols:${columns}">
      ${items
        .map(
          (item) => `<figure class="illustration-figure">
            <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt ?? '')}" loading="lazy" decoding="async">
            ${
              item.caption || item.captionZh
                ? `<figcaption>${item.caption ? `<span>${inline(item.caption)}</span>` : ''}${item.captionZh ? `<span class="illustration-caption__zh">${inline(item.captionZh)}</span>` : ''}</figcaption>`
                : ''
            }
          </figure>`,
        )
        .join('')}
    </div>
  </article>`;
}

function renderLexicon(block) {
  const items = Array.isArray(block.items) ? block.items : [];
  return `<article class="content-block block-lexicon" data-lexicon>
    ${blockTitle(block)}
    ${introHtml(block.instructions, block.instructionsZh)}
    <div class="lexicon-grid">
      ${items
        .map(
          (item) => `<button class="lexicon-item" type="button" data-lexicon-item aria-pressed="false">
            <span class="lexicon-item__term" lang="es">${inline(item.term)}</span>
            <span class="lexicon-item__translation">${inline(item.translation)}</span>
          </button>`,
        )
        .join('')}
    </div>
    <div class="block-actions">
      <button class="task-btn task-btn--primary" type="button" data-lexicon-toggle data-show="显示全部词义" data-hide="隐藏全部词义">显示全部词义</button>
      <button class="task-btn" type="button" data-lexicon-reset>重置</button>
    </div>
  </article>`;
}

function renderProfiles(block) {
  const items = Array.isArray(block.items) ? block.items : [];
  return `<article class="content-block block-profiles">
    ${blockTitle(block)}
    ${introHtml(block.intro, block.introZh)}
    <div class="profile-grid">
      ${items
        .map(
          (item) => `<article class="profile-card">
            ${item.image ? `<div class="profile-card__photo"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.imageAlt ?? item.name ?? '')}" loading="lazy" decoding="async"></div>` : ''}
            <div class="profile-card__body">
              <h5>${inline(item.name ?? '')}</h5>
              ${item.text ? `<p class="profile-card__text" lang="es">${inline(item.text)}</p>` : ''}
              ${item.translation ? `<p class="profile-card__translation">${inline(item.translation)}</p>` : ''}
              ${item.meta?.length ? `<ul class="profile-card__meta">${item.meta.map((entry) => `<li>${inline(entry)}</li>`).join('')}</ul>` : ''}
            </div>
          </article>`,
        )
        .join('')}
    </div>
  </article>`;
}

function renderFill(block, id) {
  const items = Array.isArray(block.items) ? block.items : [];
  return `<article class="content-block block-fill" data-fill id="${escapeHtml(id)}">
    ${blockTitle(block)}
    ${introHtml(block.instructions, block.instructionsZh)}
    <div class="fill-list">
      ${items
        .map((item, index) => {
          const answers = Array.isArray(item.answers) ? item.answers : [];
          return `<label class="fill-row">
            <span class="fill-row__prompt">${inline(item.prompt ?? '')}${item.promptZh ? `<small class="fill-row__prompt-zh">${inline(item.promptZh)}</small>` : ''}</span>
            <span class="fill-row__field">
              <input class="fill-input" type="text" data-fill-input data-answers="${escapeHtml(JSON.stringify(answers))}" placeholder="${escapeHtml(item.placeholder ?? '…')}" aria-label="${escapeHtml(item.label ?? item.promptZh ?? item.prompt ?? '答案')}" autocomplete="off" spellcheck="false">
              <span class="fill-row__mark" aria-hidden="true"></span>
            </span>
          </label>`;
        })
        .join('')}
    </div>
    <div class="block-actions">
      <button class="task-btn task-btn--primary" type="button" data-fill-check>检查填空</button>
      <button class="task-btn" type="button" data-fill-solve>显示答案</button>
      <button class="task-btn" type="button" data-fill-reset>重做</button>
      <span class="task-feedback" data-fill-feedback role="status" aria-live="polite"></span>
    </div>
  </article>`;
}

function renderMatch(block) {
  const options = [...new Set(Array.isArray(block.options) ? block.options : [])];
  const prompts = Array.isArray(block.prompts) ? block.prompts : [];
  const optionHtml = options
    .map((option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`)
    .join('');
  return `<article class="content-block block-match" data-match>
    ${blockTitle(block)}
    ${introHtml(block.instructions, block.instructionsZh)}
    <div class="match-list">
      ${prompts
        .map(
          (prompt, index) => `<div class="match-row" data-match-row>
            <span class="match-row__prompt">
              ${prompt.image ? `<img class="match-row__image" src="${escapeHtml(prompt.image)}" alt="${escapeHtml(prompt.imageAlt ?? '')}" loading="lazy" decoding="async">` : ''}
              <span>${inline(prompt.label ?? '')}</span>
            </span>
            <span class="match-row__control">
              <select class="match-select" data-match-select data-answer="${escapeHtml(prompt.answer ?? '')}" aria-label="${escapeHtml(prompt.selectLabel ?? `第 ${index + 1} 题答案`)}">
                <option value="">请选择…</option>
                ${optionHtml}
              </select>
            </span>
            <span class="match-row__mark" aria-hidden="true"></span>
          </div>`,
        )
        .join('')}
    </div>
    <div class="block-actions">
      <button class="task-btn task-btn--primary" type="button" data-match-check>检查配对</button>
      <button class="task-btn" type="button" data-match-solve>显示答案</button>
      <button class="task-btn" type="button" data-match-reset>重做</button>
      <span class="task-feedback" data-match-feedback role="status" aria-live="polite"></span>
    </div>
  </article>`;
}

export function renderBlocks(blocks, context = 'blocks') {
  if (!Array.isArray(blocks) || blocks.length === 0) return '';

  const html = blocks
    .map((block, index) => {
      if (!block || typeof block !== 'object') return '';
      const id = `${context}-quiz-${index}`;
      switch (block.type) {
        case 'text':
          return renderText(block);
        case 'callout':
          return renderCallout(block);
        case 'vocabulary':
          return renderVocabulary(block);
        case 'grammar':
          return renderGrammar(block);
        case 'quiz':
          return renderQuiz(block, id);
        case 'links':
          return renderLinks(block);
        case 'illustration':
          return renderIllustration(block);
        case 'lexicon':
          return renderLexicon(block);
        case 'profiles':
          return renderProfiles(block);
        case 'fill':
          return renderFill(block, id);
        case 'match':
          return renderMatch(block);
        default:
          return `<aside class="content-block block-callout block-callout--note">
            <div class="block-callout__icon">${icon('info', { size: 22 })}</div>
            <div><h4 class="block-callout__title">未识别的内容块</h4><p>类型：${escapeHtml(block.type)}</p></div>
          </aside>`;
      }
    })
    .join('');

  return `<div class="content-blocks">${html}</div>`;
}
