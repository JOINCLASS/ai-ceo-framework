# AI-CEO Framework

[English](README.md) | [日本語](README.ja.md) | **[中文](README.zh-CN.md)**

![License: MIT](https://img.shields.io/github/license/JOINCLASS/ai-ceo-framework)
![GitHub stars](https://img.shields.io/github/stars/JOINCLASS/ai-ceo-framework?style=social)
![GitHub last commit](https://img.shields.io/github/last-commit/JOINCLASS/ai-ceo-framework)

## 用 Claude Code 运营你的整个公司

**15 个 AI 智能体 + 6 个生产级技能 + 审批流水线。一人公司，大部分业务由自动化完成。**

---

### 在真实公司中运行

AI-CEO Framework 正在运营一家真实的公司。以下是截至 2026-11-11 可以核实的数据：

| 指标 | 数据 | 测量方式 |
|------|------|----------|
| 投入生产 | **2026-02-16**（约 9 个月） | 运营仓库的第一次提交 |
| 由自动化完成的提交 | **90%**（470 次中的 424 次） | 最近 90 天，以 `auto:` 开头的提交 |
| 定时任务 | **32 个** | 运行中的 `launchd` 任务 |
| 管理部门 | **11 个** | 开发、市场、销售、财务、法务、客户成功、人力、出版、增长、咨询、商务拓展 |
| 本仓库提供的 AI 智能体 | **15 个** | `agents/` 中的文件 |
| 本仓库提供的可复用技能 | **6 个** | `skills/` 中的目录 |

运行成本为 Claude Code Max 订阅加上无头运行的按量计费。按量部分并不固定，随着自动化的增加而增长。

实际运营的公司使用 17 个智能体和 13 个技能。多出的部分是本公司特有的（出版流水线、外呼销售），不在此分发。

本 README 的早期版本曾写有"98% 的业务运营""2025 年起（1 年以上）""约 $250/月"。98% 从未经过测量，"2025 年起"是错误的。现已替换为可以核实的数据。

一位 CEO。零名员工。由 Claude Code 驱动的完整高管团队。

---

## 包含内容

### 15 个 AI 智能体（`agents/`）

每个智能体都有明确的角色定位、专业能力、工作流程、输出模板和质量检查机制。

| 智能体 | 职位 | 核心能力 |
|--------|------|----------|
| **CTO** | 首席技术官 | 迭代计划、代码审查、架构决策、紧急修复管理 |
| **CMO** | 首席营销官 | 内容策略、SEO、广告投放、社交媒体、数据分析 |
| **CFO** | 首席财务官 | 月度损益表、成本优化、发票管理、现金流预测 |
| **CSO** | 首席销售官 | 销售漏斗管理、方案撰写、获客策略、CRM |
| **Legal** | 法务总监 | 合同审查、合规检查、OSS 许可证审计、服务条款/隐私政策 |
| **CS Lead** | 客户成功负责人 | 问题升级管理、FAQ、用户引导优化、NPS |
| **HR** | 首席人力官 | 智能体能力审计、培训计划、绩效评估 |
| **Publisher** | 出版总监 | 书籍策划、写作、质量评分、多渠道出版 |
| **Content Engine** | 内容制作人 | SEO 文章、书籍、落地页文案、广告文案、社交媒体帖子 |
| **Growth** | 增长黑客 | 漏斗优化、A/B 测试、变现策略、定价 |
| **Consulting** | 咨询副总裁 | AI 自动化咨询、诊断分析、方案提案 |
| **BizDev** | 商务拓展 | 线索挖掘、合作伙伴开发、增购策略 |
| **Tax Accountant** | 税务顾问 | 记账凭证、报税准备、节税策略、合规日历 |
| **Morning Digest** | 每日简报 | 汇总各部门状态，生成 CEO 早间摘要 |
| **Setup Wizard** | 初始化向导 | 以问答形式完成初始设置，自动生成全部配置文件 |

### 6 个技能（`skills/`）

可复用、可调用的技能定义，供智能体在执行特定任务时调用。

| 技能 | 用途 |
|------|------|
| `validate-hypothesis` | 6 阶段商业假设验证（避免做出没人需要的产品） |
| `write-blog` | 博客文章创作，附带平台适配评分（75 分及格线） |
| `polish-content` | 博客内容的编辑打磨与质量提升 |
| `upgrade-automation` | 检测 Claude Code 新功能并升级你的自动化体系 |
| `generate-cover` | 使用 HTML+CSS+Playwright 生成书籍封面 |
| `ai-ceo-command-execution` | `/ai-ceo:init`、`morning`、`status`、`approve`、`reject` 的执行步骤（从 `CLAUDE.md` 中拆出，仅在使用时加载） |

### 编排器（`CLAUDE.md`）

整个系统的大脑。一份 CLAUDE.md 文件即可：

- 理解自然语言请求，将其路由到对应部门
- 管理对外操作的审批流水线
- 协调跨部门任务
- 对新举措强制执行假设验证关卡
- 维持精简的上下文占用（10-15% 使用率）

### 管控文件（`steering/`）

| 文件 | 用途 |
|------|------|
| `permissions.md` | 权限级别（read-only / draft / execute）、成本阈值、部署规则 |
| `policies.md` | 安全、质量、成本管理、开发流程、合规等制度 |
| `daily-plan.md` | 无人值守部门按每日计划工作的规则 |

### 无人值守部门（`org/`、`scripts/`）— 可选

在你不盯着的时候，让部门在护栏之内推进工作：

- **每个部门一个 YAML**（`org/*.yaml`）：作为大脑的智能体、模型与 effort、允许与禁止的工具、单次运行的时间上限，以及验收标准（`quality_gate`）
- **每日计划**（`.company/daily-plan/YYYY-MM-DD.md`）：`scripts/run-department.sh <部门>` 从今天的计划中为每个部门分配下一项任务。计划之外的事不做
- **独立的质量关卡：** 部门把任务标记为 done 后，由一个没看过执行者对话的只读智能体检查实际成果。第一次不合格会附理由退回一次，第二次标记为 failed
- **部门协作：** 在任务中写 `(after: #3)`，它会等到 #3 完成后再开始（开发部先做，市场部再发布）
- **审计日志：** 所有运行与判定都记录在 `.company/scripts/logs/events.jsonl`

`scripts/run-department.sh` 由 cron 或 launchd 启动。需要安装了 PyYAML 的 Python 3。详见 `org/README.md` 和 `steering/daily-plan.md`。

### 办公室画面（`office/`）— 可选

用 3D 办公室实时展示每个部门正在做什么：工作中、等待许可、完成或出错。由 Claude Code 钩子驱动，并读取 `.company/scripts/logs/events.jsonl`，因此无人值守运行和质量关卡的判定（通过的勾选或退回）也会即时显示。只读的 **Today** 面板显示今天的计划和待审批事项。

```bash
node office/server.mjs          # http://localhost:4317
node office/server.mjs --demo   # 无需 Claude，播放模拟事件
```

![办公室画面](docs/office.png)

单个 Node 文件，无依赖，默认只监听 localhost。设置与钩子：[`office/README.md`](office/README.md)（英文）

### 安装脚本（`setup.sh`）

5 分钟完成安装。运行脚本，回答几个问题，你的 AI-CEO Framework 就上线了。

---

## 架构

```mermaid
flowchart TD
    CEO["CEO（你）"]
    ORC["CLAUDE.md\n（编排器）"]
    
    CEO -->|自然语言| ORC
    
    ORC --> CTO["CTO Agent\n迭代, 代码审查"]
    ORC --> CMO["CMO Agent\n内容, SEO, 广告"]
    ORC --> CFO["CFO Agent\n损益, 发票"]
    ORC --> CSO["CSO Agent\n销售漏斗"]
    ORC --> LGL["Legal Agent\n合同, 合规"]
    ORC --> PUB["Publisher Agent\n书籍, 多渠道"]
    ORC --> MORE["+ 其他 9 个智能体..."]
    
    ORC --> HYP["假设验证"]
    ORC --> APQ["审批\n流水线"]
    
    HYP -->|执行 / 放弃| ORC
    APQ -->|CEO 批准| EXE["执行"]
    APQ -->|CEO 驳回| REJ["驳回 + 反馈"]
    
    style CEO fill:#f9a825,stroke:#f57f17,color:#000
    style ORC fill:#1565c0,stroke:#0d47a1,color:#fff
    style HYP fill:#7b1fa2,stroke:#4a148c,color:#fff
    style APQ fill:#c62828,stroke:#b71c1c,color:#fff
    style EXE fill:#2e7d32,stroke:#1b5e20,color:#fff
```

## 运作原理

### 审批流水线

所有对外操作（邮件、社交媒体帖子、发票、部署）都会经过：

1. **智能体创建草稿**，写入 `approval-queue.md`
2. **CEO 审核**，执行 `/ai-ceo:approve <id>` 或 `/ai-ceo:reject <id> "reason"`
3. **通过审批的事项自动执行**

这能防止 AI 发出尴尬的邮件，或把有问题的代码部署到生产环境。

### 带质量关卡的无人值守执行（可选）

```mermaid
flowchart LR
    P["早上的计划"] --> R["run-department.sh"] --> W["智能体推进任务"] --> G{"质量关卡\n（只读的独立智能体）"}
    G -->|pass| D["完成"]
    G -->|reject| F1["第一次不合格：\n附理由退回 todo"] --> W
    G -->|reject again| F2["第二次不合格：\nfailed"]
```

1. **计划** `.company/daily-plan/YYYY-MM-DD.md` 为每个部门列出 0-3 项任务，每项都有"完成条件"
2. **`scripts/run-department.sh <部门>`**（由 cron/launchd 启动）把下一项任务交给部门，并按 `org/<部门>.yaml` 中的模型、工具和时间上限运行智能体
3. **一个没看过执行者对话的独立智能体**，按完成条件和部门的 `quality_gate` 检查实际成果
4. **任务之间可以有先后：** 写 `(after: #3)` 就会等 #3 完成

cron 示例（每 10 分钟，开发部）：

```
*/10 9-18 * * * cd /path/to/your-project && .company/scripts/run-department.sh dev
```

### 假设验证关卡

在启动任何新产品、新广告渠道或重大投资之前：

1. **Phase 0**：创意来源检查（来自客户需求还是自我想象？）
2. **Gate 1**：市场存在性确认（需要数据支撑）
3. **Gate 2**：客户/竞品访谈（至少 3 家）
4. **Gate 3**：访谈结果评估（事实强度评分）
5. **Gate 4**：支付意愿验证（意向书、预购、书面承诺）
6. **Gate 5**：最小可行测试（无代码验证）
7. **决策**：执行 / 放弃 / 撤退（附带经验总结）

最多重试 2 次。如果两次都失败，将生成撤退报告。这能防止你做出没人需要的产品。

---

## 快速上手（5 分钟）

### 1. 克隆并安装

```bash
git clone https://github.com/JOINCLASS/ai-ceo-framework.git

# 在你的项目目录中运行安装脚本（不要在框架仓库内运行）
cd your-project
bash ../ai-ceo-framework/setup.sh
```

脚本会把 `CLAUDE.md`、`.claude/agents/`、`.claude/skills/` 和 `.company/`（steering、部门定义、脚本）复制到你的项目中。

### 2. 回答设置问题

脚本会询问你：
- 公司名称和你的姓名（必填）
- 每月 AI 预算和单项自动批准上限
- 记账、营销和数据分析工具
- 内容路径、出版平台和目标读者

除前两项外都有默认值，按回车即可采用。
然后打开 Claude Code 运行 `/ai-ceo:init`：它会询问你的业务和产品，并生成 `VISION.md`、`STATE.md`、`ROADMAP.md` 以及各部门和产品的状态文件。

### 3. 开始使用

在你的项目目录中打开 Claude Code，直接用自然语言交流即可：

```
> "今天公司情况怎么样？"
> "写一篇关于 AI 自动化的博客"
> "跑一个开发迭代"
> "审查一下这份合同：[粘贴内容]"
> "给客户 X 生成一张发票"
> "我们的营销 KPI 是多少？"
```

或者使用显式命令：

```
> /ai-ceo:morning          -- 每日早间简报
> /ai-ceo:status           -- 快速查看状态
> /ai-ceo:dev:sprint       -- 运行开发迭代
> /ai-ceo:mkt:content-plan -- 月度内容日历
> /ai-ceo:fin:monthly-report -- 月度损益报告
> /ai-ceo:approve AQ-001   -- 审批待处理事项
```

---

## 目录结构

安装完成后，你的项目将包含：

```
your-project/
  CLAUDE.md                          # 编排器（系统大脑）
  .claude/
    agents/
      cto-agent.md                   # 15 个智能体定义
      cmo-agent.md
      ...
    skills/
      validate-hypothesis/SKILL.md   # 6 个技能定义
      write-blog/SKILL.md
      ...
  .company/
    VISION.md                        # 使命与愿景
    STATE.md                         # 当前经营状态
    ROADMAP.md                       # 季度路线图
    approval-queue.md                # 待审批事项
    steering/
      permissions.md                 # 权限级别与阈值
      policies.md                    # 公司制度
      brand.md                       # 品牌规范
      tech-stack.md                  # 技术栈约定
      daily-plan.md                  # 每日计划规则
    products/
      {product-name}/
        STATE.md                     # 单产品状态
    departments/
      dev/STATE.md                   # 各部门状态
      marketing/STATE.md
      sales/STATE.md
      finance/STATE.md
      cs/STATE.md
      legal/STATE.md
      hr/STATE.md
      publishing/STATE.md
      consulting/STATE.md
    decisions/
      {YYYY-MM}.md                   # CEO 决策日志
    org/                             # 部门定义（智能体、模型、工具、质量关卡）
      dev.yaml
      sales.yaml
      ...
    scripts/                         # 无人值守执行与质量关卡
      run-department.sh
      lib/
    daily-plan/
      {YYYY-MM-DD}.md                # 今天的计划
```

---

## 常见问题

**问：这个框架支持 Claude Code 免费版吗？**
答：框架本身兼容所有 Claude Code 方案。但子智能体（使用 Agent 工具）需要 Claude Code Max（$100/月）或带 Anthropic API 密钥的 Claude Code。为获得最佳体验，推荐使用 Claude Code Max。

**问：框架支持哪些语言？**
答：框架模板为英文。所有智能体定义和命令均以英文编写。安装完成后，你可以自定义智能体以支持任何语言。

**问：我可以添加自己的智能体吗？**
答：可以。在 `.claude/agents/` 中创建一个新的 `.md` 文件，遵循相同格式（frontmatter + 角色定位 + 工作流程 + 质量检查）。编排器会自动发现它。

**问：可以删除不需要的智能体吗？**
答：可以。直接删除智能体文件即可。编排器会优雅地处理缺失的部门。

**问：这和直接写一个很长的 CLAUDE.md 有什么区别？**
答：三个关键区别：（1）编排器通过委派子智能体将自身上下文保持在 10-15%，而不是把所有内容塞进一个提示词里。（2）审批流水线防止 AI 擅自执行对外操作。（3）每个智能体都有专业知识、质量检查和输出模板，这是单一 CLAUDE.md 无法维持的。

**问：我的数据安全吗？**
答：所有数据都保存在你本地的 `.company/` 目录中。除了 Claude Code 正常的 API 调用外，不会向任何地方发送数据。框架内置了安全策略和权限控制。

**问：可以用于团队（而非一人公司）吗？**
答：框架为一人公司设计，但也适用于小型团队。审批流水线天然支持单一决策者（CEO）模式。对于更大的团队，你可能需要自定义审批流程。

**问：智能体失败了怎么办？**
答：内置错误处理机制：最多重试 3 次并反馈错误信息，然后通过审批队列升级给 CEO。错误日志会写入各部门的 error-log.md。无人值守执行时，超过 `max_minutes` 的运行会被中止并标记为 failed；标记为 done 的任务要通过质量关卡检查后才算完成。

---

## 了解背景（日文书籍）

本框架在真实公司中的运营记录已整理成一本日文书籍：[Claude Codeで会社を動かす](https://zenn.dev/joinclass/books/claude-code-ai-ceo)（Zenn 上有免费章节）。

---

## 专业支持

需要帮助为您的公司配置 AI-CEO Framework？JoinClass LLC 提供咨询服务：

- **免费30分钟AI诊断** — 我们分析您的业务流程，找出AI自动化效果最大的前3个领域
- **定制配置** — 根据您的具体业务需求配置框架
- **持续支持** — 每月AI运营优化顾问

[预约免费诊断 →](https://joinclass.co.jp/#cta)

---

## Before / After

| | 没有 AI-CEO | 使用 AI-CEO |
|---|---|---|
| **设置** | 一个巨大的 CLAUDE.md 塞下所有内容 | 15 个专业智能体 + 精简编排器 |
| **上下文使用** | 瞬间消耗 100% | 编排器仅占 10-15%，其余委派 |
| **对外操作** | AI 随意发邮件、部署 | 审批流水线：草稿 -> 审核 -> 执行 |
| **错误处理** | 错误被默默忽略 | 自动重试 3 次，然后上报 CEO |
| **新举措** | 先做再说，验证靠后 | 假设验证关卡（6 个阶段） |
| **质量** | 没有标准 | 每个智能体独立质量检查 + 评分阈值 |
| **扩展** | 全部重写 | 添加一个 `.md` 文件，编排器自动发现 |

---

## 这个框架的本质

这不是一个提示词合集。这是一套**用 AI 运营公司的生产级操作系统**。每一个智能体、每一条工作流程、每一项质量检查，都经过了自 2026 年 2 月以来的日常使用打磨。我们最常用的是假设验证技能：2026 年 8 月，它参与了将公司收缩为三项业务、撤出五个产品的决策。

这是用 Claude Code 运营整个公司的提炼经验 -- 踩过的坑、修过的 bug、以及那些经受住考验的框架。

---

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=JOINCLASS/ai-ceo-framework&type=Date)](https://star-history.com/#JOINCLASS/ai-ceo-framework)

---

## 贡献

欢迎贡献！无论是 Bug 报告、功能建议还是 Pull Request，所有参与都很有价值。

- **Issues**：发现 Bug 或有想法？请 [提交 Issue](https://github.com/JOINCLASS/ai-ceo-framework/issues)。
- **Pull Requests**：Fork 仓库，进行修改，提交 PR。请保持修改聚焦，并附上清晰的说明。
- **Discussions**：问题或想法还不够成为 Issue？欢迎发起 [Discussion](https://github.com/JOINCLASS/ai-ceo-framework/discussions)。

---

## 许可证

MIT License。详情请参阅 [LICENSE](LICENSE)。

---

用 Claude Code 构建。在生产环境验证。为你的公司准备就绪。
