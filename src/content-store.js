/**
 * 按课次读取内容 JSON。
 * 每课一个文件：data/content/<book-id>/<unit-id>.json
 * 文件缺失时回退到空白内容，保证新建课次也能立即打开页面。
 */

import { modulesForUnit } from '../data/curriculum.js';

const cache = new Map();

export function emptyContent(book, unit) {
  return {
    unit: `${book.id}/${unit.id}`,
    modules: Object.fromEntries(
      modulesForUnit(book, unit).map((module) => [module.id, []]),
    ),
  };
}

function normalizeContent(book, unit, payload) {
  const normalized = emptyContent(book, unit);
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return normalized;

  for (const module of modulesForUnit(book, unit)) {
    const blocks = payload.modules?.[module.id];
    if (Array.isArray(blocks)) normalized.modules[module.id] = blocks;
  }
  return normalized;
}

async function fetchContent(book, unit) {
  const url = new URL(
    `../data/content/${book.id}/${unit.id}.json`,
    import.meta.url,
  );
  try {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) return emptyContent(book, unit);
    return normalizeContent(book, unit, await response.json());
  } catch {
    return emptyContent(book, unit);
  }
}

export function loadUnitContent(book, unit) {
  const key = `${book.id}/${unit.id}`;
  if (!cache.has(key)) cache.set(key, fetchContent(book, unit));
  return cache.get(key);
}

export function clearContentCache() {
  cache.clear();
}

export function contentStats(content) {
  const counts = Object.fromEntries(
    Object.entries(content.modules).map(([moduleId, blocks]) => [moduleId, blocks.length]),
  );
  return {
    counts,
    total: Object.values(counts).reduce((sum, value) => sum + value, 0),
  };
}

export function firstPopulatedModule(content, modules) {
  const found = modules.find((module) => (content.modules[module.id] ?? []).length > 0);
  return found?.id ?? modules[0]?.id ?? '';
}
