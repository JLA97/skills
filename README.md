# My Skills

这个仓库保存可被 AI agent 调用的 skills。`SKILL.md` 是给 agent 读取的执行规则；本 `README.md` 是给人类看的索引和使用说明。

原则：

- 不把人类说明写进各个 skill 运行目录，避免干扰 agent 读取 `SKILL.md`。
- 仓库级图片和示意图统一放在根目录 `assets/`；技能自身的模板与字体等仍放在各技能目录。
- `SKILL.md` 保持机器可执行、约束明确；README 只做导航和解释。

**快速导航：** [按任务查找](#按任务查找) · [完整清单](#skill-index) · [技能说明与示例](#skills) · [目录结构](#repository-layout) · [维护说明](#maintenance-notes)

## 按任务查找

| 你想做什么 | 推荐入口 | 选择边界 |
|---|---|---|
| 查询 AI 新闻或技术博客 | [aihot](aihot/SKILL.md)、[Anthropic 周报](anthropic-weekly-blog/skill.md)、[Claude 周报](claude-weekly-blog/SKILL.md)、[OpenAI 周报](openai-weekly-blog/SKILL.md) | AIHOT 查实时资讯；周报分别按各技能的站点、时区与周范围过滤 |
| 浏览 linux.do 快讯或开源项目 | [linuxdo-newsflash](linuxdo-newsflash/SKILL.md)、[linuxdo-opensource](linuxdo-opensource/SKILL.md) | 前者只读快讯标题；后者筛项目并维护展示账本 |
| 分析文章、仓库或研究问题 | [web-tech-article-analyzer](web-tech-article-analyzer/SKILL.md)、[github-repo-analyzer](github-repo-analyzer/SKILL.md)、[deep-research](deep-research/SKILL.md)、[reddit-analyzer](reddit-analyzer/SKILL.md) | 分别面向文章、代码仓库、多来源研究和社区筛选 |
| 看懂概念、流程或代码 | [archify](archify/SKILL.md)、[eli5](eli5/SKILL.md)、[code-walkthrough](code-walkthrough/SKILL.md) | 用交互图或单页讲解关系，用大图做零基础解释，或沿源码核对执行路径和变更 |
| 排版文档或处理 PDF | [kami](kami/SKILL.md)、[pdf](pdf/SKILL.md) | 前者负责视觉排版；后者负责 PDF 内容与文件操作 |
| 澄清任务或保存、恢复进度 | [goal-ready-coach](goal-ready-coach/SKILL.md)、[handoff](handoff/SKILL.md) | 前者通过追问收敛 Goal Contract；后者保存或加载执行上下文 |
| 压力测试方案或检验对材料的理解 | [grilling](grilling/SKILL.md)、[understanding-grilling](understanding-grilling/SKILL.md) | 前者帮助形成和确认决策，每题给出建议。后者检验对已有材料的理解，先提问，再根据回答核对证据 |
| 创建工具、AI 功能或审查代码 | [agent-cli-design](agent-cli-design/SKILL.md)、[tap-adapter-author](tap-adapter-author/SKILL.md)、[typesafe-ai](typesafe-ai/SKILL.md)、[open-code-review](open-code-review/SKILL.md) | 分别面向 CLI、站点 adapter、类型化语义判断和 Git review |
| 维护 skills 或 Markdown Wiki | [skill-creator](skill-creator/SKILL.md)、[sync-docs-index](sync-docs-index/SKILL.md)、[wiki-index-audit](wiki-index-audit/SKILL.md) | 创建/评测技能、同步文档入口、审计检索与页面边界 |
| 查询个人阅读记录 | [weread-skills](weread-skills/SKILL.md) | 使用微信读书 API，需要 `WEREAD_API_KEY` |
| 看不懂回复或想核对需求理解 | [bro](bro/SKILL.md)、[speak-human](speak-human/SKILL.md)、[in-your-own-words](in-your-own-words/SKILL.md) | 用 /bro 简化上一条回复，说「我看不懂了」让 agent 找出你真正想问的问题，或显式调用 in-your-own-words 核对目标 |

## Skill Index

以下索引覆盖当前目录中的 **30 个非隐藏 skill 目录**（2026-11-22 核对）；名称以技能文件的 `name` 为准。`.system/` 被 Git 忽略，插件另外提供的 skills 也不属于此清单。

| Skill | 目录 | 主要用途 | 常见触发 |
|---|---|---|---|
| `agent-cli-design` | [`agent-cli-design/`](agent-cli-design/SKILL.md) | 设计、审计、实现 agent 友好的 CLI | CLI 设计、Click/Cobra/Clap/argparse、MCP vs CLI |
| `aihot` | [`aihot/`](aihot/SKILL.md) | 查询 AIHOT 中文 AI 资讯、热点、日报和话题 | AI 日报、AIHOT、模型排行、Codex 额度重置 |
| `anthropic-weekly-blog` | [`anthropic-weekly-blog/`](anthropic-weekly-blog/skill.md) | 分析本周 Anthropic Engineering 博客 | Anthropic weekly blog、本周 Anthropic 工程博客 |
| `archify` | [`archify/`](archify/SKILL.md) | 生成可交互、可导出的 HTML 图和单页讲解 | 系统架构、调用时序、数据模型、事件时间线、Mermaid、「做成一页」 |
| `bro` | [`bro/`](bro/SKILL.md) | 用无术语的人话简短重述上一条消息 | 显式调用 /bro |
| `claude-weekly-blog` | [`claude-weekly-blog/`](claude-weekly-blog/SKILL.md) | 分析本周 Claude 博客文章 | Claude blog this week、Claude 本周博客 |
| `code-walkthrough` | [`code-walkthrough/`](code-walkthrough/SKILL.md) | 生成可离线查看、能双向定位源码的走读报告 | 执行路径、跨文件调用、分支变更、异常分支 |
| `deep-research` | [`deep-research/`](deep-research/SKILL.md) | 多轮搜索、反思、证据交叉验证的深度研究 | research、调查、综合分析、带引用报告 |
| `eli5` | [`eli5/`](eli5/SKILL.md) | 用大图和少量文字解释陌生概念 | /eli5 <主题>、用最简单的图解释 |
| `github-repo-analyzer` | [`github-repo-analyzer/`](github-repo-analyzer/SKILL.md) | 分析 GitHub 仓库功能、技术栈和架构 | 给出 GitHub repo URL 并要求分析 |
| `goal-ready-coach` | [`goal-ready-coach/`](goal-ready-coach/SKILL.md) | 把模糊任务收敛为 Goal Contract，确认后落盘 | Goal Ready、转成 Goal、创建 Goal 前先澄清、小步快跑 |
| `grilling` | [`grilling/`](grilling/SKILL.md) | 对计划、决策或想法逐轮追问，检验假设与设计取舍 | grilling、grill、方案压力测试 |
| `handoff` | [`handoff/`](handoff/SKILL.md) | 保存或加载 agent-to-agent 技术交接文件 | 保存进度、恢复进度、继续上次、load handoff、checkpoint |
| `in-your-own-words` | [`in-your-own-words/`](in-your-own-words/SKILL.md) | 重述用户目标与待解决的问题，核对需求理解 | 显式调用 /in-your-own-words |
| `kami` | [`kami/`](kami/SKILL.md) | 排版专业文档、幻灯片和产品落地页 | PDF 排版、简历、一页纸、PPT、Marp、landing page |
| `linuxdo-newsflash` | [`linuxdo-newsflash/`](linuxdo-newsflash/SKILL.md) | 只读 linux.do 前沿快讯列表，生成标题级日报 | linux.do 快讯、前沿快讯、linuxdo-newsflash |
| `linuxdo-opensource` | [`linuxdo-opensource/`](linuxdo-opensource/SKILL.md) | 筛选 linux.do 开源推广项目 Top 20，记录已展示项目 | 开源推广、linux.do 开源项目、linuxdo-opensource |
| `open-code-review` | [`open-code-review/`](open-code-review/SKILL.md) | 使用 ocr CLI 审查 Git 变更，按请求修复 | 代码审查、PR review、暂存区/工作区 review、分支对比 |
| `openai-weekly-blog` | [`openai-weekly-blog/`](openai-weekly-blog/SKILL.md) | 分析 OpenAI 本周 Research/Engineering 博客 | OpenAI blog this week、OpenAI 本周博客 |
| `pdf` | [`pdf/`](pdf/SKILL.md) | PDF 提取、生成、合并、拆分、表单处理 | PDF 分析、填表、合并、拆分 |
| `reddit-analyzer` | [`reddit-analyzer/`](reddit-analyzer/SKILL.md) | 筛选 Reddit 高质量技术帖子 | 分析 Reddit、AgentsOfAI 帖子 |
| `skill-creator` | [`skill-creator/`](skill-creator/SKILL.md) | 创建、修改、优化、评测 skills | 创建 skill、优化 skill、skill eval |
| `speak-human` | [`speak-human/`](speak-human/SKILL.md) | 结合上下文识别用户真正想问的问题 | 我看不懂了 |
| `sync-docs-index` | [`sync-docs-index/`](sync-docs-index/SKILL.md) | 同步文档目录索引和摘要，整理单篇文章 | 更新索引、同步文档摘要、整理文章 |
| `tap-adapter-author` | [`tap-adapter-author/`](tap-adapter-author/SKILL.md) | 为新站点或命令编写 TAP adapter | 写 TAP adapter、适配新网站 |
| `typesafe-ai` | [`typesafe-ai/`](typesafe-ai/SKILL.md) | 用 TypeSafe/Jev 的类型化判断构建 AI 功能 | 语义路由、排序、抽取、验证、AI 功能设计 |
| `understanding-grilling` | [`understanding-grilling/`](understanding-grilling/SKILL.md) | 基于证据检验对代码、方案、文章、论文或报告的理解 | 考我、理解答辩、检查我是否掌握 |
| `web-tech-article-analyzer` | [`web-tech-article-analyzer/`](web-tech-article-analyzer/SKILL.md) | 两遍阅读，分析单篇文章或讨论帖 | 单篇技术文章、Reddit、X、WeChat |
| `weread-skills` | [`weread-skills/`](weread-skills/SKILL.md) | 查询微信读书书籍、书架、笔记、书评和阅读统计 | 微信读书、搜索书籍、我的书架、划线、阅读统计 |
| `wiki-index-audit` | [`wiki-index-audit/`](wiki-index-audit/SKILL.md) | 审计 Wiki 检索入口、内容冗余和页面边界 | Wiki 健检、检索质量审计、减少重复、合并拆页 |

## Skills

### agent-cli-design

**用途：** 设计和构建 agent 友好的 CLI，覆盖审计、设计和实现三种模式。

**适合场景：**

- 评估现有 CLI 是否适合 AI agent 使用。
- 设计命令树、结构化输出、退出码、dry-run、幂等行为和错误信息。
- 为 Click、Cobra、Clap、argparse 等 CLI 框架做改造建议。

**示例：**

```text
帮我审计这个 CLI 是否适合 agent 使用。
设计一个支持 json 输出和 dry-run 的命令结构。
```

### aihot

**用途：** 通过 AIHOT 的匿名只读 API 获取中文 AI 资讯、日报、当前热点与话题检索结果。

**注意：** 不需要 API Key 或 MCP server；只向 `https://aihot.news/` 发 GET 请求，只根据返回内容回答。模型排行、Codex 额度重置等其他问题，先读取 API 使用说明，确认当前支持的能力。服务、数据和第三方原文的使用许可需另查服务条款，Skill 文件的 MIT 许可不覆盖这些内容。

**适合场景：**

- 查询今天或最近的 AI 新闻。
- 了解大模型、产品、论文、行业动态。
- 生成中文 AI 简报。

**示例：**

```text
今天 AI 圈有什么？
最近一周 AI 圈有什么重点？
最近 OpenAI/Anthropic/Google 发布了什么？
```

### anthropic-weekly-blog

**用途：** 通过 TAP 获取本周 Anthropic Engineering 博客及逐篇正文，生成保留每篇独立分析的中文技术报告。

**适合场景：**

- 汇总 Anthropic 本周工程文章。
- 分析每篇文章的技术价值和实现细节。

**示例：**

```text
分析本周 Anthropic 工程博客。
Anthropic weekly blog 有什么新文章？
```

**注意：** 按用户当前时区计算周日 00:00 至今天 23:59，以文章 `date` 字段筛选；报告保存到当前工作目录的 `anthropic-weekly-YYYY-MM-DD.md`，无新文章时不分析旧文。

### archify

**用途：** 生成独立 HTML 图和单页讲解。图支持交互探索、深浅色主题和多格式导出，默认播放动画，可在查看器切换为静态。

**适合场景：**

- 系统架构、基础设施、网络与安全拓扑。
- 工作流、API 调用时序、数据管道和生命周期/状态机。
- 数据表关系（ERD）、类关系、层级树、事件时间线和耗时瀑布图。
- 将 Mermaid 流程图、时序图、状态图、ER 图或类图转成可浏览图形。
- 把有明确结论和依据的解释、对比或排查结果做成单页 HTML，按需嵌入图、表格和步骤。

**示例：**

```text
根据这个仓库的实际代码画出请求生命周期。
把这段 Mermaid 时序图转成可交互 HTML。
把这个排查结论做成一页，画出请求时序。
```

**注意：** 需要反映真实实现时先查仓库证据；支持 PNG/JPEG/WebP/SVG/WebM 导出。

### bro

**用途：** 把上一条消息用无术语的人话重新表达，保持简短。

**适合场景：**

- 上一条说明太专业，想快速听懂重点。
- 不需要额外研究、制图或扩展解释，只需重述。

**示例：**

```text
/bro
```

**注意：** 设置了 `disable-model-invocation: true`，用于显式调用，不应自动触发。

### claude-weekly-blog

**用途：** 分析当前周 Claude 官网博客文章，并按北京时间过滤。

**适合场景：**

- 查看 Claude 本周发布内容。
- 生成 20-30 字中文摘要和原文链接。

**示例：**

```text
Claude 本周博客有哪些？
latest Claude posts
```

### code-walkthrough

从一个具体问题走读 Python、Java 或 TypeScript。报告是可离线打开的 HTML，图和实际源码可以双向定位。分析 Git 变更时可对照修改前后的源码与 diff。

- 查看请求如何跨文件执行、在哪个条件分支改变状态或走到异常路径。
- 核对一个提交或分支变更如何影响原有行为。

```text
走读这段 TypeScript 的请求重试流程，标出每次状态变化对应的源码。
对照当前分支和 main，做一份交互 HTML，解释这次改动如何影响超时处理。
```

生成报告需要 Python 3.9+，读取提交还需要 Git。

### deep-research

**用途：** 执行多轮研究：拆解问题、搜索、评估证据、发现缺口、处理矛盾并生成带引用报告。

**适合场景：**

- 需要多来源交叉验证的研究。
- 需要覆盖时效性、矛盾、深度、视角的综合分析。

**示例：**

```text
对这个主题做 deep research，给出证据和引用。
调查这个技术方向的主要方案、争议和最新进展。
```

### eli5

**用途：** 像面对完全不了解主题的人一样解释概念，用大图和少量文字生成 HTML 图解。

**适合场景：**

- 零基础理解陌生概念。
- 需要非常简单的图片解释，而不是术语密集的文章。

**示例：**

```text
/eli5 TCP 三次握手
用最简单的图解释什么是缓存。
```

### github-repo-analyzer

**用途：** 分析 GitHub 仓库的功能、技术栈、架构和亮点。

**适合场景：**

- 用户提供 GitHub 仓库 URL 并要求理解项目。
- 需要从 README、仓库元数据、官方文档综合生成中文报告。

**示例：**

```text
分析这个 GitHub 仓库：https://github.com/example/project
总结这个 repo 的技术栈和核心功能。
```

### goal-ready-coach

**用途：** 把尚不明确、需要小步推进的任务收敛为一个可交给 Agent 自主执行并客观验收的 Goal Contract，并在使用者显式确认后输出最终契约、落盘存档。

它维护一份 Readiness Ledger，从已有对话和安全、只读的调查中提取信息，不为 Agent 能自行查证的事实打扰用户。每轮只推进一个影响最大的阻塞项，按 `结果 → 验收 → 范围 → 决策权 → 上下文 → 停止条件` 的优先级排序。六项门槛全部 `READY` 才进入 `GOAL READY`，再输出自包含的 Goal Contract，等待使用者明确确认后将最终契约存入当前工作目录的 `goal-contracts/`。

![双队列 AI 任务工作流](assets/dual-queue-goal-workflow.svg)

上图说明：探索队列在 `goal-ready-coach` 驱动下逐项消除不确定性，通过 Readiness Gate 后转入 Goal 交付队列；两个队列的并行度都由人的容量（判定容量、验收容量）决定。SVG 源文件：`assets/dual-queue-goal-workflow.svg`

**适合场景：**

- 需求还没想清楚、想把任务问清楚再开始。
- 模糊输入（如"优化一下""做得更好"）需要收敛为可验收目标。
- 创建 Goal 前需要先把剩余不确定性压到 Agent 授权范围内。

**示例：**

```text
把这个需求转成 Goal。
任务还没想清楚，帮我用小步快跑问清楚。
优化一下后台查询性能，帮我变成 Goal。
```

**注意：** 澄清期间只做只读调查和无副作用验证，不会提前实现 Goal。确认契约后只负责输出与落盘，不调用 Goal 管理工具；创建或执行 Goal 时可直接引用契约文件。

### grilling

**用途：** 对计划、决策或想法进行多轮追问，按设计决策的依赖关系检查前提、取舍与隐含假设，直到双方达成共同理解。

**适合场景：**

- 技术方案评审前，检查设计取舍及其依赖的前提。
- 产品或其他决策落地前，明确尚未讨论的选择与分支。

**示例：**

```text
使用 $grilling，帮我压力测试这个 Agent 架构方案。
使用 $grilling，我准备重构任务调度模块，请逐轮追问我的设计取舍。
```

**关键机制：** 每轮集中询问前置决策已明确的问题，并给出推荐答案，优先确认会改变方案方向的决策，尤其是 Agent 代替用户作出的假设。收到回答后再展开依赖这些答案的后续问题。环境事实由 Agent 调查，设计决策由用户作出。

**选择边界：** `goal-ready-coach` 将模糊需求收敛为可执行的 Goal Contract；本技能检验方案与决策；`understanding-grilling` 检验对已有材料的理解，等用户回答后再核对证据。

**注意：** 用户确认已经达成共同理解前，不据此执行方案。

### handoff

**用途：** 保存或加载给 AI agent 使用的技术交接文件，让 agent 之间通过文件接力。

`handoff` skill 用于让 source agent 和 target agent 通过文件持续接力，而不是让用户做人肉中间层。它现在有两个模式：Save Mode 用于创建或更新 handoff，Load Mode 用于读取已有 handoff 并继续执行。

![Handoff Agent Relay](assets/handoff-agent-relay-infographic.png)

HTML 源文件：`assets/handoff-agent-relay-infographic.html`

**适合场景：**

- 保存进度、暂停、切换任务、上下文接近上限。
- 读取已有 handoff、恢复进度、继续上次任务。
- 让 Claude Code 和 Codex 等不同 agent 异步协作。
- 将 review findings、实现状态、失败尝试、验证命令沉淀为可执行上下文。

**关键机制：**

- 先判断是 `Save Mode` 还是 `Load Mode`；只有用户意图模糊时才询问。
- Save Mode 会明确 `Source agent`、`Target reader` 和 `Execution type`。
- Load Mode 会先定位 handoff 文件，再读取 `## 0. Handoff Routing` 和 `Next Agent's First Action`。
- handoff 文件自带 `How to read this handoff` 和 `Next Agent's First Action`。
- 继续接力时保留事实和决策，只更新 routing、progress、pending tasks 和 next action。
- 新建交接默认用 `YYMMDD-主题-handoff.md` 保存到当前目录，项目已有专门目录时沿用其约定。接力更新沿用原文件。
- 恢复时也查找已有的 `.handoffs/`，优先选择主题匹配的文件。无法安全判断时询问文件路径。

**示例：**

Save Mode:

```text
请生成 handoff。
目标读者：Codex
执行类型：code review
重点 review 当前 diff 的 bug、回归风险和缺失测试。
```

Load Mode:

```text
从 260531-auth-refresh-handoff.md 继续。
```

### in-your-own-words

**用途：** 用自己的话重述用户想达成的目标，以及正在尝试解决的问题。

**适合场景：** 在开始执行前核对 Agent 是否理解了需求。

**示例：**

```text
/in-your-own-words
```

**选择边界：** `bro` 简化上一条回复；本技能复述用户意图；需要通过持续追问把任务推进到可执行契约时，使用 `goal-ready-coach`。

### kami

**用途：** 排版专业文档和产品落地页，采用暖纸色、墨蓝强调色和衬线字体层级。

**适合场景：**

- 简历、作品集、一页纸、白皮书和信件。
- 幻灯片、Marp/Markdown slides 和 PDF 排版。
- 产品官网与 landing page。

**示例：**

```text
把这份简历排版成专业 PDF。
用这些要点做一页产品落地页。
把这篇文章整理成 Marp 幻灯片。
```

### linuxdo-newsflash

**用途：** 分析 linux.do「前沿快讯」板块列表，输出标题级中文日报。

**适合场景：**

- 查看前沿快讯的事件概述与趋势。
- 默认抓取北京时间前一天 00:00 至运行时刻，也可显式指定日期。
- 用脚本完成语义去重、清噪、分类和信息完整度评分。

**示例：**

```text
分析 linux.do 前沿快讯。
生成 2026-09-28 的 linux.do 快讯日报。
```

**注意：** 优先使用已登录的 Codex 内置浏览器读取分类列表 JSON，采集失败时依次尝试已登录 Chrome 的 Computer Use 和 Chrome DevTools MCP。采集范围限于列表标题与元数据。判断层默认 `auto`：有 `TYPESAFE_API_KEY` 使用 Jev，否则使用本地 LLM；本地策略不调用外部模型 API。

### linuxdo-opensource

**用途：** 从 linux.do「开源推广」标签列表筛选尚未展示过的项目，按个人兴趣、质量与互动组合评分，输出 Top 20。

**适合场景：**

- 发现符合个人兴趣的开源项目。
- 日常或定时筛选，避免重复推荐已展示项目。
- 通过脚本调整评分权重并保留跨日判断记录。

**示例：**

```text
筛选 linux.do 开源推广里最值得看的 20 个项目。
今天有哪些还没推荐过的 linux.do 开源项目？
```

**注意：** 判断层支持 Jev/本地 LLM 双策略。展示账本由脚本安全追加到 `~/.codex/automations/linux-do-open-source/memory.md`，不是纯只读操作。

### open-code-review

**用途：** 使用 alibaba/open-code-review 的 `ocr` CLI 审查 Git 变更，输出行级 review 意见。

**适合场景：**

- 审查暂存区、工作区、指定提交、PR 或分支差异。
- 按规则检查 bug、安全、性能和代码质量问题。
- 用户要求时，基于 review 结果应用修复。

**示例：**

```text
review 当前未提交改动，重点找 bug 和回归风险。
对比这两个分支，审查代码质量。
```

**注意：** 需先安装 `ocr`（如 `npm install -g @alibaba-group/open-code-review`）并配置受支持的 LLM provider；修复不是默认行为。

### openai-weekly-blog

**用途：** 分析 OpenAI 当前周 Research 和 Engineering 博客文章。

**适合场景：**

- 查看 OpenAI 本周技术文章。
- 按指定日期定位某一周。

**示例：**

```text
OpenAI 本周博客有哪些？
OpenAI weekly articles 20260314
```

### pdf

**用途：** PDF 文档处理工具集，包括提取文本和表格、创建 PDF、合并拆分、处理表单。

**适合场景：**

- 分析或生成 PDF。
- 填写 PDF 表单。
- 批量处理 PDF 文档。

**示例：**

```text
提取这个 PDF 的表格。
帮我填写这个 PDF 表单。
把这些 PDF 合并成一个文件。
```

### reddit-analyzer

**用途：** 分析 Reddit subreddit，筛选高质量技术帖子。

**适合场景：**

- 从 AgentsOfAI 等 subreddit 中筛选有价值内容。
- 按互动指标和内容质量排序 Top 10。

**示例：**

```text
分析 Reddit AgentsOfAI 的高质量帖子。
筛选这个 subreddit 里最值得看的技术讨论。
```

### skill-creator

**用途：** 创建、修改、优化和评测 skills。

**适合场景：**

- 从零创建一个新 skill。
- 优化已有 skill 的触发描述和工作流。
- 运行 eval 或 benchmark 检查 skill 表现。

**示例：**

```text
帮我创建一个用于分析技术播客的 skill。
优化这个 skill 的 description，让它更容易正确触发。
```

### speak-human

当你说「我看不懂了」，结合你前面问过的问题，找出你真正想弄清楚的是什么。

```text
我看不懂了。根据前面几轮，帮我找出我一直在问的核心问题。
```

### sync-docs-index

**用途：** 同步文档目录索引和摘要，或整理单篇文章。

**适合场景：**

- 文档目录新增或更新后，同步 README 索引。
- 给文章加摘要、任务入口、概念索引和交叉引用。
- 将修订章节合并回正文。

**示例：**

```text
帮我同步一下文档摘要。
新增了文章，需要更新目录索引。
整理这篇文章，把修订整合进去。
```

### tap-adapter-author

**用途：** 从侦察、pipeline 设计、安装到验证，完整编写 TAP adapter。

**适合场景：**

- 为新网站或新命令写 TAP 适配器。
- 需要浏览器侦察、登录状态、网络结构分析。

**示例：**

```text
帮我给这个网站写一个 TAP adapter。
把这个页面的数据做成 tap <site> <command>。
```

### typesafe-ai

**用途：** 用 TypeSafe 的 System One 模型（包括 Jev）提供类型化判断与概率，让代码组合语义能力，而不是依赖长文本生成后再解析。

**适合场景：**

- 语义路由、候选排序、字段抽取、证据验证。
- 将多个窄判断组合为评分、筛选或升级处理流程。
- 设计 AI 功能，或替换不稳定的 prompt-and-parse 步骤。

**示例：**

```text
用 TypeSafe 给这些候选项目打分，并让代码控制权重。
把这个 LLM 分类步骤改成类型化判断。
```

**注意：** 开始集成前读取实时官方文档与相关 cookbook。类型化接口不保证事实正确，概率阈值需在目标数据和业务后果上验证；凭据应保留在服务端。

### understanding-grilling

**用途**

围绕已有材料和可核对的证据逐轮提问，检验使用者能否解释机制、结论依据、取舍和适用边界，并推断条件变化后的结果。

**适合场景**

- 用实际 diff、调用路径和测试证据做代码答辩。
- 用方案、文章、论文、报告或操作流程做理解答辩。

**示例**

```text
使用 $understanding-grilling，考我这篇论文的实验结果能支持哪些结论。
使用 $understanding-grilling，基于本次 diff 考我重试与部分失败。
```

**关键机制**

默认每轮一题。先提问并等待回答，再按实际材料和证据核对推理。答辩通过只反映对所考内容的理解。只有用户明确把答辩通过设为合并、执行或发布的条件时，才增加对应的前提。

**选择边界**

用户要求“考我”或“理解答辩”时启用，普通阅读或交付流程按原请求执行。需要形成或敲定决策时，使用 `grilling`。

### web-tech-article-analyzer

**用途：** 对单篇 Web 文章或讨论帖做两遍阅读，按文章类型输出中文分析。

**适合场景：**

- 单篇技术文章深度分析。
- 分析一篇技术博客、论文、X/Twitter 或微信公众号文章，或一个 Reddit 讨论帖。
- 中文输出，保留英文技术术语。

**示例：**

```text
分析这篇技术文章：https://example.com/article
帮我读一下这篇 X 文章：https://x.com/thedankoe/status/2077513202527773093
```

### weread-skills

**用途：** 通过微信读书 Agent API Gateway 查询书籍、个人书架、笔记划线、书评、阅读统计和推荐。

**适合场景：**

- 搜索书籍，查看详情、目录与阅读进度。
- 查看个人笔记、热门划线和公开点评。
- 了解阅读时长与偏好，发现推荐好书。

**示例：**

```text
看看我的微信读书书架。
导出我在《三体》里的划线。
我这个月读了多久？
```

**注意：** 需要环境变量 `WEREAD_API_KEY`。调用前先读对应能力文档，每个请求上报 `skill_version`；遇到升级提示必须先暂停操作并完成升级。

### wiki-index-audit

**用途：** 审计 Markdown Wiki 的检索入口、内容冗余和页面边界，连着检查 README 路由、`关键认知索引.md` 和专题正文。

它与 `sync-docs-index` 分工：后者执行摘要、标题和路由同步；本 Skill 判断入口与页面边界是否合理。字数、关键词重合与跳转次数只产生候选，不能单独证明需要合并或拆页。

**适合场景：**

- 定期或大规模新增、重构后进行 Wiki 健检。
- 排查检索入口失效、重复维护、边界模糊与跨页面矛盾。
- 评估过度拆分或内容拥挤，先考虑路由、标题和引用等最小改动。

**关键机制：**

- 先运行机械扫描，再按主题连读导航、卡片和正文进行语义复核。
- 报告区分全库机械扫描、导航浏览与实际正文复核范围，不能用部分阅读宣称全库健康。
- `--mode quick/full` 只兼容旧命令，均执行同一扫描；退出码 0 表示扫描成功，不代表 Wiki 健康。
- 默认只报告，临时输出放 `/tmp`。用户确认具体变更集后才修复，并复跑扫描、重读受影响主题。
- 有真实查询案例时重走检索路径；没有时明确说明实际查询效果未验证，不构造固定召回测试。

**示例：**

```text
帮我审计 Wiki 的检索入口和页面边界。
检查这些页面是否重复维护同一流程，给出最小变更集。
评估这篇文章是否需要拆页，先只报告。
```

**注意：** Automation 同样停在报告阶段。基线仅作规模参考，刷新基线不能代表语义问题已解决。

## Repository Layout

```text
.
├── README.md
├── assets/
│   ├── dual-queue-goal-workflow.svg
│   ├── handoff-agent-relay-infographic.html
│   └── handoff-agent-relay-infographic.png
├── <skill-name>/
│   ├── SKILL.md              # 技能入口；anthropic-weekly-blog 在 Git 中为 skill.md
│   ├── scripts/              # 可选：执行脚本
│   ├── references/           # 可选：参考资料
│   ├── assets/               # 可选：模板、字体等技能资源
│   └── agents/               # 可选：客户端元数据
└── .system/                  # 本地系统技能，Git 忽略
```

## Maintenance Notes

- 新增、删除或重命名 skill 后，同步技能总数、`Skill Index`、`Skills` 和相关任务入口；检查相对链接与 Git 中记录的文件名大小写，避免跨平台失效。
- Skill 名称取自 `SKILL.md` 的 `name`，目录名可能不同；`.system/` 和 `.env` 被 Git 忽略，不要纳入提交。
- 外部 CLI、网络权限和 API Key 等前置条件以各 skill 的执行规则为准；不要在仓库中保存密钥。
- 需要展示仓库级图示时，将图片或 HTML 源放在根目录 `assets/`，再从 README 引用；复杂图示优先嵌入截图并保留源文件。
- 不要为了人类说明去改写 `SKILL.md`；`SKILL.md` 应保持 agent 可执行规则。
