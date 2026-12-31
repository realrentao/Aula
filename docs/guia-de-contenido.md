# AULA 学习空间 · 内容维护手册

这份手册说明如何在不改页面模板的情况下，一课一课补充内容，或继续扩展目录。

## 0. 当前状态

- **Aula 1 已搭建**：10 个课次、46 个原书栏目（导入单元 1 个，正式单元每课 5 个）、108 项原书活动、89 条音频（课文 Pista 1–65，`Más ejercicios` Pista 66–89）、142 个互动内容块。
- **Unidad 1 是图文互动示范课**：只从原书第 10–21 页裁切 30 幅插图，讲解、题目与练习全部重做成网页原生互动内容，共 37 个内容块；站点不收录整页扫描，也没有整页放大阅读。
- **中文对照已覆盖第一册**：37 道题的选项、34 道西语题干、42 条语法例句、60 条句型要点、15 个填空提示、15 个插图说明都增加了中文；标题、提示卡正文和操作按钮也以中文或中西双语呈现。
- 第一册的栏目顺序、活动编号、正文页码与音频归属单独保存在 `data/aula1-detail.js`；音频文件在 `assets/audio/aula-1/`（`track-01.mp3` … `track-89.mp3`），插图在 `assets/illustrations/aula-1/`（30 幅裁切 WebP）。
- **Aula 2–6 仍是空白框架**，共 37 个课次，按本手册的正常流程补充即可；不要向第一册文件写入与第一册主题无关的内容。
- 第一册课次页每个栏目依次呈现两层内容：**互动学习内容**（来自 `data/content/aula-1/unidad-*.json`）、**原书活动与音频**（来自 `aula1-detail.js`）。本单元对应的 `Más ejercicios` 音频单独放在课次末尾，不再附整页练习图。Aula 2–6 目前只有空白内容插槽。

## 1. 一课对应一个 JSON

文件命名规则：

```text
data/content/<book-id>/<unit-id>.json
```

例如：

| 课次 | 内容文件 |
| --- | --- |
| Aula 1 · Unidad 0（已补全） | `data/content/aula-1/unidad-0.json` |
| Aula 1 · Unidad 1（已补全） | `data/content/aula-1/unidad-1.json` |
| Aula 2 · Unidad 7 | `data/content/aula-2/unidad-7.json` |
| Aula 5 · Unidad 6 | `data/content/aula-5/unidad-6.json` |
| Aula 6 · Unidad 1 | `data/content/aula-6/unidad-1.json` |

页面 URL 与文件对应，例如 `#/libro/aula-2/unidad-7`。

尚未填充的课次（Aula 2–6）文件的骨架：

```json
{
  "unit": "aula-2/unidad-1",
  "modules": {
    "empezar": [],
    "comprender": [],
    "explorar": [],
    "practicar": [],
    "viajar": []
  }
}
```

- `modules` 的每个键都是页面左侧（移动端为顶部）的学习模块标签。
- 数组里的每个对象是一个“内容块”，**按数组顺序从上到下渲染**。
- 数组为空时，页面显示“内容待补充”的占位状态；非空时显示内容块。
- JSON 不支持注释，也不能有尾随逗号。
- 第一册文件已经不是空白：每个模块都有围绕本单元的互动内容，添加/修改时请保留 `unit` 字段与模块键，不要用空白模板覆盖它们。

### 模块键速查

| 适用课次 | `moduleSet` | 模块键（按页面顺序） |
| --- | --- | --- |
| Aula 1 Unidad 0 | `starter` | `en-el-aula` |
| Aula 1–4 正式单元 | `primary` | `empezar`, `comprender`, `explorar`, `practicar`, `viajar` |
| Aula 5–6 | `advanced` | `empezar`, `comprender`, `explorar`, `consultar`, `practicar`, `viajar` |

不要把内容放进不存在的模块键；校验脚本会报错。页面标题、中文模块名与说明来自 `data/curriculum.js` 的 `MODULE_SETS`，不需要写进 JSON。

## 2. 十一种内容块

### 中文字段速查

所有内容块都可以增加 `titleZh`（标题下方的中文副标题）。其余中文字段按块类型选用：

| 块类型 | 中文字段 | 显示位置 |
| --- | --- | --- |
| `text` / `callout` | `translation` | 正文下方独立的“中文对照”框 |
| `quiz` | `questionZh`、`optionsZh` | 题干下方和每个选项下方；`optionsZh` 必须与 `options` 等长 |
| `grammar` | `examples[].translation` | 每条例句下方 |
| `vocabulary` | `items[].exampleZh` | 词条例句下方 |
| `illustration` | `introZh`、`items[].captionZh` | 图片说明下方和每张图注下方 |
| `lexicon` | `instructionsZh` | 中文操作提示，位于西语说明之后 |
| `profiles` | `introZh` | 人物组说明的中文翻译 |
| `fill` | `instructionsZh`、`items[].promptZh` | 填空说明和各空提示下方 |
| `match` | `instructionsZh`、`prompts[].selectLabel` | 配对说明和下拉框的无障碍中文标签 |

中文标题建议短于 18 个汉字；例句译文建议与西语句子逐句对应。按钮和语音标签已在界面层中文化，不需要写进 JSON。

### `text` 文本块

适合讲解、导入、补充说明。

```json
{
  "type": "text",
  "title": "小标题（可选）",
  "paragraphs": ["第一段。", "第二段，可以写 **粗体** 或 _斜体_。"],
  "bullets": ["也可以加要点列表", "第二个要点"]
}
```

字段：

- `title`：可选字符串。
- `titleZh`：可选中文副标题。
- `paragraphs`：可选字符串数组，每项一个段落，`\\n` 也能换行。
- `bullets`：可选字符串数组，显示为要点列表。
- `translation`：可选中文段落，渲染为独立的“中文对照”框。
- `paragraphs` 与 `bullets` 至少提供一个。

### `callout` 提示卡

适合提示、技巧、文化注记。

```json
{
  "type": "callout",
  "tone": "tip",
  "title": "小提示",
  "body": "正文支持 **粗体** 与 _斜体_。"
}
```

- `tone`：`note`（默认，黄色）、`tip`（青色）或 `culture`（粉色）。
- `title` 可选；`body` 必填。
- `translation`：可选中文翻译，适合正文为整段西语的提示卡。

### `vocabulary` 词汇卡

```json
{
  "type": "vocabulary",
  "title": "本课词汇",
  "items": [
    {
      "term": "la palabra",
      "translation": "词语",
      "example": "Una frase de ejemplo.（可选）",
      "exampleZh": "一句例句的中文翻译（可选）"
    }
  ]
}
```

- `items` 至少一项；`term` 与 `translation` 必填；`example` 与 `exampleZh` 可选。
- 桌面端两列卡片，手机端单列。

### `grammar` 语法表

```json
{
  "type": "grammar",
  "title": "动词变位",
  "paragraphs": ["表格前的说明（可选）。"],
  "head": ["人称", "变位"],
  "rows": [
    ["yo", "hablo"],
    ["tú", "hablas"]
  ],
  "examples": [
    {
      "sentence": "Hablo español.",
      "translation": "我说西班牙语。（可选）",
      "note": "例句说明（可选）"
    }
  ]
}
```

- 使用表格时 `head` 与 `rows` 必须同时提供；`rows` 是二维字符串数组，每行列数不强制，但建议与 `head` 对齐。
- 不使用表格时可只写 `paragraphs`、`bullets` 和 / 或 `examples`。
- 列数达到 4 列的宽表会自动启用横向滚动，避免手机端把表格挤得过窄。
- `examples[].note` 可选。
- `examples[].translation` 可选，显示在例句下方。

### `quiz` 单项选择题

```json
{
  "type": "quiz",
  "title": "小测（可选）",
  "question": "¿Cómo estás?",
  "questionZh": "你好吗？",
  "options": ["Muy bien, gracias.", "Hasta luego."],
  "optionsZh": ["很好，谢谢。", "回头见。"],
  "answer": 0,
  "explanation": "回答问候用 Muy bien, gracias.（可选）"
}
```

- `options` 至少两个字符串。
- `questionZh` 可选，在题干下方显示中文整句。
- `optionsZh` 可选；若填写，必须与 `options` 等长、逐项对应。
- `answer` 是正确选项的**序号，从 0 开始**；上面示例中 `0` 表示第一项。
- 选择后点击“检查答案”会即时判断；如果答错，会以虚线框标出正确选项，并展示 `explanation`（若填写）。
- 更换选项会重置判分，可以反复作答。

### `links` 链接列表

```json
{
  "type": "links",
  "title": "延伸学习（可选）",
  "items": [
    {
      "label": "资源名称",
      "url": "https://example.com/resource",
      "note": "一句说明（可选）"
    }
  ]
}
```

- `items` 至少一项，`label` 与 `url` 必填。
- `url` 必须是带协议的绝对链接；允许 `http:`、`https:`、`mailto:`、`tel:`，其他协议会被替换为 `#`。
- `http(s)` 链接会在新标签页打开，并带 `rel="noopener noreferrer"`。

### `illustration` 插图

只放原书插图裁切文件，不放整页扫描。适合照片组、人物肖像、物品图、海报与漫画分格。

```json
{
  "type": "illustration",
  "title": "6. Aficiones",
  "intro": "Mira las imágenes y relaciona cada letra con su actividad.",
  "introZh": "看图片，把每个字母与相应的活动配对。",
  "variant": "figures",
  "columns": 1,
  "items": [
    {
      "src": "assets/illustrations/aula-1/u1-aficiones.webp",
      "alt": "原书第 15 页的十二格兴趣图标",
      "caption": "¿Qué le gusta hacer?",
      "captionZh": "你喜欢做什么？"
    }
  ]
}
```

- `items` 至少一项；`src` 必须位于 `assets/illustrations/` 下；`alt` 与 `caption` 可选，建议填写。
- `introZh` 与 `items[].captionZh` 可选，分别显示在说明和图片标题下方。
- `variant`：`masonry`（默认，按列瀑布流，适合街景与漫画）、`cards`（等宽卡片）、`figures`（大图，适合单个插图或整幅海报）。
- `columns`：1–4 的整数。`figures` 通常配合 `columns: 1`，`masonry` 可设为 3 或 4。
- 图片默认懒加载；多图块会按内容顺序渲染。

### `lexicon` 词汇揭示

点击词条才显示中文释义，适合先回忆、再核对。

```json
{
  "type": "lexicon",
  "title": "¿Qué significa?",
  "instructions": "Toca una palabra para ver su significado.",
  "instructionsZh": "点击单词查看中文释义。",
  "items": [
    { "term": "Calle del Almendro", "translation": "杏仁街" }
  ]
}
```

- `items` 至少一项；`term` 与 `translation` 必填。
- `instructionsZh` 可选；页面按钮为“显示全部词义 / 隐藏全部词义 / 重置”，每张词卡也可单独点击。

### `profiles` 人物图文卡

用于把原书人物照片与重写后的人物自述放在一起。

```json
{
  "type": "profiles",
  "title": "2. Estudiantes de español",
  "intro": "Lee las presentaciones.",
  "introZh": "读一读这些自我介绍。",
  "items": [
    {
      "name": "Ayesha",
      "image": "assets/illustrations/aula-1/u1-ayesha.webp",
      "imageAlt": "Ayesha 的肖像照片",
      "text": "Me llamo Ayesha y soy inglesa.",
      "translation": "我叫 Ayesha，是英国人。",
      "meta": ["国籍：英国", "职业：企业主"]
    }
  ]
}
```

- `items` 至少一项；`name`、`image`、`text`、`translation` 必填。
- `image` 必须指向 `assets/illustrations/` 下的裁切插图；`imageAlt` 可选；`meta` 是可选字符串数组。
- `introZh` 可选，显示在人物组说明下方。
- 人物自述、中文翻译和资料分组都保存在 JSON 中，不依赖整页扫描。

### `fill` 文本填空

适合姓名、国籍、职业、数字等有唯一或有限答案的练习。

```json
{
  "type": "fill",
  "title": "La ficha de Anne",
  "instructions": "Completa con la información del cartel.",
  "instructionsZh": "根据海报信息填空。",
  "items": [
    { "prompt": "Anne es ___ (nacionalidad).", "promptZh": "安妮是___（国籍）。", "answers": ["alemana"] },
    { "prompt": "Anne tiene ___ años.", "answers": ["27", "veintisiete"] }
  ]
}
```

- `items` 至少一项；`prompt` 与 `answers` 必填，`answers` 是非空字符串数组。
- `instructionsZh` 与 `items[].promptZh` 可选，分别为说明和每道填空补上中文。
- 多个答案以“或”处理；判分会忽略大小写、首尾空格、重音符号和常见标点。
- 支持“检查填空”“显示答案”“重做”；`placeholder` 可选。
- 适合可自动判定的短答案，不适合开放式写作。

### `match` 下拉配对

适合将西语词语与中文释义、图片字母与活动名称一一对应。

```json
{
  "type": "match",
  "title": "¿Cómo se llama?",
  "instructionsZh": "为每个词选择对应的中文意思。",
  "options": ["电视", "椅子", "投影仪"],
  "prompts": [
    { "label": "televisor", "answer": "电视" },
    { "label": "silla", "answer": "椅子" }
  ]
}
```

- `options` 是非空字符串数组；`prompts` 至少一项。
- `instructionsZh` 可选，显示在配对说明下方。
- 每个提示的 `label` 与 `answer` 必填，且 `answer` 必须在 `options` 中。
- 可选 `selectLabel` 用于无障碍标签；可选 `image` 让提示以插图开头，同样必须指向 `assets/illustrations/`。
- 支持“检查配对”“显示答案”“重做”；判分与提示反馈在前端即时完成。

## 3. 一个完整的课次示例

下面用尚未填充的 Aula 2 课次演示格式：把内容写入 `data/content/aula-2/unidad-1.json`，即可看到文本、词汇、语法与测验如何组合。它只是格式示例，不是正式课程内容；**不要覆盖第一册已有的内容文件**。

```json
{
  "unit": "aula-2/unidad-1",
  "modules": {
    "empezar": [
      {
        "type": "text",
        "paragraphs": ["这一课从一次简单的课堂问候开始。"]
      },
      {
        "type": "vocabulary",
        "items": [
          { "term": "Hola", "translation": "你好", "example": "Hola, me llamo Ana." },
          { "term": "Adiós", "translation": "再见" }
        ]
      }
    ],
    "comprender": [],
    "explorar": [
      {
        "type": "grammar",
        "title": "ser 的变位",
        "head": ["人称", "变位"],
        "rows": [["yo", "soy"], ["tú", "eres"]],
        "examples": [{ "sentence": "Soy estudiante.", "note": "我是学生。" }]
      }
    ],
    "practicar": [
      {
        "type": "quiz",
        "question": "「我是 Ana」用西语怎么说？",
        "options": ["Soy Ana.", "Estoy Ana."],
        "answer": 0,
        "explanation": "介绍身份用 ser。"
      }
    ],
    "viajar": []
  }
}
```

保存后刷新 `#/libro/aula-2/unidad-1`。原本空着的 `Empezar`、`Explorar y reflexionar`、`Practicar y comunicar` 标签会显示内容块数量，第一个有内容的模块会成为默认标签。

## 4. 文本格式与安全

- 所有文本先做 HTML 转义，再解析两种轻量标记：
  - `**粗体**`
  - `_斜体_`（需要位于词首 / 空格 / 左括号之后，并以空格 / 标点结尾）
- 不支持原始 HTML，也不应依赖原始 HTML；如需链接列表请使用 `links` 块。
- 段落里的换行会转成 `<br>`。
- 链接协议受限，见 `links` 块说明。

## 5. 校验与排错

```bash
npm run check
```

脚本会检查：

- 6 册、47 个课次、唯一 id 与合理页码；
- 每个课次的学习模块是否有定义；
- 每个课次的内容文件是否存在、JSON 是否可解析；
- `modules` 的键是否属于当前课次，值是否为数组；
- 每种内容块的必填字段、类型、选项数量、`answer` 范围、链接格式、插图路径与配对答案；中文字段类型、`optionsZh` 与 `options` 的长度是否一致。
- **第一册专项**：10 个单元是否各有正确的栏目顺序、连续活动编号与音频归属；65 条课文音频与 24 条拓展音频是否各出现且仅出现一次；`assets/audio/aula-1/` 中 89 个 MP3 与所有被引用的 `assets/illustrations/` 插图是否存在且非空。

常见报错：

| 报错 | 处理 |
| --- | --- |
| `JSON 无法解析` | 检查引号、逗号，尤其是数组最后一项后不要加逗号 |
| `出现了未定义的模块` | 模块键拼写错误，参考上面的“模块键速查” |
| `modules.empezar 应为数组` | 模块值必须是 `[]` 或 `[{...}, {...}]` |
| `answer 必须是有效选项的序号` | 确认 `answer` 是整数，且从 0 开始、小于 `options.length` |
| `缺少内容文件` | 运行 `npm run content:init` 生成模板 |
| `使用了未知类型` | 检查 `type` 是否为十一种受支持类型之一 |
| `第一册课文音频应完整覆盖...` 或 `缺少音频文件` | 核对 `data/aula1-detail.js` 的音频映射与 `assets/audio/aula-1/` 文件；不要删除、改名或重复使用 Pista |
| `缺少插图文件` / `插图文件为空或异常` | 核对 `assets/illustrations/aula-1/` 中对应裁切插图是否存在且非空，并检查内容 JSON 中的 `src` 路径 |

## 6. 继续扩展目录

所有导航都由 `data/curriculum.js` 生成，不需要改 HTML。

### 给已有教材加一课

在对应教材的 `units` 数组里补一个 `unit(...)` 调用。字段顺序：

```js
unit(
  10,                         // 课次编号
  'Título',                   // 西班牙语标题
  '中文参考译名',
  'Objetivo de la unidad',    // 西班牙语学习任务
  '中文任务说明',
  118,                        // 起始 PDF 页码
  129,                        // 结束 PDF 页码
  '#2a78a3',                  // 单元色（背景、大编号）
  ['交际资源一', '交际资源二'],  // comunicativos
  ['语法资源一'],              // gramaticales
  ['词汇资源一'],              // lexicos
)
```

导入单元可以传入 `null, null, null` 并在最后加 `{ moduleSet: 'starter' }`。需要不同的模块组合时，在 `MODULE_SETS` 里定义新的一组，并在 `extra` 中指定 `moduleSet`。

保存后运行：

```bash
npm run content:init
npm run check
```

新的课次会立刻出现在教材首页、本册侧栏、上下课导航、全册地图与搜索中。

### 加一册教材

在 `BOOKS` 数组中追加一个教材对象，至少包含：

```js
{
  id: 'aula-7',
  number: 7,
  level: 'C1',
  levelName: '精通',
  title: 'Aula 7',
  series: 'Curso de español · Nueva edición',
  description: '……',
  tagline: '……',
  moduleSet: 'advanced',
  cover: {
    bg: '#...',
    heroBg: '#...',
    number: '#...',
    chair: '#...',
    chairHi: '#...',
    band: 'rgba(...)',
  },
  appendix: [],
  units: []
}
```

页面数量、首页统计、路径带、地图与搜索会随数组自动增长。校验脚本目前把“6 册 / 47 课”写成基线，如确实要扩展册数，请同步修改 `scripts/validate.mjs` 顶部的两个检查。

> 第一册是已搭建并锁定的基准册：它额外使用 `data/aula1-detail.js` 保存 46 个原书栏目、108 项活动与 89 条音频映射。若要为第一册新增课次，需要同步补全该文件、对应 MP3 与插图引用，并修改 `scripts/validate.mjs` 中第一册基线断言。Aula 2–6 的新增流程不涉及这套例外。

## 7. 常见维护建议

- 一课的同一模块里，建议按“引入 → 讲解 → 例子 → 练习”的顺序排列内容块。
- 中文解释与西语原文可以混排；西语标题或句子可用 `**...**` 强调。
- 面向中国学习者时，建议至少补上 `titleZh` 和题目的中文，但不要把正确答案直接写进题干；答案解释放在 `explanation` 中。
- 修改 `curriculum.js` 里的模块 id 时，要同时迁移所有相关 JSON，并更新 `docs` 和 GUIDE 中的示例。
- 若页面显示了旧内容，先确认浏览器是否缓存了 `fetch`；本项目默认 `no-store`，开发服务器也禁用缓存，正常刷新即可。
- 内容文件较大时仍可保持每课一个文件；页面会一次性读取本课全部模块，但不会加载其他课次的内容。

## 8. 视觉与内容上的来源说明

- 页面使用暖纸色、封面六色、深墨色大标题、窄体编号与点线，参考了原书封面与目录页的编辑风格。
- 封面的椅子图形与排版为项目原创 SVG/CSS 示意，不包含扫描件。
- 课程目录中的西语文字依据所提供六份 PDF 的用户目录页整理；中文为参考译名，如与原书官方中文版不一致，以原书为准。
- 第一册的栏目、活动编号与活动标题依据第一册学生用书和教师用书整理；音频归属依据第一册音频转写 PDF 的 PISTA 索引。
- 第一册的 89 条音频来自用户提供的 `Aula 1 AUDIO`，转码为 64 kbps 单声道 MP3 后存放于 `assets/audio/aula-1/`。教材听力内容的版权属于原作者及出版方，请仅用于个人学习。
- 第一册 Unidad 1 的 30 幅原书插图由用户提供的 `1corpas_j_aula_1_nueva_edicion.pdf` 第 10–21 页裁切为 WebP，只保留照片、人物、物品、表单、海报、漫画分格与视频静帧；整页扫描、课文正文与题目版面均未收录。这些图像仅用于个人学习，请勿公开分发或商用。
- 第一册的互动讲解、人物自述、题目、提示与中文释义是为学习网站重新编写的辅助内容，围绕原书目录主题编写；中文对照译文同样由本站整理，不替代教材原文。Aula 2–6 没有新增任何主题或内容。
