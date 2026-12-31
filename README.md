# AULA 学习空间

以《Aula Nueva Edición》六册教材目录为蓝本的西语互动学习网站。  
**第一册已搭建：10 个课次 · 46 个原书栏目 · 108 项原书活动 · 89 条配套音频（65 条课文 + 24 条 Más ejercicios）· 142 个互动内容块。**  
**Unidad 1 是图文互动示范课：保留 30 幅原书插图，讲解、题目与练习全部重做成网页原生互动内容。**  
**中文对照：37 道题的选项、34 道西语题干、42 条语法例句、60 条句型要点、15 个填空提示和 15 个插图说明均附中文。**  
**其余五册保留空白框架：37 个课次可沿用同一套页面与数据结构继续扩充。**

**在线站点：<https://realrentao.github.io/Aula/> · GitHub 仓库：<https://github.com/realrentao/Aula>**

> 这是一个独立的个人学习网站项目，不是《Aula》官方产品。教材文字、目录、插图与音频版权归原作者及出版方所有；站内六张封面为原创 CSS/SVG 风格化示意，原书插图仅用于个人学习，请勿公开分发或商用。

![首页预览](docs/previews/home-desktop.png)

| 教材首页 | 课次页面（Unidad 1 图文互动示范课） |
| --- | --- |
| ![教材首页：Aula 1 课程目录](docs/previews/book-desktop.png) | ![课次页面：Unidad 1](docs/previews/unit-desktop.png) |

[移动端课次页面预览](docs/previews/unit-mobile.png) · [移动端首页预览](docs/previews/home-mobile.png)

![中文对照自测题预览](docs/previews/quiz-desktop.png)

自测题同时显示西语原题、中文题干和中文选项，答题解析也会在判分后出现。

## 立即预览

环境要求：Node.js 18 或更高版本。项目没有第三方运行依赖，**不需要先执行 `npm install`**。

```bash
npm run dev
```

然后打开终端里显示的地址，默认是 <http://127.0.0.1:4173/>。换端口可运行 `PORT=4180 npm run dev`。

也可以直接访问 GitHub Pages 在线站点：<https://realrentao.github.io/Aula/>。

> 页面使用 ES Modules 和 `fetch`，请通过本地服务器或任意静态服务器访问，不要直接双击 `index.html` 以 `file://` 打开。
>
> 本站**不再收录整页扫描或 PDF 页面渲染图，也没有整页放大阅读弹层**。插图随文以图片组件展示；音频默认 `preload="none"`，只在点击播放时加载。
>
> 每个栏目先显示互动内容，再显示原书活动编号、栏目名称与配套音频索引。

## v4.1 更新：面向中国学习者的中文对照

- **题目全双语**：全部 37 道自测题都增加了中文选项；34 道西班牙语题干下方补上整句中文，原题仍保留在上面，方便先读西语、再看中文核对。
- **例句与要点对照**：42 条语法例句逐句增加中文译文；60 条表达要点在西班牙语原句后用中文括号注明意思。
- **互动指令中文化**：插图说明、活动要求、填空提示、配对提示都分成“西语原句 + 中文提示”两层；15 个填空项目另有中文提示。
- **界面按钮中文化**：词汇揭示改为“显示全部词义 / 隐藏全部词义 / 重置”，填空与配对改为“检查 / 显示答案 / 重做”，配对下拉框提示改为“请选择……”。音频分组显示“练习”和“音频”，自测标签显示“COMPRUEBA · 自测”。
- **可继续扩展**：新增翻译字段都是可选的，Aula 2–6 的空白内容和旧内容不受影响；具体字段见 [内容维护手册](docs/guia-de-contenido.md)。

## 当前版本（v4.1）的范围

- **整页扫描已全部移除**：页面、图片入口、放大阅读弹层与 164 个页面图像文件均不再属于站点；代码、模板和校验脚本里也没有页面图像路径。
- **Unidad 1 图文互动课**：从原书第 10–21 页只裁切插图，共 **30 幅**——11 张街景与招牌照片、6 张人物肖像、教室物品插图、12 格兴趣图标、学校前台表单、`Mis palabras` 卡通、Anne 海报、7 格漫画和 1 张单元视频静帧。
- **原生互动组件**：Unidad 1 共 **37 个内容块**，包括可逐条揭晓的词汇卡、人物图文卡、下拉配对、文本填空、单项选择和原书音频；人物介绍、对话、题目与提示均重新用 HTML 排版，每个西语题干、选项、例句和活动要求都配有中文对照。
- **第一册其余 9 课**：保留原书活动索引、89 条音频里的对应听力与互动学习内容，同样不含整页扫描；插图和整课重做目前只在 Unidad 1 完成，后续可沿用同样结构继续扩展。
- **Aula 2–6**：仍是空白框架，共 37 个课次，没有新增任何教材内容、插图或音频。

## 第一册的范围

| 课次 | 单元标题 | 原书页码 | 栏目 | 活动 | 音频（课文 + Más ejercicios） |
| --- | --- | --- | --- | --- | --- |
| Unidad 0 | En el aula | 8–9 | 1 | 3 | 3（3 + 0） |
| Unidad 1 | Nosotros | 10–21 | 5 | 12 | 9（7 + 2） |
| Unidad 2 | Quiero aprender español | 22–33 | 5 | 12 | 3（2 + 1） |
| Unidad 3 | ¿Dónde está Santiago? | 34–45 | 5 | 13 | 11（9 + 2） |
| Unidad 4 | ¿Cuál prefieres? | 46–57 | 5 | 13 | 12（6 + 6） |
| Unidad 5 | Tus amigos son mis amigos | 58–69 | 5 | 12 | 9（6 + 3） |
| Unidad 6 | Día a día | 70–81 | 5 | 12 | 12（9 + 3） |
| Unidad 7 | ¡A comer! | 82–93 | 5 | 10 | 14（12 + 2） |
| Unidad 8 | El barrio ideal | 94–105 | 5 | 10 | 8（6 + 2） |
| Unidad 9 | ¿Sabes conducir? | 106–117 | 5 | 11 | 8（5 + 3） |
| **合计** |  | **8–117** | **46** | **108** | **89（65 + 24）** |

第一册按原书体例逐课建立：

- **导入单元** `En el aula`：单个课堂起步栏目，含 3 项活动、3 条音频与互动学习内容。
- **正式单元**：固定五个栏目，顺序为  
  `01 Empezar` → `02 Comprender` → `03 Explorar y reflexionar` → `04 Practicar y comunicar` → `05 Viajar`。
- **活动编号**：延续原书连续编号（Unidad 1 为 1–12，Unidad 3 和 4 为 1–13，其余正式单元为 1–10 或 1–11），每个活动同时给出西班牙语原题名与中文参考译名。
- **原书结尾环节**：每个正式单元的 `Viajar` 末尾保留 `Vídeo` 与 `En construcción` 两个固定环节。
- **音频归属**：每个带耳机标记的活动都附对应 `Pista`，按 `Ejercicio` 分组；附录 `Más ejercicios` 中属于本单元的听力（Pista 66–89）单独列在课次末尾的“更多练习音频”，不混入正文栏目，也不再展示整页练习。
- **学习内容**：每课在栏目活动之外配有词汇卡、语法表、提示卡、自测题等互动内容，共 **142 个内容块**；Unidad 1 为 37 个块。难度与主题严格限定在 Aula 1。

### Unidad 1 的图文互动构成

| 栏目 | 原书活动 | 互动内容 |
| --- | --- | --- |
| Empezar | 1. Palabras en español | 11 幅街景插图、11 条词汇揭示、文化提示 |
| Comprender | 2. Estudiantes de español | 6 张人物图文卡、1 道排除题、12 空人物资料填空 |
| Explorar y reflexionar | 4–8 | 教室物品与 A–L 兴趣插图、2 组下拉配对（8 + 12 项）、`ser / tener / llamarse` 与冠词语法表、学校前台表单与检索题 |
| Practicar y comunicar | 9–11 | `Mis palabras` 卡通与词汇揭示、La fiesta 听力题、自我介绍问答、Anne 海报与 3 空资料填写 |
| Viajar | 12 + Vídeo | 7 格漫画分格、称呼文化提示、昵称词汇卡、单元视频静帧与自我回顾 |

每课还包含：原书目录中的**单元标题、学习任务、起止页码**，**交际 / 语法 / 词汇**三类目录清单（Unidad 0 按原书目录不单列），本册侧栏目录、移动端目录抽屉、上一课 / 下一课（跨册连续）。

## 其余五册：保留完整框架

| 册 | CEFR | 课次 | 课次编号 | 状态 |
| --- | --- | --- | --- | --- |
| Aula 2 | A2 | 9 | Unidad 1–9 | 空白框架 |
| Aula 3 | B1.1 | 8 | Unidad 1–8 | 空白框架 |
| Aula 4 | B1.2 | 8 | Unidad 1–8 | 空白框架 |
| Aula 5 | B2.1 | 6 | Unidad 1–6 | 空白框架 |
| Aula 6 | B2.2 | 6 | Unidad 1–6 | 空白框架 |

Aula 2–6 的 37 个课次页仍然包含目录资源、学习模块标签、空白内容插槽与内容维护提示。本次**没有**为它们添加任何学习内容或音频，也没有扩展第一册之外的章节。

全站还包含：**快速查找**（`/` 或 `Ctrl/⌘ + K`，可搜第一册活动标题）、**全册课程地图**与 **内容维护指南页**。

## 部署状态

- **GitHub 仓库**：<https://github.com/realrentao/Aula>
- **在线站点**：<https://realrentao.github.io/Aula/>
- **发布方式**：GitHub Pages，从 `main` 分支根目录发布；根目录加入 `.nojekyll` 以保持纯静态站点。
- **访问范围**：GitHub Pages 站点本身是公开网站；当前仓库也设为公开。项目中的教材插图、音频与重写内容仅供个人学习，版权归原作者及出版方所有。若需要限制访问，应改用带访问控制的私有托管，而不是仅依赖 GitHub Pages。

## 页面与链接

| 页面 | 链接 |
| --- | --- |
| 主书架（6 册入口） | `#/` |
| 教材首页 | `#/libro/aula-1` … `#/libro/aula-6` |
| 课次页面 | `#/libro/aula-1/unidad-1`（也兼容 `#/libro/aula-1/1`） |
| 全册地图 | `#/mapa` |
| 内容维护指南 | `#/guia` |

链接采用 hash 路由，任何静态托管都能直接使用，不需要服务器重写规则；部署到子目录时也无需改路径。

## 目录结构

```text
.
├─ index.html                  # 单页站点外壳、全局弹层与页脚
├─ src/
│  ├─ app.js                   # hash 路由、搜索、弹层、标签页、测验与互动判分
│  ├─ pages.js                 # 首页、教材页、课次页、地图、指南的模板
│  ├─ components.js            # 风格化封面、椅子 SVG、面包屑等
│  ├─ content-store.js         # 按课次读取内容 JSON 与缓存
│  ├─ content-renderer.js      # 11 种内容块渲染器
│  ├─ color.js / html.js / icons.js
│  └─ styles.css               # 完整视觉系统与响应式
├─ data/
│  ├─ curriculum.js            # ★ 六册目录、47 个课次、配色与模块定义
│  ├─ aula1-detail.js          # ★ 第一册栏目、活动编号、音频映射
│  └─ content/
│     ├─ aula-1/unidad-0.json  # 第一册 10 个课次均有互动内容
│     ├─ aula-1/unidad-1.json  # ★ 图文互动示范课（37 个内容块）
│     ├─ aula-1/…/unidad-9.json
│     └─ aula-2…aula-6/        # 其余 37 个课次仍为空白模板
├─ assets/
│  ├─ audio/aula-1/            # 89 条 MP3（track-01 … track-89，64 kbps 单声道）
│  ├─ illustrations/aula-1/    # 30 幅原书插图（街景、人物、物品、漫画等裁切 WebP）
│  ├─ fonts/                   # 本地打包的 Barlow Condensed 与 DM Sans
│  └─ favicon.svg
├─ scripts/
│  ├─ serve.mjs                # 零依赖本地静态服务器（支持 Range / MP3 MIME）
│  ├─ validate.mjs             # 目录、内容块、第一册活动编号、音频与插图完整性校验
│  └─ ensure-content.mjs       # 为新增课次生成空白内容文件（不覆盖已有内容）
├─ docs/
│  ├─ guia-de-contenido.md     # 完整内容维护手册
│  └─ previews/                # 桌面与移动端截图
└─ package.json
```

> 本地服务器对 MP3 返回 `audio/mpeg`，并支持 `Range` 请求：音频拖动进度可直接使用。部署到其他静态托管时，请确认其支持 Range 请求以获得更顺滑的拖动体验。

## 后续怎么一课一课加内容（Aula 2–6）

完整字段说明、全部示例与注意事项见 [内容维护手册](docs/guia-de-contenido.md)，站内也有同样内容的 [维护指南页](http://127.0.0.1:4173/#/guia)（启动本地服务后打开）。

最短路径：

1. 打开目标课次文件，例如 `data/content/aula-2/unidad-1.json`。
2. 在对应模块数组里加入内容块，例如：

   ```json
   {
     "unit": "aula-2/unidad-1",
     "modules": {
       "empezar": [
         {
           "type": "text",
           "title": "导入",
           "paragraphs": ["这里是一段导入内容。"]
         }
       ],
       "comprender": [],
       "explorar": [],
       "practicar": [],
       "viajar": []
     }
   }
   ```

3. 保存后刷新页面。该模块会自动显示内容，教材首页的“内容已上线”与课次状态也会更新。
4. 运行 `npm run check` 检查 JSON 与内容块格式。

支持的内容块：`text` 文本、`callout` 提示卡、`vocabulary` 词汇卡、`grammar` 语法表、`quiz` 自动判分选择题、`links` 链接列表、`illustration` 插图、`lexicon` 词汇揭示、`profiles` 人物图文卡、`fill` 文本填空、`match` 下拉配对。文本中支持 `**粗体**` 与 `_斜体_`，其余内容会自动转义。各块可通过 `titleZh`、例题 `translation`、题目 `questionZh` / `optionsZh`、填空 `promptZh`、插图 `captionZh` 等可选字段增加中文对照。

### 新增课次或教材

目录页、课次页、侧栏、上下课、地图和搜索都由 `data/curriculum.js` 驱动。新增课次时：

1. 在对应教材的 `units` 数组补上数据；
2. 运行 `npm run content:init`（只创建缺失文件，不覆盖已有内容）；
3. 运行 `npm run check`。

无需手动新建 HTML 或改任何页面模板。

> 第一册目前有专门的 `data/aula1-detail.js`（栏目、活动、音频映射）、89 条音频与 Unidad 1 的 30 幅插图。若要新增第一册课次或改动其栏目结构，需同步修改该文件与音频，并调整 `scripts/validate.mjs` 里的第一册断言；Aula 2–6 的通用新增流程不受影响。

## 数据来源与范围说明

- **第一册**：
  - 单元标题、任务、页码与三类目录资源：依据用户提供的 `1corpas_j_aula_1_nueva_edicion.pdf` 目录页；
  - 栏目顺序、活动编号、活动标题、页码范围：依据第一册学生用书与教师用书逐课核对；
  - 音频归属：依据 `1corpas_j_aula_1_nueva_edicion_transcripciones_audio.pdf` 的 PISTA 索引，Pista 1–65 对应各单元课文活动，Pista 66–89 对应各单元 `Más ejercicios`；
  - 音频文件：来自用户提供的 `Aula 1 AUDIO` 中 89 个 MP3，统一转码为 **64 kbps、单声道、44.1 kHz MP3**，总大小约 29 MB；
  - **原书插图**：Unidad 1 的 30 幅插图从用户提供 PDF 的第 10–21 页中只裁切照片、人物、物品、表单、海报、漫画与视频静帧，转为 WebP 后存放于 `assets/illustrations/aula-1/`；整页扫描、课文正文与题目版面均未收录；
  - **重写文本与中文对照**：Unidad 1 的活动说明、人物介绍、题目、提示与中文释义由本站重新编排为 HTML；第一册的题目选项、题干、语法例句、句型要点、填空提示和插图说明已补充中文翻译，均为本站学习辅助内容，不替代教材原文。
- **Aula 2–6**：仅保留第一版已核对的原书目录元数据与空白框架，本次未新增内容。
- 本次没有单独建立 `Mi agenda en España` 等附录页面；第一册的 `Más ejercicios` 只保留对应听力，按原书练习编号列在课次末尾。
- 本次没有收录课本 `Vídeo` 视频文件；Unidad 1 仅保留从原书页面裁切的静帧。账号、学习进度同步等没有纳入这一版。
- 字体为 Google Fonts 的开源字体 Barlow Condensed 与 DM Sans 的 Latin 子集，已下载到本地，运行时不访问外网；OFL 许可原文保存在 `assets/fonts/OFL-*.txt`。中文使用系统中的苹方 / 微软雅黑等字体。

## 校验与调试

```bash
npm run check        # 校验 6 册、47 课、模块、内容 JSON、第一册栏目/活动编号/89 条音频/30 幅插图
npm run content:init # 补建缺失的内容 JSON 模板
```

当前校验基线：**6 册 / 47 课 / 第一册 10 课均有互动内容 / 142 个内容块（Unidad 1 为 37 块）/ 30 个插图文件引用 / 108 项原书活动 / 89 条音频 / 37 个空白课次**。

`npm run check` 还会检查：第一册栏目顺序、活动编号连续、课文音频 1–65 与拓展音频 66–89 各出现且仅出现一次、89 个 MP3 存在且非空；所有 `assets/illustrations/` 插图引用均指向存在且非空的 WebP 文件；新块的配对答案必须在选项中、填空答案非空；中文字段必须是字符串，`optionsZh` 必须与选项一一对应。

## 定制入口

- **改课次标题、任务、页码、颜色**：`data/curriculum.js`
- **改第一册栏目、活动、音频映射**：`data/aula1-detail.js`
- **改第一册插图**：`assets/illustrations/aula-1/`（Unidad 1 的 30 幅裁切 WebP；插图的 `src` 写在对应内容 JSON 中）
- **改 Unidad 1 互动内容**：`data/content/aula-1/unidad-1.json`
- **改封面配色**：`data/curriculum.js` 中每册的 `cover`
- **改单元色**：每个 `unit(...)` 调用的第 8 个参数
- **改全站配色与排版**：`src/styles.css` 顶部的 `:root` 变量
- **改学习模块**：`MODULE_SETS`（注意同步各课次 JSON 的模块键）
- **改品牌文案 / 页脚**：`index.html`

---

原书插图、听力与教材文字版权属于原作者及出版方。本项目仅供个人学习，不提供教材扫描件下载，也不替代正版教材。
