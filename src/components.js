/** 品牌视觉组件：风格化封面、椅子场景、小标签等。 */

import { escapeHtml } from './html.js';
import { icon } from './icons.js';

function chair() {
  return `
    <g class="chair">
      <path class="chair__leg" d="M36 145 26 226M126 132 112 214"/>
      <path class="chair__back" d="M28 30Q24 22 33 20L94 8Q104 6 106 16L121 82Q123 93 112 95L45 107Q35 109 32 99Z"/>
      <path class="chair__glint" d="M41 36 94 25"/>
      <path class="chair__leg" d="M45 161 39 231M141 143 149 214"/>
      <path class="chair__seat" d="M24 125 126 106Q139 104 142 116L147 132Q149 142 138 145L53 163Q42 165 38 155L21 139Q17 130 24 125Z"/>
      <path class="chair__glint chair__glint--seat" d="M35 131 132 113"/>
    </g>`;
}

function chairScene() {
  const placements = [
    [-12, 66, -10, 0.92],
    [66, 32, -6, 0.96],
    [148, 19, -2, 1.02],
    [240, 27, 3, 1],
    [326, 46, 7, 1.06],
  ];
  return `<svg class="cover__chairs" viewBox="0 0 560 250" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
    ${placements
      .map(
        ([x, y, rotate, scale]) =>
          `<g transform="translate(${x} ${y}) rotate(${rotate} 72 120) scale(${scale})">${chair()}</g>`,
      )
      .join('')}
  </svg>`;
}

/**
 * 原创 CSS/SVG 封面示意图：只借鉴原书的配色、字重与椅子母题，
 * 不使用任何教材扫描件。
 */
export function coverTemplate(book, extraClass = '') {
  const c = book.cover;
  return `<div class="cover ${extraClass}" style="--cover-bg:${c.bg};--cover-number:${c.number};--chair-fill:${c.chair};--chair-hi:${c.chairHi};--cover-band:${c.band};" aria-hidden="true">
    <span class="cover__sheen"></span>
    <div class="cover__top">
      <span class="cover__aula">AULA</span>
      <span class="cover__number">${book.number}${c.levelUnderNumber ? `<small>${escapeHtml(book.level)}</small>` : ''}</span>
    </div>
    <div class="cover__band">
      <div class="cover__band-text"><span>CURSO DE ESPAÑOL</span><span>NUEVA EDICIÓN</span></div>
      <span class="cover__seal">${escapeHtml(book.level)}</span>
    </div>
    ${chairScene()}
  </div>`;
}

export function breadcrumbs(items) {
  const lastIndex = items.length - 1;
  return `<nav class="crumbs" aria-label="面包屑导航">
    <ol>
      ${items
        .map((item, index) => {
          if (index === lastIndex) {
            return `<li aria-current="page"><span>${escapeHtml(item.label)}</span></li>`;
          }
          return `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`;
        })
        .join('')}
    </ol>
  </nav>`;
}

export function pillButton(href, label, { variant = 'ink', iconName = 'arrow-right' } = {}) {
  const classNames = ['btn', `btn--${variant}`].join(' ');
  return `<a class="${classNames}" href="${escapeHtml(href)}"><span>${escapeHtml(label)}</span>${icon(iconName, { size: 18 })}</a>`;
}

export function textLink(href, label, { external = false, iconName = 'arrow-right' } = {}) {
  return `<a class="text-link" href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>
    <span>${escapeHtml(label)}</span>${icon(iconName, { size: 17 })}
  </a>`;
}
