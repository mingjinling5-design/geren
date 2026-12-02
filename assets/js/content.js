/* 网站内容。修改后刷新生效，也可在可视化编辑器中修改并导出。
 * 事实边界见 CONTENT_SOURCES.md。请勿填写密钥或私人地址。
 */
window.SITE_CONTENT = {
  "meta": {
    "title": "mingjinling5-design — 把想法做成工具",
    "description": "AI 应用、全栈系统与自动化。智能设备检修、校园电费监测与饮食推荐三个公开项目，记录从具体问题到可用产品的完整路径。",
    "storageVersion": "ming51-v3"
  },
  "nav": [
    { "label": "首页", "href": "#home" },
    { "label": "项目", "href": "#projects" },
    { "label": "方法", "href": "#design-process" },
    { "label": "技术", "href": "#skills" },
    { "label": "切片", "href": "#design-documentary" },
    { "label": "关于", "href": "#about" },
    { "label": "联系", "href": "#contact" }
  ],
  "hero": {
    "greeting": "持续构建中 · 03 个公开项目",
    "name": "mingjinling5-design",
    "title1": "把想法",
    "title2": "做成工具",
    "roles": [
      "把想法做成能跑的工具",
      "AI 应用 · 全栈系统 · 自动化",
      "从 0 到 1，独立交付"
    ],
    "tagline": "我不只写页面。从拆需求、画界面，到接口、数据和部署，一个人把想法推到能用的版本。三个公开项目，三条完整的落地路径。",
    "avatar": "assets/images/work/avatar.png",
    "avatarAlt": "mingjinling5-design 的 GitHub 公开头像",
    "portrait": "assets/images/work/workbench.svg",
    "portraitAlt": "个人构建工作台示意：连接设备检修、校园服务与日常工具三个实践方向",
    "primary": { "label": "看看我的项目", "href": "#projects" },
    "secondary": { "label": "访问 GitHub", "href": "https://github.com/mingjinling5-design" },
    "socials": []
  },
  "stats": [
    { "value": "03", "label": "公开项目", "note": "每一个都能跑起来" },
    { "value": "12+", "label": "技术栈", "note": "按项目需要选型" },
    { "value": "01", "label": "独立构建", "note": "设计 · 开发 · 部署" }
  ],
  "projects": {
    "title": "从问题出发，做成能跑的产品。",
    "intro": "三个项目，三种真实场景，同一套笨办法：找到问题、跑通闭环、再把它打磨到好用。",
    "items": [
      {
        "title": "智能设备检修系统",
        "kicker": "AI 应用 · 全栈工作台",
        "href": "https://github.com/mingjinling5-design/ruanjianbei/tree/frontend",
        "background": "",
        "image": "assets/images/work/maintenance.webp",
        "imageAlt": "设备检修系统的本地静态界面原型截图，数据为演示",
        "description": "把检修现场散落的经验、工单和 SOP，收进一个可检索、可执行、可追溯的 AI 工作台。让「老师傅知道」变成「系统里查得到」，让每一次处理都留下证据。",
        "highlights": [
          "AI 问答接住现场问题",
          "工单 / 审核 / SOP 串成闭环",
          "过程证据回流知识库"
        ],
        "tags": ["Vue 3", "Spring Boot", "MySQL", "Docker"],
        "links": [
          {
            "label": "源码与项目文档",
            "href": "https://github.com/mingjinling5-design/ruanjianbei/tree/frontend"
          }
        ],
        "imageNote": "界面原型 · 演示数据"
      },
      {
        "title": "易校园电费监测",
        "kicker": "校园服务 · 数据可视化",
        "href": "https://github.com/mingjinling5-design/dianfei-",
        "background": "",
        "image": "assets/images/work/electricity.svg",
        "imageAlt": "易校园电费监测的功能结构示意，非运行截图：采集、记录、分析与提醒",
        "description": "把宿舍电费从一笔糊涂账，变成一条看得懂、能回看的用电曲线。多用户隔离、长期采集和趋势图表，一个人从后端写到前端。",
        "highlights": [
          "多用户数据隔离",
          "长期采集与趋势图",
          "一个人完成后端到图表"
        ],
        "tags": ["Python", "Django", "PostgreSQL", "ECharts"],
        "links": [
          { "label": "查看公开仓库", "href": "https://github.com/mingjinling5-design/dianfei-" }
        ],
        "imageNote": "功能结构示意"
      },
      {
        "title": "今天吃啥",
        "kicker": "日常工具 · 推荐与反馈",
        "href": "https://github.com/mingjinling5-design/eat-what",
        "background": "",
        "image": "assets/images/work/eat-what.webp",
        "imageAlt": "今天吃啥项目的本地前端首页截图",
        "description": "把每天的灵魂拷问「吃什么」，做成一个越用越顺手的推荐器。菜单、偏好、推荐理由和吃后反馈连成一条线，每次选择都有据可依。",
        "highlights": [
          "菜单录入与分类管理",
          "推荐理由 + 个人偏好",
          "吃后反馈沉淀成历史"
        ],
        "tags": ["React", "TypeScript", "FastAPI", "SQLite"],
        "links": [
          { "label": "查看公开仓库", "href": "https://github.com/mingjinling5-design/eat-what" }
        ],
        "imageNote": "本地前端界面"
      }
    ],
    "blogCta": {
      "label": "在 GitHub 继续看看",
      "href": "https://github.com/mingjinling5-design?tab=repositories"
    }
  },
  "process": {
    "eyebrow": "从想法到可用版本",
    "title": "我是怎样做项目的",
    "headline": "先让它跑起来，再让它跑得漂亮。",
    "problem": "所有项目都从一个很具体的问题开始：信息难找、步骤太多，或者一个每天都要重复的决定。先弄清谁在什么场景下要完成什么，再把页面、接口和数据接成一条最小闭环。",
    "method": "我用 AI 辅助开发把实现速度拉满，但从不把判断交给它：回到真实界面，逐项检查交互、数据隔离、异常状态和回退路径，能跑通才算数。",
    "stages": [
      { "no": "01", "label": "找到问题", "detail": "确认谁在什么场景下，需要完成什么。" },
      { "no": "02", "label": "拆出闭环", "detail": "确定输入、处理、输出，先做最小可用版本。" },
      { "no": "03", "label": "连接系统", "detail": "打通页面、接口与数据，让状态真实流转。" },
      { "no": "04", "label": "打磨边界", "detail": "补齐权限、失败状态和容易忽略的交互。" },
      { "no": "05", "label": "验证迭代", "detail": "根据运行与使用反馈继续修改。" }
    ],
    "media": {
      "src": "assets/images/work/workflow.svg",
      "alt": "构建方法示意：问题、最小闭环、界面与服务、异常边界、验证与迭代",
      "caption": "构建方法示意 · 每次迭代都回到实际使用"
    },
    "cta": "展开我的构建方法",
    "detail": {
      "title": "从一个小问题，到一条可用的路径",
      "intro": "设备检修、校园电费和饮食推荐看起来毫不相干，但我希望每个项目都能回答三个问题：它解决了什么，用户下一步做什么，出错时又该怎么办。",
      "steps": [
        {
          "no": "01",
          "label": "从具体场景出发",
          "body": "先描述清楚一个任务，而不是堆叠功能。比如查看余额之后，用户还想了解变化趋势；获得推荐之后，还需要表达偏好与反馈。"
        },
        {
          "no": "02",
          "label": "先做最小闭环",
          "body": "收敛页面、接口与数据结构，优先让核心路径可以运行。能录入、能处理、能看到结果，比一开始列出庞大的功能表更有帮助。"
        },
        {
          "no": "03",
          "label": "借助 AI 推进实现",
          "body": "把 AI 用在方案梳理、代码实现与问题排查上，同时回到仓库、接口和界面核对输出，逐步补齐可运行的版本。"
        },
        {
          "no": "04",
          "label": "处理异常与权限",
          "body": "关注多用户数据隔离、权限边界、请求失败和操作反馈。桌面工具的迭代，也让我更在意状态切换、配置独立与恢复路径。"
        },
        {
          "no": "05",
          "label": "在使用中继续修改",
          "body": "记录实际出现的交互问题与边界情况，做针对性验证。公开仓库保留实现与文档，项目也随着问题的发现持续演进。"
        }
      ],
      "closing": "项目不是交付物，是持续维护的工具。先解决一个问题，再把每一次使用中的摩擦磨掉。"
    }
  },
  "skills": {
    "title": "工具跟着问题走。",
    "intro": "下面这些，是我在项目里真正用过、踩过坑、也还能继续深挖的。",
    "items": [
      {
        "emoji": "◈",
        "title": "界面与交互",
        "tags": ["Vue 3", "React", "TypeScript", "Vite", "Element Plus", "ECharts"]
      },
      {
        "emoji": "⌘",
        "title": "服务与数据",
        "tags": ["Spring Boot", "FastAPI", "Django", "MySQL", "PostgreSQL", "SQLite"]
      },
      {
        "emoji": "↗",
        "title": "应用交付",
        "tags": ["Docker", "Nginx", "Linux", "接口联调", "回归验证"]
      },
      {
        "emoji": "✳",
        "title": "AI 与自动化",
        "tags": ["知识检索与问答", "AI 辅助开发", "桌面自动化", "工作流整合"]
      }
    ]
  },
  "documentary": {
    "title": "构建中的一些切片",
    "hint": "点击放大 · 运行截图中的业务数据均为演示，结构图已单独标注",
    "photos": [
      { "title": "设备检修 · 工作台原型（演示数据）", "src": "assets/images/work/maintenance.webp" },
      { "title": "今天吃啥 · 本地首页", "src": "assets/images/work/eat-what.webp" },
      { "title": "易校园电费 · 功能结构示意", "src": "assets/images/work/electricity.svg" },
      { "title": "设备检修 · 流程原型（演示数据）", "src": "assets/images/work/maintenance-flow.webp" },
      { "title": "今天吃啥 · 偏好设置界面", "src": "assets/images/work/eat-what-preferences.webp" },
      { "title": "从问题到迭代 · 构建方法示意", "src": "assets/images/work/workflow.svg" }
    ]
  },
  "about": {
    "title": "关于我，也关于这些工具",
    "paragraphs": [
      "我是 mingjinling5-design，一个习惯把「不方便」做成工具的人。对我来说，做项目不是把页面画完就结束，而是把接口、数据和操作反馈接起来，看它在真实使用里顺不顺手。",
      "目前的实践集中在三条线：AI 应用、全栈开发和自动化。在设备检修项目里梳理知识与作业流程，在校园电费项目里处理长期记录与多用户数据，也用一个饮食推荐工具回应日常生活里的小纠结。",
      "项目之外，我在折腾桌面效率与人机交互，比如基于 GlassBoard 做双应用板、独立配置和交互细节的个性化改造。这部分是对现有工具的再设计，不是从零造轮子。",
      "这里记录的是正在做、也还在学的东西。如果你在做相近的问题，欢迎来 GitHub 看代码，或者直接聊具体的想法。"
    ],
    "figures": []
  },
  "contact": {
    "heading": "有想法，就一起做出来。",
    "href": "https://github.com/mingjinling5-design",
    "email": "",
    "linkLabel": "在 GitHub 找到我",
    "title": "聊项目、聊问题、聊怎么把它跑起来。",
    "message": "我常年在 GitHub。提 issue、开 discussion，或者只是来看看代码怎么写的，都欢迎。",
    "monogram": "M",
    "form": {
      "enabled": false,
      "title": "给我留言",
      "note": "可在配置公开邮箱或留言服务后启用。",
      "endpoint": "",
      "submitLabel": "发送留言",
      "mailtoLabel": "打开邮件草稿",
      "success": "留言已提交，谢谢你的来信。",
      "error": "提交失败，请稍后重试。",
      "nameLabel": "你的名字",
      "emailLabel": "你的邮箱",
      "messageLabel": "想说的话",
      "privacy": "请勿在留言中提供密码或其他敏感信息。"
    }
  },
  "footer": {
    "name": "mingjinling5-design",
    "tagline": "持续构建，也持续学习。",
    "copyright": "© 2026 mingjinling5-design"
  }
};