---
author: "hipldz"
category: "agent-architecture"
csdn: ""
date: "2026-12-04"
gitee: ""
github: ""
juejin: ""
serialNo: 100
status: publish
summary: "从 ChatGPT Dot 的使用体验出发，对照几款 Agent 产品，梳理个人助理、主动触发、跨会话持续执行和多 Agent 协作的设计。"
tags:
  - "AI Agent"
  - "ChatGPT Dot"
  - "Proactive Agent"
  - "DeepSeek Harness"
  - "Agent Team"
thumbnail: "/api/v1/website/image/agent-architecture/next-generation-agents-cover.webp"
title: "下一代 Agent 形态？"
---

**你已经是一个成熟的 Agent，要慢慢地学会自己打工了**

<iframe
  src="https://player.bilibili.com/player.html?isOutside=true&aid=117726831969344&bvid=BV1qokpzDEgU&cid=44158618605&p=1"
  title="B站视频"
  style="display: block; width: 100%; aspect-ratio: 16 / 9; border: 0;"
  scrolling="no"
  allowfullscreen
></iframe>


我最近（2026 年 12 月）轻度用了一下 ChatGPT Dot，又想起来，其他大厂也有类似的东西，而且也是下半年才发布的。GitHub 上好像也有不少爆火的项目跟这些有关，例如 `ai-memory`。那就得思考一下了，这些都是在做啥呢？我不断和 GPT 对线，最后整理出了四个概念：Proactive Agent、DeepSeek Super-Agent、Agent Team、Personal Agent。这里就聊聊它们。

![AI Memory 的 GitHub 仓库页面](/api/v1/website/image/agent-architecture/next-generation-agents-figure-01.webp@original)

*图 1 · AI Memory 的 GitHub 仓库页面* [AI Memory 仓库](https://github.com/akitaonrails/ai-memory)

但是老规矩了，聊之前先看我个人的结论了，知道大家时间有限哈，也不想看太多的AI视频，哈哈哈

## 前言

### Agent 也要打工

代入一下我自己的身份，作为一个职场打工人，我日常会受到:

1. 做不完的工作，老板希望你没日没夜的干活

2. 随时切换任务，手上的先放一放，你又要去干新的了，例如你在上班，赶快去拿外卖吧，哈哈哈

3. 情绪稳定，脑瓜子清楚，拿完外卖吃饱饭要记住自己之前是做啥的，我在哪 我是谁，我要做什么！

4. 主动干活，别闲着... ...

那如果现在的Agent这么成熟，直接来帮我打工是不是就更好了，哈哈哈

所以，了解一下GPT对这些的定义：Proactive Agent、DeepSeek Super-Agent、Agent Team、Personal Agent 概念或者是产品的定义是这样的:

| 概念 | 它主要回答什么问题？ | 关注点 |
| --- | --- | --- |
| Personal Agent | 服务谁？ | 个人目标、偏好、记忆、应用和权限 |
| Proactive Agent | 什么时候主动行动？ | 事件感知、主动判断、主动推进 |
| DeepSeek Super-Agent | 如何长期持续运行？ | 跨 Session 连续性、并发、持久化、恢复 |
| Agent Team | 多个 Agent 怎么协作？ | 角色分工、任务协调、消息通信、验证 |

是不是感觉 这些技术目的都是在向长期高效更符合一个办公室上班的打工人样子的Agent发力呢。 哈哈哈

### Agent 下一步？

个人观点:  Agent 系统应该能够做非常长期、非常可靠的事情了,也就是一个不偏不倚没日没夜的更了解你要做什么的工具人样子，GPT总结是6点，可以看看:

1. **Long-horizon execution**：任务能不能跨越几天、几周，暂停后还能恢复？

2. **Memory & context**：它能不能记住项目背景，又不把不同项目的上下文混在一起？

3. **Dynamic orchestration**：什么时候单 Agent 就够了，什么时候需要创建 Worker 或召集 Team？

4. **Proactive behavior**：它能不能发现重要变化，但又不制造一堆无用提醒？

5. **Trust & governance**：它能不能在权限边界内执行，重要操作让人确认，事后还能审计？

6. **Evaluation**：它能不能证明任务做对了，而不只是看起来像完成了？

### Agenda

所以，我已经读完了结论，下面的内容就是聊

1. Agent产品大概体验起来是什么样的

2. 概念背书环节: Proactive agent, DeepSeek Super Agent, Agent Team的背书知识

感兴趣的小伙伴继续读吧，毕竟搜集资料还是很花时间的，哈哈哈

## Agent产品

### ChatGPT Dot - 主动式 AI 个人助理

不是都已经有了 Codex 了吗 还需要这个做什么？

![ChatGPT Dot 界面截图](/api/v1/website/image/agent-architecture/next-generation-agents-figure-02.webp@original)

*图 2 · ChatGPT Dot 界面截图*

我在 OpenAI 帮助中心找到了这段介绍。

> Your dot is a proactive assistant in ChatGPT that can help you take a project from an idea to work you can use. Give it a goal, share the context, and it can keep making progress between conversations.
>
> With its own computer and the apps you connect, your dot can research, create, and follow through on tasks. It starts with context from ChatGPT memory and learns how you like to work. You choose what it can do on its own, review its work, and give feedback or change direction as you go. You can pause it at any time.

![OpenAI 帮助中心的 ChatGPT Dot 官方介绍](/api/v1/website/image/agent-architecture/next-generation-agents-figure-03.webp@original)

*图 3 · OpenAI 帮助中心的 ChatGPT Dot 官方介绍* [OpenAI 帮助中心](https://help.openai.com/en/articles/20001530-getting-started-with-your-dot)

这个helper说白了就是定义dot是一个主动式 AI 个人助理**（Proactive AI Agent）**

- 普通 ChatGPT：你提出问题，它回答问题。

- ChatGPT Dot：你给它一个长期目标，它可以持续工作、主动跟进、记住项目进展，并在需要你决策时通知你。

### Meta Muse - 把个人助理做成一个有自己电脑的 Agent

![Meta Muse 官网页面](/api/v1/website/image/agent-architecture/next-generation-agents-figure-04.webp@original)

*图 4 · Meta Muse 官网页面* [Muse 官网](https://muse.ai/)

Meta 在官方发布文章中直接把 Muse 称为 **personal AI agent**。它不只是回答问题，而是接手任务、把长期目标变成行动计划。

它的产品设计有几个值得注意的点：

- 每个用户都有自己的 Muse Secure VM（一台隔离的云端 Linux 电脑和浏览器）。

- 可以连接日常使用的 App，在授权范围内完成操作。

- 会记住对用户有用的上下文，并主动提出建议。

- 发送邮件、购买商品等重要操作需要用户确认，并提供操作记录。

这就不只是“聊天框里有一个模型”了，而是一个有运行环境、有工具、有记忆、有权限边界的个人 Agent。

官方入口：

- [Muse 官网](https://muse.ai/)

- [Introducing Muse: The World’s First Personal AI Agent Built for Everyone（Meta，2026-09-08）](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/)

- [Muse 安全与隐私设计](https://muse.ai/security-and-privacy)

### Grok Bot - 一组 AI 同事

![Grok Bot 产品页面](/api/v1/website/image/agent-architecture/next-generation-agents-figure-05.webp@original)

*图 5 · Grok Bot 产品页面* [Grok Bot 产品页](https://grok.com/product/bot)

xAI 对 Grok Bot 的定义非常直接：**“your team of always-on agents”**。也就是说，它从产品定位上就不是单个聊天机器人，而是一组可以接活的 AI teammates。

官方介绍里提到：

- 每个 Bot 有自己的云端电脑，可以登录用户授权的工具和网站。

- 可以把工作像交给同事一样发给 Bot。

- 多个 Bot 可以并行工作，也可以互相发送消息、共享上下文。

- 可以设置一个类似 Chief of Staff 的 Bot，再搭配负责收件箱、费用、招聘、Bug 或运营的专业 Bot。

- 重要节点再回来找人确认。

这个产品特别适合用来理解 **Agent Team + Always-on Agent** 是什么样子。

官方入口：

- [Grok Bot 产品与发布文章](https://grok.com/news/introducing-grok-bot)

### Manus 2.0 + Cue - 个人 Agent 和 Agent Team

![Manus Cloud Computer 宣传图](/api/v1/website/image/agent-architecture/next-generation-agents-figure-06.webp@original)

*图 6 · Manus Cloud Computer 宣传图*

Manus 2.0 的官方介绍里有几个关键词：

- **Cascade**：Manus 自己的 Agent Harness。

- **Cloud Computer**：给需要长期运行的项目或自动化任务提供独立环境。

- **Automations**：不只按时间触发，也可以由新邮件、日历事件、Slack 消息、Notion 更新等事件触发。

- **Manus Studio**：把文档、表格、网站、代码、游戏和视频等创作工作放在同一工作空间里。

![Manus 2.0 Automations 官方示意图](/api/v1/website/image/agent-architecture/next-generation-agents-figure-07.webp@original)

*图 7 · Manus 2.0 Automations 官方示意图*

另外，Manus 2.0 同时推出了 Cue：一个面向个人 Agent 的独立 App。Manus 官方介绍 Cue 时，还演示了多个 Agent 在一个群聊里围绕共同目标分工：一个找场地、一个做 shortlist、一个准备 deck。

所以 Manus 不是只对应一个分类：它同时覆盖通用任务执行、个人 Agent、事件触发自动化和多 Agent 协作。

官方入口：

- [Manus 官网](https://manus.im/)

- [Introducing Manus 2.0（2026-09-28）](https://www.manus.im/blog/introducing-manus-2-0)

- [Manus Blog](https://www.manus.im/blog)

### Google Antigravity — 面向软件开发的 Agent 工作台

![Google Antigravity Agent Manager 官方截图](/api/v1/website/image/agent-architecture/next-generation-agents-figure-08.webp@original)

*图 8 · Google Antigravity Agent Manager 官方截图*

Google 2026 年 11 月在 antigravity 的更新还介绍了 Orchestrator、`/swarm` 和 Remote Agents 等多 Agent / 远程工作能力。

![Google 博客中的软件工程 Agent 配图](/api/v1/website/image/agent-architecture/next-generation-agents-figure-09.webp@original)

*图 9 · Google 博客中的软件工程 Agent 配图* [Google 博客](https://blog.google/innovation-and-ai/technology/developers-tools/google-antigravity-varun-mohan/)

官方入口：

- [Google Antigravity 官网](https://antigravity.google/)

- [Build with Google Antigravity（Google Developers Blog）](https://developers.googleblog.com/build-with-google-antigravity-our-new-agentic-development-platform/)

- [How agents are reshaping software engineering（Google，2026-11-30）](https://blog.google/innovation-and-ai/technology/developers-tools/google-antigravity-varun-mohan/)

### Claude Code Agent Teams — 多个 Claude 实例组成一个工程团队

这个也比较经典了

![Claude Code Agent Teams 文档截图](/api/v1/website/image/agent-architecture/next-generation-agents-figure-10.webp@original)

*图 10 · Claude Code Agent Teams 文档截图*

Anthropic 的 Claude Code 文档把 Agent Teams 解释为：多个 Claude Code 实例作为一个团队协同工作，有共享任务、Agent 间消息和集中管理。

一个 Session 作为 Team Lead，负责协调、分配任务和汇总；其他 Teammates 各自有独立 Context Window，可以互相通信，也可以直接接受人的消息。

官方特别提醒：Agent Teams 目前仍是 **experimental**，默认关闭；它会增加协调开销和 Token 消耗。适合能真正并行的研究、代码审查、不同假设排查和跨层开发；如果任务严格串行、大家要改同一个文件，未必更好。

官方入口：

- [Claude Code Agent Teams 文档](https://code.claude.com/docs/en/agent-teams)

- [Building a C compiler with a team of parallel Claudes（Anthropic，2026-02-05）](https://www.anthropic.com/research/building-c-compiler)

- [Building effective agents（Anthropic，2024-12-19）](https://www.anthropic.com/research/building-effective-agents)

### DeepSeek Harness — Super-Agent 的架构探索

这个也是超级火热的概念 从10.30号发出到现在热度都还是很高， 注意这玩意现在还是一个概念的文章，没有做这样的产品哈,这个概念很好，后面有一个专门聊这个，这里也就记一下

![DeepSeek Harness 插件管理界面](/api/v1/website/image/agent-architecture/next-generation-agents-figure-11.webp@original)

*图 11 · DeepSeek Harness 插件管理界面*

- [DeepSeek Harness 官网](https://www.deepseek.com/harness/)

- [DeepSeek Harness GitHub](https://github.com/deepseek-ai/deepseek-harness)

- [dsh-superagent-prototype](https://github.com/deepseek-ai/dsh-superagent-prototype)

所以， 这些产品表现的形态会是下一个 Agent 发力点吗？ 发力的方向是什么？ 这个值得一起来讨论讨论

## Proactive Agent

### 什么是 Proactive Agent

**Proactive Agent（主动式 Agent）强调的是行为方式：它不只等用户发出下一条指令，而是能在授权范围内观察事件、判断相关性，并主动推进值得处理的事情。**

![Proactive Agent 工作流程示意图](/api/v1/website/image/agent-architecture/next-generation-agents-figure-12.webp@original)

*图 12 · Proactive Agent 工作流程示意图*

### Proactive Agent 需要什么配合

这个是ChatGPT Dot对字节定义的，值得学习的是，主动性通常需要几个东西配合：事件入口（Trigger）、个人或项目上下文（Context）、判断和规划（Planning）、工具执行（Tools）、权限与审批（Governance）。

OpenAI Dot、Meta Muse、Grok Bot、Manus Automations 都能看到这种产品方向的不同实现。DeepSeek 的 Super-agent 设计也把“Proactive”列为基本特征之一。

### Proactive Agent 和定时任务/事件驱动任务的区别

**Proactive 不等于定时脚本。**

- 定时脚本：每天几点几分执行固定动作。

- 事件驱动自动化：收到触发任务指令时直接触发固定流程

- Proactive Agent：收到触发信号之后，还要结合上下文判断“这件事值不值得处理、该怎么处理、是否需要找人确认”。

## 超级单体 Agent

其实想把它叫成Super Agent，但是这玩意没有明确定义，说白了也是各家都为了让一个Agent能够把事情完成的更快，更可靠的探索。

### DeepSeek Super Agent

这里就聊Deepseek对这个的看法吧

DeepSeek 的核心观点是：传统 Agent 往往以单个 Session 为单位。用户同时做几件事，就得开几个会话、手动切换上下文；一个任务跑很久时，当前 Session 还可能阻塞；本地电脑关机，任务也可能停止。

他们希望 Agent 脱离单次手动会话，成为一个**跨 Session 保持上下文、能并行推进多项复杂任务、且任务之间不互相污染的连续实体**。这就是他们所说的 Super-Agent。

DeepSeek 给它总结了四个基本特征：

1. **Continuous（连续）**：你在 IM、GitHub 评论等不同入口里跟它说话，它仍然理解为同一件事。

2. **Productive（高效）**：可以并行推进多个复杂任务，不需要等上一个任务完全结束才接收新指令。

3. **Proactive（主动）**：持续观察环境事件，主动处理值得处理的事情；没必要打扰你时就保持安静。

4. **Persistent（持久）**：持续在线，接入真实工作环境，长期运行异常时能够恢复。

### Super Agent 大概怎么搭？

![DeepSeek Super-Agent 的 Router 和 Worker 架构图](/api/v1/website/image/agent-architecture/next-generation-agents-figure-13.webp@original)

*图 13 · DeepSeek Super-Agent 的 Router 和 Worker 架构图*

可以把它想成一个“前台总协调 + 后台执行小组”的系统：

- **Router**：长期存在，接收人的消息，维护全局上下文和记忆，判断任务应该交给谁。它主要负责协调，不亲自包办所有执行。

- **Worker**：每个具体任务交给独立 Worker Session 去跑。不同任务的上下文隔离，可以并发执行，避免把几个项目的中间过程混在一起。

- **Trigger / Event**：GitHub、IM、CI、邮件等环境里发生变化时，能触发 Router 判断是否需要处理。

- **Watchdog**：监控长期运行状态，遇到异常时帮助恢复。

DeepSeek 文章还讨论了多信道交互、计算与状态分离、上下文缓存和恢复等系统工程问题。它的重点不是“多开几个 Agent”这么简单，而是让系统替人管理 Session、上下文、并发和恢复。

官方文章特别强调：这是一篇**工程架构探索**，不是对 DeepSeek Harness 现有产品功能的介绍。配套公开的 `dsh-superagent-prototype` 也明确标注为 research prototype，不是生产级正式产品，部分文章中的设计并未在原型中实现。

阅读入口：

- [DeepSeek Harness 团队官方 X 文章](https://x.com/DeepSeekHarness/status/2116857257245987236)

- [Super-agent 公开设计文章（中英对照转载，标注原文与翻译）](https://aiday.qingxai.com/blog-exploring-super-agent-design)

- [DeepSeek dsh-superagent-prototype](https://github.com/DeepSeek-ai/dsh-superagent-prototype)

## Agent Team

### 什么是 Agent Team

**Agent Team（智能体团队）强调的是组织方式：多个有不同职责的 Agent 围绕同一个目标协作。**

![Agent Team 协作示意图](/api/v1/website/image/agent-architecture/next-generation-agents-figure-14.webp@original)

*图 14 · Agent Team 协作示意图*

最简单的结构是：

- Team Lead / Orchestrator：拆任务、分配工作、协调进度、汇总结果。

- Research Agent：找资料、收集证据。

- Builder / Coding Agent：写代码、做分析、执行任务。

- Testing Agent：测试和复现问题。

- Reviewer Agent：检查结果、挑战假设、找遗漏。

但 Agent Team 不只是“开四个聊天窗口”。真正的团队协作通常还需要共享任务列表、消息通信、上下文边界、结果验收和冲突解决。

### Subagent 和 Agent Team 有什么区别？

以 Claude Code 官方文档的说法为例：

- **Subagents**：主 Agent 派出子 Agent，子 Agent 做完后把结果交回主 Agent；主要由主 Agent 统一协调。

- **Agent Teams**：成员各自有独立上下文，可以直接互相发消息，并围绕共享任务列表协作。

什么时候适合用 Team？

- 任务能拆成相对独立的几块。

- 多个方向可以并行探索。

- 不同 Agent 的结果可以互相检查或挑战。

什么时候反而不适合？

- 步骤必须严格按顺序执行。

- 多个 Agent 要同时改同一个文件或共享状态。

- 任务很小，协调成本已经超过并行收益。

Agent 越多不代表效果越好。团队规模越大，Token、协调、冲突和验证成本也会一起上升。

## 官方资料 / 延伸阅读

### 产品

- [ChatGPT Dots](https://chatgpt.com/dots/)

- [Meta Muse](https://muse.ai/)

- [Grok Bot](https://grok.com/news/introducing-grok-bot)

- [Manus](https://manus.im/)

- [Google Antigravity](https://antigravity.google/)

- [Claude Code](https://code.claude.com/docs/en/overview)

- [OpenAI Codex](https://chatgpt.com/codex)

- [DeepSeek Harness](https://www.deepseek.com/harness/)

### 官方定义 / 工程博客

- OpenAI — [Introducing dots](https://openai.com/index/introducing-dots/)

- OpenAI — [Bringing dots to more people in ChatGPT](https://openai.com/index/bringing-dots-to-more-people-in-chatgpt/)

- OpenAI — [Introducing the Codex app](https://openai.com/index/introducing-the-codex-app/)

- OpenAI — [Codex for \(almost\) everything](https://openai.com/index/codex-for-almost-everything/)

- OpenAI — [Multi-agent API documentation](https://developers.openai.com/api/docs/guides/agents-api/multi-agent)

- Meta — [Introducing Muse](https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/)

- xAI — [Introducing Grok Bot](https://grok.com/news/introducing-grok-bot)

- Google — [Build with Google Antigravity](https://developers.googleblog.com/build-with-google-antigravity-our-new-agentic-development-platform/)

- Google — [How agents are reshaping software engineering](https://blog.google/innovation-and-ai/technology/developers-tools/google-antigravity-varun-mohan/)

- Anthropic — [Building effective agents](https://www.anthropic.com/research/building-effective-agents)

- Anthropic — [Claude Code Agent Teams](https://code.claude.com/docs/en/agent-teams)

- Anthropic — [Building a C compiler with a team of parallel Claudes](https://www.anthropic.com/research/building-c-compiler)

- Manus — [Introducing Manus 2.0](https://www.manus.im/blog/introducing-manus-2-0)

- DeepSeek Harness — [Super-agent 设计探索](https://x.com/DeepSeekHarness/status/2116857257245987236)
