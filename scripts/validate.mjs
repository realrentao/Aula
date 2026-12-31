#!/usr/bin/env node
/**
 * 静态校验：目录数据、47 个内容 JSON 与内容块格式。
 * 运行：npm run check
 */
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALL_UNITS,
  BOOKS,
  MODULE_SETS,
  RESOURCE_GROUPS,
  TOTAL_UNITS,
  contentPath,
  getUnit,
  modulesForUnit,
} from '../data/curriculum.js';
import {
  AULA1_DETAILS,
  countAudioTracks,
  countSectionActivities,
} from '../data/aula1-detail.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const notes = [];
const blockTypes = new Set([
  'text',
  'callout',
  'vocabulary',
  'grammar',
  'quiz',
  'links',
  'illustration',
  'lexicon',
  'profiles',
  'fill',
  'match',
]);
const illustrationFiles = new Set();

const fail = (message) => errors.push(message);
const isString = (value) => typeof value === 'string' && value.trim().length > 0;
const isStringArray = (value) =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

if (BOOKS.length !== 6) fail(`应有 6 册教材，实际为 ${BOOKS.length} 册。`);
if (TOTAL_UNITS !== 47) fail(`应有 47 个课次，实际为 ${TOTAL_UNITS} 个。`);

const bookIds = new Set();
const unitKeys = new Set();

for (const [bookIndex, book] of BOOKS.entries()) {
  if (bookIds.has(book.id)) fail(`教材 id 重复：${book.id}`);
  bookIds.add(book.id);

  if (book.number !== bookIndex + 1) {
    fail(`${book.id} 的册号应为 ${bookIndex + 1}，实际为 ${book.number}。`);
  }
  for (const field of ['id', 'level', 'levelName', 'title', 'description', 'tagline']) {
    if (!isString(book[field])) fail(`${book.id} 缺少字段 ${field}。`);
  }
  if (!book.cover?.bg || !book.cover?.heroBg) fail(`${book.id} 缺少封面配色。`);
  if (!book.units?.length) fail(`${book.id} 没有课次。`);

  const unitNumbers = new Set();
  for (const unit of book.units) {
    const label = `${book.title} · Unidad ${unit.number}`;
    const key = `${book.id}/${unit.id}`;
    if (unitKeys.has(key)) fail(`课次重复：${key}`);
    unitKeys.add(key);
    if (unitNumbers.has(unit.number)) fail(`${book.title} 的课次编号重复：${unit.number}。`);
    unitNumbers.add(unit.number);

    if (!Number.isInteger(unit.number) || unit.number < 0) fail(`${label} 课次编号无效。`);
    for (const field of ['id', 'title', 'titleZh', 'goal', 'goalZh', 'pages', 'color']) {
      if (!isString(unit[field])) fail(`${label} 缺少字段 ${field}。`);
    }
    if (!Number.isInteger(unit.startPage) || !Number.isInteger(unit.endPage)) {
      fail(`${label} 起止页码必须是整数。`);
    } else if (unit.endPage < unit.startPage) {
      fail(`${label} 结束页不能小于开始页。`);
    }
    if (!modulesForUnit(book, unit).length) fail(`${label} 没有学习模块。`);

    if (unit.resources === null || unit.resources === undefined) {
      if (unit.moduleSet !== 'starter') fail(`${label} 只有 starter 导入单元可以不列目录资源。`);
    } else {
      for (const group of RESOURCE_GROUPS) {
        const list = unit.resources[group.key];
        if (!isStringArray(list) || list.length === 0) {
          fail(`${label} 的 ${group.key} 应为非空字符串数组。`);
        }
      }
    }
  }

  const orderedUnits = [...book.units].sort((a, b) => a.startPage - b.startPage);
  for (let index = 1; index < orderedUnits.length; index += 1) {
    const previousUnit = orderedUnits[index - 1];
    const currentUnit = orderedUnits[index];
    if (currentUnit.startPage <= previousUnit.endPage) {
      fail(
        `${book.title} 中 Unidad ${previousUnit.number} 与 Unidad ${currentUnit.number} 的页码发生重叠。`,
      );
    }
  }
}

/* ------------------------------------------------------------------------- */
/* 第一册：原书栏目、活动编号、音频与文件完整性                                  */
/* ------------------------------------------------------------------------- */

const aula1Book = BOOKS.find((book) => book.id === 'aula-1');
const expectedSections = [
  'empezar',
  'comprender',
  'explorar',
  'practicar',
  'viajar',
];
const coreTracks = [];
const extraTracks = [];
let totalAula1Activities = 0;

if (!aula1Book) {
  fail('找不到 Aula 1 教材数据。');
} else {
  for (let unitNumber = 0; unitNumber <= 9; unitNumber += 1) {
    const detail = AULA1_DETAILS[unitNumber];
    const unit = getUnit(aula1Book, unitNumber);
    const label = `Aula 1 · Unidad ${unitNumber}`;
    if (!detail || !unit) {
      fail(`${label} 缺少原书栏目数据（aula1-detail.js）。`);
      continue;
    }

    const sectionIds = detail.sections.map((section) => section.id);
    const wantedSections = unitNumber === 0 ? ['en-el-aula'] : expectedSections;
    if (sectionIds.join('|') !== wantedSections.join('|')) {
      fail(`${label} 栏目顺序应为 ${wantedSections.join(' → ')}，实际为 ${sectionIds.join(' → ')}。`);
    }

    let expectedActivity = 1;
    let previousPageEnd = unit.startPage - 1;
    for (const section of detail.sections) {
      const sectionLabel = `${label} · ${section.id}`;
      for (const field of ['title', 'zh', 'desc']) {
        if (!isString(section[field])) fail(`${sectionLabel} 缺少字段 ${field}。`);
      }
      const pages = /^(\d+)–(\d+)$/.exec(section.pages ?? '');
      if (!pages) {
        fail(`${sectionLabel} 的页码格式应类似 14–17。`);
      } else {
        const startPage = Number(pages[1]);
        const endPage = Number(pages[2]);
        if (startPage !== previousPageEnd + 1 || endPage < startPage || endPage > unit.endPage) {
          fail(`${sectionLabel} 的页码范围 ${section.pages} 与原书连续页码不一致。`);
        }
        previousPageEnd = endPage;
      }
      if (!Array.isArray(section.activities) || section.activities.length === 0) {
        fail(`${sectionLabel} 至少应有一项原书活动。`);
        continue;
      }
      for (const item of section.activities) {
        if (item.number !== expectedActivity) {
          fail(`${sectionLabel} 活动编号应为 ${expectedActivity}，实际为 ${item.number}。`);
        }
        expectedActivity += 1;
        if (!isString(item.title) || !isString(item.zh)) {
          fail(`${sectionLabel} 活动 ${item.number} 缺少双语标题。`);
        }
        if (!Array.isArray(item.audio)) {
          fail(`${sectionLabel} 活动 ${item.number} 的 audio 应为数组。`);
        } else {
          for (const track of item.audio) {
            if (!Number.isInteger(track.track) || track.track < 1 || track.track > 65) {
              fail(`${sectionLabel} 活动 ${item.number} 的课文音频编号超出 1–65：${track.track}。`);
            }
            if (!isString(track.label)) fail(`${sectionLabel} 活动 ${item.number} 的音频缺少练习标签。`);
            coreTracks.push(track.track);
          }
        }
      }
    }
    totalAula1Activities += countSectionActivities(detail);
    if (previousPageEnd !== unit.endPage) {
      fail(`${label} 的栏目结束页 ${previousPageEnd} 应等于单元结束页 ${unit.endPage}。`);
    }

    const extra = detail.extraAudio;
    if (!Array.isArray(extra)) {
      fail(`${label} 的 extraAudio 应为数组（没有时可写 []）。`);
    } else {
      for (const group of extra) {
        if (!isString(group.exercise)) fail(`${label} 的 Más ejercicios 条目缺少练习编号。`);
        if (!Array.isArray(group.tracks) || group.tracks.length === 0) {
          fail(`${label} 的 Más ejercicios 练习 ${group.exercise} 缺少音频编号。`);
          continue;
        }
        for (const track of group.tracks) {
          if (!Number.isInteger(track) || track < 66 || track > 89) {
            fail(`${label} 的拓展音频编号超出 66–89：${track}。`);
          }
          extraTracks.push(track);
        }
      }
    }

  }
}

const expectedCore = Array.from({ length: 65 }, (_, index) => index + 1);
const expectedExtra = Array.from({ length: 24 }, (_, index) => index + 66);
const sameNumbers = (actual, expected) =>
  actual.length === expected.length && [...actual].sort((a, b) => a - b).every((value, index) => value === expected[index]);

if (!sameNumbers(coreTracks, expectedCore)) {
  fail(`第一册课文音频应完整覆盖 1–65，各出现一次；实际为 ${[...coreTracks].sort((a, b) => a - b).join(', ')}。`);
}
if (!sameNumbers(extraTracks, expectedExtra)) {
  fail(`第一册 Más ejercicios 音频应完整覆盖 66–89，各出现一次；实际为 ${[...extraTracks].sort((a, b) => a - b).join(', ')}。`);
}

for (const track of [...expectedCore, ...expectedExtra]) {
  const relative = `assets/audio/aula-1/track-${String(track).padStart(2, '0')}.mp3`;
  try {
    const info = await stat(path.join(root, relative));
    if (!info.isFile() || info.size < 1024) fail(`音频文件为空或异常：${relative}。`);
  } catch {
    fail(`缺少音频文件：${relative}。`);
  }
}

const aula1AudioCount = aula1Book
  ? Object.values(AULA1_DETAILS).reduce(
      (totals, detail) => {
        const counts = countAudioTracks(detail);
        totals.core += counts.core;
        totals.extra += counts.extra;
        totals.total += counts.total;
        return totals;
      },
      { core: 0, extra: 0, total: 0 },
    )
  : { core: 0, extra: 0, total: 0 };

function checkStringList(value, label, required = false) {
  if (value === undefined) {
    if (required) fail(`${label} 缺少必填项。`);
    return;
  }
  if (!isStringArray(value)) fail(`${label} 应为字符串数组。`);
}

function validateBlock(block, label) {
  if (!block || typeof block !== 'object' || Array.isArray(block)) {
    fail(`${label} 应为对象。`);
    return;
  }
  if (!blockTypes.has(block.type)) {
    fail(`${label} 使用了未知类型 "${block.type}"，可用类型：${[...blockTypes].join(', ')}。`);
    return;
  }

  if (block.title !== undefined && typeof block.title !== 'string') {
    fail(`${label}.title 应为字符串。`);
  }
  if (block.titleZh !== undefined && typeof block.titleZh !== 'string') {
    fail(`${label}.titleZh 应为字符串。`);
  }

  switch (block.type) {
    case 'text':
      if (block.paragraphs === undefined && block.bullets === undefined) {
        fail(`${label} 的 text 块至少需要 paragraphs 或 bullets。`);
      }
      checkStringList(block.paragraphs, `${label}.paragraphs`);
      checkStringList(block.bullets, `${label}.bullets`);
      if (block.translation !== undefined && typeof block.translation !== 'string') {
        fail(`${label}.translation 应为字符串。`);
      }
      break;
    case 'callout':
      if (!isString(block.body)) fail(`${label}.body 不能为空。`);
      if (block.tone !== undefined && !['note', 'tip', 'culture'].includes(block.tone)) {
        fail(`${label}.tone 只能是 note、tip 或 culture。`);
      }
      if (block.translation !== undefined && typeof block.translation !== 'string') {
        fail(`${label}.translation 应为字符串。`);
      }
      break;
    case 'vocabulary':
      if (!Array.isArray(block.items) || block.items.length === 0) {
        fail(`${label}.items 应为非空数组。`);
      } else {
        block.items.forEach((item, index) => {
          const itemLabel = `${label}.items[${index}]`;
          if (!isString(item?.term)) fail(`${itemLabel}.term 不能为空。`);
          if (!isString(item?.translation)) fail(`${itemLabel}.translation 不能为空。`);
          if (item?.example !== undefined && typeof item.example !== 'string') {
            fail(`${itemLabel}.example 应为字符串。`);
          }
          if (item?.exampleZh !== undefined && typeof item.exampleZh !== 'string') {
            fail(`${itemLabel}.exampleZh 应为字符串。`);
          }
        });
      }
      break;
    case 'grammar': {
      const hasTable =
        Array.isArray(block.head) &&
        block.head.length > 0 &&
        Array.isArray(block.rows) &&
        block.rows.length > 0;
      const hasExamples =
        Array.isArray(block.examples) &&
        block.examples.length > 0 &&
        block.examples.every((example) => isString(example?.sentence));
      const hasParagraphs = Array.isArray(block.paragraphs) && block.paragraphs.length > 0;
      if (block.rows !== undefined) {
        if (!Array.isArray(block.rows)) {
          fail(`${label}.rows 应为二维数组。`);
        } else if (block.head !== undefined && (!Array.isArray(block.head) || block.head.length === 0)) {
          fail(`${label}.head 应为非空数组。`);
        } else {
          block.rows.forEach((row, rowIndex) => {
            if (!isStringArray(row)) fail(`${label}.rows[${rowIndex}] 应为字符串数组。`);
          });
        }
      }
      checkStringList(block.paragraphs, `${label}.paragraphs`);
      checkStringList(block.bullets, `${label}.bullets`);
      if (block.examples !== undefined) {
        if (!Array.isArray(block.examples)) {
          fail(`${label}.examples 应为数组。`);
        } else {
          block.examples.forEach((example, index) => {
            if (!isString(example?.sentence)) fail(`${label}.examples[${index}].sentence 不能为空。`);
            if (example?.note !== undefined && typeof example.note !== 'string') {
              fail(`${label}.examples[${index}].note 应为字符串。`);
            }
            if (example?.translation !== undefined && typeof example.translation !== 'string') {
              fail(`${label}.examples[${index}].translation 应为字符串。`);
            }
          });
        }
      }
      const hasBullets = Array.isArray(block.bullets) && block.bullets.length > 0;
      if (!hasTable && !hasExamples && !hasParagraphs && !hasBullets) {
        fail(`${label} 的 grammar 块至少需要 paragraphs、bullets、rows 或 examples 之一。`);
      }
      break;
    }
    case 'quiz':
      if (!isString(block.question)) fail(`${label}.question 不能为空。`);
      if (!Array.isArray(block.options) || block.options.length < 2) {
        fail(`${label}.options 至少需要两个选项。`);
      } else {
        if (!isStringArray(block.options)) fail(`${label}.options 应为字符串数组。`);
        if (!Number.isInteger(block.answer) || block.answer < 0 || block.answer >= block.options.length) {
          fail(`${label}.answer 必须是有效选项的序号（从 0 开始）。`);
        }
      }
      if (block.explanation !== undefined && typeof block.explanation !== 'string') {
        fail(`${label}.explanation 应为字符串。`);
      }
      if (block.questionZh !== undefined && typeof block.questionZh !== 'string') {
        fail(`${label}.questionZh 应为字符串。`);
      }
      if (block.optionsZh !== undefined) {
        if (!isStringArray(block.optionsZh)) {
          fail(`${label}.optionsZh 应为字符串数组。`);
        } else if (Array.isArray(block.options) && block.optionsZh.length !== block.options.length) {
          fail(`${label}.optionsZh 应与 options 一一对应（长度 ${block.options.length}）。`);
        }
      }
      break;
    case 'links':
      if (!Array.isArray(block.items) || block.items.length === 0) {
        fail(`${label}.items 应为非空数组。`);
      } else {
        block.items.forEach((item, index) => {
          const itemLabel = `${label}.items[${index}]`;
          if (!isString(item?.label)) fail(`${itemLabel}.label 不能为空。`);
          if (!isString(item?.url)) fail(`${itemLabel}.url 不能为空。`);
          else {
            try {
              new URL(item.url);
            } catch {
              fail(`${itemLabel}.url 不是有效的绝对链接：${item.url}`);
            }
          }
          if (item?.note !== undefined && typeof item.note !== 'string') {
            fail(`${itemLabel}.note 应为字符串。`);
          }
        });
      }
      break;
    case 'illustration':
      if (!Array.isArray(block.items) || block.items.length === 0) {
        fail(`${label}.items 应为非空数组。`);
      } else {
        block.items.forEach((item, index) => {
          const itemLabel = `${label}.items[${index}]`;
          if (!isString(item?.src) || !item.src.startsWith('assets/illustrations/')) {
            fail(`${itemLabel}.src 应指向 assets/illustrations/ 下的插图文件。`);
          } else {
            illustrationFiles.add(item.src);
          }
          if (item?.alt !== undefined && typeof item.alt !== 'string') {
            fail(`${itemLabel}.alt 应为字符串。`);
          }
          if (item?.caption !== undefined && typeof item.caption !== 'string') {
            fail(`${itemLabel}.caption 应为字符串。`);
          }
          if (item?.captionZh !== undefined && typeof item.captionZh !== 'string') {
            fail(`${itemLabel}.captionZh 应为字符串。`);
          }
        });
      }
      if (block.variant !== undefined && !['masonry', 'cards', 'figures'].includes(block.variant)) {
        fail(`${label}.variant 只能是 masonry、cards 或 figures。`);
      }
      if (block.columns !== undefined && ![1, 2, 3, 4].includes(block.columns)) {
        fail(`${label}.columns 只能是 1–4 的整数。`);
      }
      if (block.introZh !== undefined && typeof block.introZh !== 'string') {
        fail(`${label}.introZh 应为字符串。`);
      }
      break;
    case 'lexicon':
      if (block.instructionsZh !== undefined && typeof block.instructionsZh !== 'string') {
        fail(`${label}.instructionsZh 应为字符串。`);
      }
      if (!Array.isArray(block.items) || block.items.length === 0) {
        fail(`${label}.items 应为非空数组。`);
      } else {
        block.items.forEach((item, index) => {
          const itemLabel = `${label}.items[${index}]`;
          if (!isString(item?.term)) fail(`${itemLabel}.term 不能为空。`);
          if (!isString(item?.translation)) fail(`${itemLabel}.translation 不能为空。`);
        });
      }
      break;
    case 'profiles':
      if (block.introZh !== undefined && typeof block.introZh !== 'string') {
        fail(`${label}.introZh 应为字符串。`);
      }
      if (!Array.isArray(block.items) || block.items.length === 0) {
        fail(`${label}.items 应为非空数组。`);
      } else {
        block.items.forEach((item, index) => {
          const itemLabel = `${label}.items[${index}]`;
          for (const field of ['name', 'image', 'text', 'translation']) {
            if (!isString(item?.[field])) fail(`${itemLabel}.${field} 不能为空。`);
          }
          if (isString(item?.image) && !item.image.startsWith('assets/illustrations/')) {
            fail(`${itemLabel}.image 应指向 assets/illustrations/ 下的插图文件。`);
          } else if (isString(item?.image)) {
            illustrationFiles.add(item.image);
          }
        });
      }
      break;
    case 'fill':
      if (block.instructionsZh !== undefined && typeof block.instructionsZh !== 'string') {
        fail(`${label}.instructionsZh 应为字符串。`);
      }
      if (!Array.isArray(block.items) || block.items.length === 0) {
        fail(`${label}.items 应为非空数组。`);
      } else {
        block.items.forEach((item, index) => {
          const itemLabel = `${label}.items[${index}]`;
          if (!isString(item?.prompt)) fail(`${itemLabel}.prompt 不能为空。`);
          if (!Array.isArray(item?.answers) || item.answers.length === 0 || !isStringArray(item.answers)) {
            fail(`${itemLabel}.answers 应为非空字符串数组。`);
          }
          if (item?.placeholder !== undefined && typeof item.placeholder !== 'string') {
            fail(`${itemLabel}.placeholder 应为字符串。`);
          }
          if (item?.promptZh !== undefined && typeof item.promptZh !== 'string') {
            fail(`${itemLabel}.promptZh 应为字符串。`);
          }
        });
      }
      break;
    case 'match':
      if (block.instructionsZh !== undefined && typeof block.instructionsZh !== 'string') {
        fail(`${label}.instructionsZh 应为字符串。`);
      }
      if (!Array.isArray(block.options) || block.options.length === 0 || !isStringArray(block.options)) {
        fail(`${label}.options 应为非空字符串数组。`);
      }
      if (!Array.isArray(block.prompts) || block.prompts.length === 0) {
        fail(`${label}.prompts 应为非空数组。`);
      } else {
        block.prompts.forEach((prompt, index) => {
          const promptLabel = `${label}.prompts[${index}]`;
          if (!isString(prompt?.label)) fail(`${promptLabel}.label 不能为空。`);
          if (!isString(prompt?.answer)) fail(`${promptLabel}.answer 不能为空。`);
          if (Array.isArray(block.options) && isString(prompt?.answer) && !block.options.includes(prompt.answer)) {
            fail(`${promptLabel}.answer 必须出现在 options 中。`);
          }
          if (prompt?.image !== undefined) {
            if (!isString(prompt.image) || !prompt.image.startsWith('assets/illustrations/')) {
              fail(`${promptLabel}.image 应指向 assets/illustrations/ 下的插图文件。`);
            } else {
              illustrationFiles.add(prompt.image);
            }
          }
        });
      }
      break;
    default:
      break;
  }
}

let nonEmptyUnits = 0;
let totalBlocks = 0;

for (const { book, unit } of ALL_UNITS) {
  const relative = contentPath(book, unit);
  const absolute = path.join(root, relative);
  const label = `${book.title} · Unidad ${unit.number}`;
  let raw;

  try {
    raw = await readFile(absolute, 'utf8');
  } catch {
    fail(`${label} 缺少内容文件 ${relative}，请先运行 npm run content:init。`);
    continue;
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch (error) {
    fail(`${label} 的 JSON 无法解析：${error.message}`);
    continue;
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    fail(`${label} 的内容应为一个 JSON 对象。`);
    continue;
  }
  if (!payload.modules || typeof payload.modules !== 'object' || Array.isArray(payload.modules)) {
    fail(`${label} 缺少 modules 对象。`);
    continue;
  }

  const allowedModules = new Set(modulesForUnit(book, unit).map((module) => module.id));
  for (const key of Object.keys(payload.modules)) {
    if (!allowedModules.has(key)) {
      fail(`${label} 出现了未定义的模块 "${key}"。可用模块：${[...allowedModules].join(', ')}。`);
    }
  }

  let unitHasContent = false;
  for (const module of modulesForUnit(book, unit)) {
    const blocks = payload.modules[module.id];
    if (!Array.isArray(blocks)) {
      fail(`${label} 的 modules.${module.id} 应为数组（即使暂时为空）。`);
      continue;
    }
    if (blocks.length > 0) {
      unitHasContent = true;
      totalBlocks += blocks.length;
    }
    blocks.forEach((block, index) => {
      validateBlock(block, `${relative} · modules.${module.id}[${index}]`);
    });
  }
  if (unitHasContent) nonEmptyUnits += 1;

  if (payload.unit && payload.unit !== `${book.id}/${unit.id}`) {
    notes.push(`${label} 的 unit 字段为 "${payload.unit}"，与路径 ${book.id}/${unit.id} 不一致。`);
  }
}

for (const relative of illustrationFiles) {
  try {
    const info = await stat(path.join(root, relative));
    if (!info.isFile() || info.size < 1024) fail(`插图文件为空或异常：${relative}。`);
  } catch {
    fail(`缺少插图文件：${relative}。`);
  }
}

if (errors.length) {
  console.error(`\n校验失败：${errors.length} 个问题\n`);
  errors.forEach((error, index) => console.error(`${index + 1}. ${error}`));
  process.exitCode = 1;
} else {
  console.log('✓ 目录数据与内容文件校验通过');
  console.log(`  教材：${BOOKS.length} 册`);
  console.log(`  课次：${TOTAL_UNITS} 个`);
  console.log(`  学习模块定义：${Object.keys(MODULE_SETS).length} 组`);
  console.log(
    `  第一册原书栏目：10 课 · ${totalAula1Activities} 项活动 · ${aula1AudioCount.core} 条课文音频 + ${aula1AudioCount.extra} 条拓展音频`,
  );
  console.log(`  插图文件引用：${illustrationFiles.size} 个`);
  console.log(`  已有内容的课次：${nonEmptyUnits} 个（内容块 ${totalBlocks} 个）`);
  console.log(`  空白内容模板：${TOTAL_UNITS - nonEmptyUnits} 个`);
  if (notes.length) {
    console.log('\n提示：');
    notes.forEach((note) => console.log(`  - ${note}`));
  }
}
