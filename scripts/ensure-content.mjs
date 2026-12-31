#!/usr/bin/env node
/**
 * 为目录中新增、但尚未创建内容文件的课次生成空白 JSON 模板。
 * 已有文件绝不会被覆盖，可以放心重复运行：npm run content:init
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_UNITS, contentPath, modulesForUnit } from '../data/curriculum.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

let created = 0;
let kept = 0;

for (const { book, unit } of ALL_UNITS) {
  const relative = contentPath(book, unit);
  const absolute = path.join(root, relative);

  if (await exists(absolute)) {
    kept += 1;
    continue;
  }

  const modules = Object.fromEntries(
    modulesForUnit(book, unit).map((module) => [module.id, []]),
  );
  const payload = {
    unit: `${book.id}/${unit.id}`,
    modules,
  };

  await mkdir(path.dirname(absolute), { recursive: true });
  await writeFile(absolute, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  created += 1;
  console.log(`created  ${relative}`);
}

console.log(`\n内容文件：新建 ${created} 个，保留 ${kept} 个。`);
