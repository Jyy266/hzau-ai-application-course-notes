window.INITIAL_COURSE_DATA = {
  "schemaVersion": 1,
  "course": {
    "title": "人工智能应用",
    "subtitle": "华中农业大学 · 高春辉老师课堂学习笔记",
    "term": "课程学习笔记",
    "instructor": "高春辉",
    "institution": "华中农业大学",
    "description": "围绕高春辉老师课程主线整理 AI 工具、API 调用与 GitHub 发布的学习笔记，并补充完成任务所需的概念、实践方法和检查清单。",
    "version": "课程学习笔记 1.2",
    "lastUpdated": "2026-12-10"
  },
  "chapters": [
    {
      "id": "ch01",
      "order": 1,
      "title": "第一节课：AI 工具与任务选择",
      "theme": "从课堂示例工具认识生成式 AI 的能力与边界",
      "summary": "从 WorkBuddy、DeepSeek 和豆包等工具出发，学习任务匹配、提示信息、结果核验和数据安全，建立选择并使用 AI 工具的基本方法。",
      "lectureDate": "",
      "source": "高春辉老师课程主线；结合公开资料整理",
      "objectives": [
        "能够说明 AI 产品、底层模型和 API 的关系",
        "能够说明生成式 AI 输出为什么需要人工核验",
        "能够按任务、安全、准确性和成本选择合适工具",
        "能够写出包含背景、任务、限制和输出格式的提示词"
      ],
      "sections": [
        {
          "title": "AI 工具与任务",
          "content": [
            "课程中介绍了多款 AI 工具，包括 WorkBuddy（名称拼写以课堂材料为准）、DeepSeek 和豆包。",
            "不同工具可能提供不同界面、模型和附加能力。比较工具时，应把注意力放在它能否完成具体任务，而不只是看功能数量或宣传语。",
            "AI 产品、底层模型和 API 不是同一个概念。产品提供操作界面和附加功能，模型负责生成能力，API 则让程序按接口调用模型。"
          ]
        },
        {
          "title": "生成式 AI 的核心认识",
          "content": [
            "生成式 AI 根据已有上下文预测并生成文字、代码或其他内容。语言流畅只能说明结果表达自然，不能单独证明事实、数字、引用或代码正确。",
            "同一项任务可以借助不同产品完成。比较工具时应关注任务是否匹配、能否提供可靠依据、是否容易导出结果，以及使用成本和网络条件。",
            "DeepSeek 既可以通过产品界面使用，也可以在程序或脚本中通过 API 调用模型能力。"
          ]
        },
        {
          "title": "把任务交给 AI 的四步方法",
          "content": [
            "第一步，先写清交付物：需要摘要、提纲、表格、代码示例还是修改建议。",
            "第二步，提供必要背景和原始材料，并说明受众、篇幅、格式和不可改变的事实。",
            "第三步，要求 AI 标出不确定之处，不补造缺失数据；重要任务应再提供可核验材料。",
            "第四步，人工检查姓名、数字、时间、引用和结论，再把可用内容整理进笔记或项目。"
          ],
          "example": "一个清晰的提示词可以写成：请根据下面的课程记录整理三节课的学习主线；保持原始事实不变；用表格列出“核心概念—实践步骤—待核对事项”；缺少依据的地方标记“待确认”，不要自行补写。"
        },
        {
          "title": "使用边界与数据安全",
          "content": [
            "不要上传身份证号、账号密码、API Key、未公开的个人信息、试卷密钥或他人的隐私材料。",
            "涉及健康、法律、财务、课程成绩和重要研究结论时，应保留人工复核环节，不能把 AI 输出直接当作最终事实。",
            "如果课程或期刊要求披露 AI 辅助情况，应按要求说明使用范围；AI 生成内容不能自动等同于自己的独立完成结果。"
          ]
        }
      ],
      "keyPoints": [
        "课堂明确提到的工具是 WorkBuddy（拼写以课堂材料为准）、DeepSeek 和豆包",
        "生成式 AI 的输出需要结合来源和人工检查",
        "选择工具要同时考虑任务匹配、数据安全、结果质量和成本",
        "高质量提示应说明背景、任务、限制、材料与输出格式"
      ],
      "pitfalls": [
        "把表达流畅误认为事实准确",
        "一次提出过多互不相关的任务，导致输出失焦",
        "为了省事上传隐私信息或 API Key",
        "把 AI 生成但未经核验的内容直接写入正式笔记"
      ],
      "activities": [
        "选择一项课程复习任务，使用同一份不含隐私的材料和同一组要求，比较两个课堂提到的工具的输出。",
        "用“任务匹配、准确性、数据安全、使用成本”四项各 1—5 分制作工具比较表，并说明自己的选择理由。",
        "为一个 AI 输出写一份不少于三项的核验清单。"
      ],
      "keywords": [
        "WorkBuddy",
        "DeepSeek",
        "豆包",
        "生成式 AI",
        "提示词",
        "人工核验",
        "数据安全"
      ]
    },
    {
      "id": "ch02",
      "order": 2,
      "title": "第二节课：API 账户与 DeepSeek 调用",
      "theme": "在 Windows PowerShell 中安全地调用 AI API",
      "summary": "学习在电脑上建立 API 账户，在 Windows PowerShell 中接入 DeepSeek，并掌握请求结构、API Key 保护、错误排查和调用成本。",
      "lectureDate": "",
      "source": "高春辉老师课程主线；接口示例参考 DeepSeek 官方文档",
      "objectives": [
        "能够解释 API、API Key、端点、模型和请求消息",
        "能够在 PowerShell 中通过环境变量保护 API Key",
        "能够发送一次最小聊天请求并读取响应",
        "能够按网络、认证、参数和额度四类线索排查错误"
      ],
      "sections": [
        {
          "title": "从界面到 API",
          "content": [
            "课程要求在电脑上建立 API 账户，在 Windows PowerShell 中运行代码接入 DeepSeek，填写账户信息并完成一次运行。",
            "聊天软件通过界面提交问题，程序则通过 API 把消息、模型名称和参数发送给服务端。API 是程序之间约定好的调用接口。",
            "一次调用需要先确认请求地址、认证方式、模型名称和消息内容，再读取响应与用量信息。"
          ]
        },
        {
          "title": "API 调用的基本概念",
          "content": [
            "API 是程序之间约定好的调用接口。聊天软件通过界面提交问题，程序则通过 API 把消息、模型名称和参数发送给服务端。",
            "API Key 用于证明调用者身份，应当保存在环境变量或安全凭据存储中，不能写进公开代码、截图、聊天记录或 Git 仓库。",
            "端点（Endpoint）是请求地址。DeepSeek 官方文档给出的 OpenAI 兼容基础地址为 https://api.deepseek.com，聊天请求地址为 /chat/completions。",
            "模型名称决定由哪个模型处理请求。官方文档目前使用 deepseek-flash 等名称；模型和价格可能更新，运行前应查看官方模型与价格页面。",
            "请求通常包含 messages，也就是 system、user、assistant 等角色的消息；响应会返回生成内容和用量信息。输入与输出通常按 token 计费。"
          ]
        },
        {
          "title": "在 PowerShell 中完成最小调用",
          "content": [
            "下面的示例只把 API Key 放在当前 PowerShell 进程的环境变量中。关闭该终端后变量消失；不要把真实 Key 复制到本文件或提交到 GitHub。",
            "先设置 Key，再构造请求头和 JSON 请求体。最后调用接口，并只打印返回消息，避免把完整响应中的敏感信息直接展示。",
            "如果网络环境需要代理或出现 TLS 错误，应先把网络问题与 API 参数问题分开排查，不要把报错简单归因于 Key 错误。"
          ],
          "example": "$secureKey = Read-Host '请输入 DeepSeek API Key' -AsSecureString\n$env:DEEPSEEK_API_KEY = [System.Net.NetworkCredential]::new('', $secureKey).Password\n\n$headers = @{\n  Authorization = \"Bearer $env:DEEPSEEK_API_KEY\"\n  'Content-Type' = 'application/json'\n}\n\n$body = @{\n  model = 'deepseek-flash'\n  messages = @(\n    @{ role = 'system'; content = '你是课程学习助手，只根据用户提供的材料回答。' },\n    @{ role = 'user'; content = '用三个要点解释 API Key 为什么不能公开。' }\n  )\n  stream = $false\n} | ConvertTo-Json -Depth 8\n\n$response = Invoke-RestMethod `\n  -Method Post `\n  -Uri 'https://api.deepseek.com/chat/completions' `\n  -Headers $headers `\n  -Body $body\n\n$response.choices[0].message.content"
        },
        {
          "title": "错误排查与成本控制",
          "content": [
            "401/403 优先检查 Key 是否存在、是否过期以及请求头格式；404 优先检查端点拼写；400 常见原因是模型名称或 JSON 字段不正确；429 通常与频率或额度有关；超时则先检查网络和请求长度。",
            "压缩无关上下文、明确输出长度、减少重复调用，可以降低 token 消耗。批量任务应先做小样本测试，再决定是否扩大规模。",
            "调试日志只记录必要字段，不应输出 Authorization 请求头和完整 API Key。正式项目应通过服务器端或密钥管理服务发起请求。"
          ]
        }
      ],
      "keyPoints": [
        "API 是程序调用服务的接口，API Key 是身份凭据",
        "DeepSeek 的 OpenAI 兼容基础地址是 https://api.deepseek.com",
        "请求通常包含模型、消息、认证信息和生成参数",
        "API Key 不得写入公开代码，调试日志也不应泄露",
        "模型名称、价格和可用接口会变化，使用前应查官方文档"
      ],
      "pitfalls": [
        "把 API Key 直接写在 data.js、README 或前端 JavaScript 中",
        "把“能生成回复”误认为接口参数完全正确",
        "未区分 401 认证错误、400 参数错误和网络超时",
        "无限追加上下文，导致成本上升且回答质量下降"
      ],
      "activities": [
        "绘制一次 API 请求的流程：用户输入 → PowerShell → API 服务 → 返回结果 → 人工检查。",
        "把示例代码中的模型名称改成参数变量，并增加 400、401、429 三类错误的友好提示。",
        "用 3—5 条虚构消息测试请求长度变化，并记录输出 token 的差异。"
      ],
      "keywords": [
        "API",
        "API Key",
        "Endpoint",
        "PowerShell",
        "DeepSeek",
        "Token",
        "请求",
        "响应"
      ]
    },
    {
      "id": "ch03",
      "order": 3,
      "title": "第三节课：GitHub、学习笔记项目与部署",
      "theme": "用版本管理和 GitHub Pages 发布可验证的学习成果",
      "summary": "使用 GitHub 创建学习笔记项目和 Skills，在学习笔记中加入知识点，并掌握上传、部署和验收项目的完整流程。",
      "lectureDate": "",
      "source": "高春辉老师课程主线；GitHub 操作与部署参考官方文档",
      "objectives": [
        "能够区分 Git 与 GitHub，并解释仓库、提交和推送",
        "能够组织包含页面、数据、说明和文档的学习项目",
        "能够使用明确的提交信息记录一次内容扩充",
        "能够检查 GitHub Pages 是否从正确分支和目录发布"
      ],
      "sections": [
        {
          "title": "课程任务与项目目标",
          "content": [
            "课程介绍 GitHub 的使用方法，要求创建学习笔记项目和 Skills，在学习笔记中加入知识点。",
            "项目创建后需要上传到 GitHub，并完成部署。最终成果不仅要能打开，还应便于他人理解、复查和继续修改。",
            "一个可交付项目至少包括学习内容、操作入口、结构说明和发布地址。"
          ]
        },
        {
          "title": "Git 与 GitHub 的分工",
          "content": [
            "Git 是版本管理工具，记录每次修改形成的提交；GitHub 是托管 Git 仓库并支持协作、Issue、Pull Request 和 Pages 的平台。",
            "仓库是项目文件及其历史记录，提交是一组有说明的快照，推送是把本地提交同步到远程仓库。",
            "本项目采用静态网页结构：index.html 是入口，styles.css 控制样式，app.js 提供交互，data.js 保存章节和能力题数据。页面可由浏览器直接打开，也可由 GitHub Pages 托管。"
          ]
        },
        {
          "title": "学习笔记项目的组织方法",
          "content": [
            "README 应告诉读者项目用途、在线地址、本地打开方式、文件结构和资料来源。",
            "正式笔记应把知识结论、示例、个人理解和待核对事项写清楚。每个知识点尽量说明来源、用途和可验证方式。",
            "题库应标注题型、难度、答案、解析和来源，便于复习与继续维护。",
            "提交前检查文件名、链接、JSON 语法、页面控制台和手机布局。公开仓库中不得出现账号密码、API Key、访问令牌和个人隐私。"
          ],
          "example": "一次内容扩充的完整闭环是：修改 data.js 与 README → 本地打开 index.html 检查章节和题库 → 提交并写明改动范围 → 推送到 main → 等待 GitHub Pages 发布 → 用在线地址再次检查。"
        },
        {
          "title": "Skills 的组织方式",
          "content": [
            "Skill 的基本思路是把某类任务的背景、步骤、限制和检查方法写成可重复使用的说明与资源。",
            "一个可维护的学习笔记 Skill 可以规定：先区分资料来源，再按课程主线组织结构，事实必须可追溯，拓展内容必须标注，最后检查 JSON 和页面。",
            "实际创建时应以课堂指定的工具、目录格式和提交要求为准。"
          ]
        },
        {
          "title": "发布与验收清单",
          "content": [
            "确认 main 分支根目录包含 index.html，GitHub Pages 的发布源指向该分支和根目录；发布需要一定时间，修改后应耐心刷新并检查缓存。",
            "在线页面至少检查三项：课程章节可以切换、题库可以筛选或组卷、刷新后没有脚本报错。",
            "如果出现 404，依次检查仓库公开状态、Pages 是否启用、发布分支与目录是否正确、入口文件是否位于根目录。"
          ]
        }
      ],
      "keyPoints": [
        "Git 管版本，GitHub 托管仓库并支持发布与协作",
        "data.js 负责章节和题库，页面逻辑由 app.js 提供",
        "笔记中的结论应能追溯来源并经过核验",
        "GitHub Pages 的分支发布要求入口文件位于所选目录顶层",
        "公开仓库不得包含密码、API Key 或个人隐私"
      ],
      "pitfalls": [
        "把 GitHub 当成 Git 本身，混淆提交与推送",
        "提交信息只写“更新”或“修改”，无法看出改动目的",
        "把未经核验的练习答案当作正式考试答案",
        "修改 data.js 后不检查语法，导致页面空白",
        "在线地址仍显示旧内容时，没有检查部署状态和缓存"
      ],
      "activities": [
        "为仓库画一张结构图，说明页面、样式、交互、数据和文档各自的职责。",
        "完成一次“从笔记扩充到线上验收”的发布记录，写明改动文件、检查项和结果。",
        "设计一个学习笔记 Skill 的检查清单，涵盖来源、结构、安全、语法和部署五项。"
      ],
      "keywords": [
        "Git",
        "GitHub",
        "Repository",
        "Commit",
        "Push",
        "GitHub Pages",
        "README",
        "Skills"
      ]
    }
  ],
  "questions": [
    {
      "id": "q001",
      "chapterId": "ch01",
      "type": "single",
      "difficulty": "easy",
      "score": 5,
      "stem": "使用生成式 AI 整理课程笔记时，最合理的做法是？",
      "options": [
        "只要语言通顺就直接提交",
        "让 AI 自动补出所有缺失的课堂内容",
        "保留原始材料，并对事实、数字和引用进行人工核验",
        "把所有同学的隐私资料一起交给 AI 分析"
      ],
      "answer": [
        2
      ],
      "explanation": "生成式 AI 的输出可能准确，也可能出现事实错误或补造内容，因此必须结合来源进行人工核验。",
      "knowledgePoints": [
        "人工核验",
        "生成式 AI"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q002",
      "chapterId": "ch01",
      "type": "single",
      "difficulty": "easy",
      "score": 5,
      "stem": "下列哪条提示词最适合让 AI 整理学习笔记？",
      "options": [
        "帮我整理一下。",
        "根据我提供的三节课记录，按章节列出“核心概念—实践步骤—待核对事项”，用表格输出，不得补造课堂事实。",
        "把人工智能所有知识都写完整。",
        "写得越长越详细越好。"
      ],
      "answer": [
        1
      ],
      "explanation": "较好的提示词说明了材料、任务、结构、限制和输出格式，能减少无关内容与误写。",
      "knowledgePoints": [
        "提示词",
        "任务边界"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q003",
      "chapterId": "ch01",
      "type": "multiple",
      "difficulty": "normal",
      "score": 8,
      "stem": "下列哪些做法符合 AI 工具的安全使用原则？",
      "options": [
        "上传前删除身份证号、手机号等无关隐私",
        "把校园网账号和密码放入提示词，方便 AI 登录平台",
        "让 AI 标出不确定之处，再人工查找依据",
        "使用虚构材料做工具比较，避免泄露真实数据"
      ],
      "answer": [
        0,
        2,
        3
      ],
      "explanation": "最小化数据输入、核验不确定结果和使用虚构测试材料都符合安全原则；账号密码不应交给 AI。",
      "knowledgePoints": [
        "数据安全",
        "人工核验"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q004",
      "chapterId": "ch01",
      "type": "truefalse",
      "difficulty": "easy",
      "score": 4,
      "stem": "AI 给出的引用条目看起来完整，就可以直接认为来源真实且支持结论。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": [
        1
      ],
      "explanation": "引用可能不存在、与结论不匹配或链接失效，仍需回到原始来源核查。",
      "knowledgePoints": [
        "事实核验",
        "引用"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q005",
      "chapterId": "ch01",
      "type": "short",
      "difficulty": "normal",
      "score": 10,
      "stem": "选择一个 AI 工具完成课程任务时，应至少考虑哪四类因素？请简要说明。",
      "options": [],
      "answer": "可回答任务匹配、结果准确性、数据安全和成本条件。任务匹配看能否完成需要的输出；准确性看依据和核验难度；数据安全看能否避免上传隐私和密钥；成本条件看费用、网络、速度和学习成本。",
      "explanation": "考查是否能从任务目标和使用边界出发选择工具，而不是只比较界面或宣传。",
      "knowledgePoints": [
        "工具选择",
        "数据安全",
        "结果质量"
      ],
      "rubric": "四类因素各 2 分，能结合任务说明每类因素再得 2 分。",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q006",
      "chapterId": "ch02",
      "type": "single",
      "difficulty": "easy",
      "score": 5,
      "stem": "AI API 的主要作用是什么？",
      "options": [
        "替代所有人工判断",
        "让程序按照约定接口向 AI 服务发送请求并接收结果",
        "只用于保存密码",
        "保证模型输出的每个事实都正确"
      ],
      "answer": [
        1
      ],
      "explanation": "API 是程序与服务之间的调用接口，不负责替代判断，也不能保证内容事实正确。",
      "knowledgePoints": [
        "API",
        "请求与响应"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q007",
      "chapterId": "ch02",
      "type": "single",
      "difficulty": "normal",
      "score": 5,
      "stem": "在 PowerShell 演示代码中，API Key 最合适的处理方式是？",
      "options": [
        "直接写在 data.js 中并上传 GitHub",
        "通过安全输入放入当前进程的环境变量，并在输出日志中隐藏",
        "截图发到公开群聊，方便同学复制",
        "写进 README 的示例代码"
      ],
      "answer": [
        1
      ],
      "explanation": "环境变量可以把代码与凭据分开，日志仍需注意脱敏；公开仓库和截图都不得包含真实 Key。",
      "knowledgePoints": [
        "API Key",
        "PowerShell",
        "安全"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q008",
      "chapterId": "ch02",
      "type": "multiple",
      "difficulty": "normal",
      "score": 8,
      "stem": "一次常见的聊天 API 请求通常包含哪些信息？",
      "options": [
        "请求端点",
        "认证信息，例如 Authorization 请求头",
        "模型名称",
        "消息内容"
      ],
      "answer": [
        0,
        1,
        2,
        3
      ],
      "explanation": "请求地址、认证、模型和消息是常见组成部分，具体字段以所使用平台的官方文档为准。",
      "knowledgePoints": [
        "API 请求",
        "Endpoint",
        "模型",
        "消息"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q009",
      "chapterId": "ch02",
      "type": "truefalse",
      "difficulty": "easy",
      "score": 4,
      "stem": "只要界面看不到 API Key，就可以放心把 Key 写进公开仓库的前端 JavaScript。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": [
        1
      ],
      "explanation": "前端代码会发送到浏览器，用户能够查看，因此 Key 会暴露。正式项目应通过服务端或安全的密钥管理方式调用。",
      "knowledgePoints": [
        "API Key",
        "前端安全"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q010",
      "chapterId": "ch02",
      "type": "short",
      "difficulty": "hard",
      "score": 10,
      "stem": "PowerShell 调用 DeepSeek API 失败时，请写出一个有条理的排查顺序。",
      "options": [],
      "answer": "先确认网络与请求地址，再检查 Key 和 Authorization 格式，然后检查模型名称、JSON 字段和消息结构，最后检查频率、额度与超时。401/403 优先查认证，400 优先查参数，404 查端点，429 查频率或额度。",
      "explanation": "考查能否按层次定位问题，而不是不断更换 Key 或修改无关代码。",
      "knowledgePoints": [
        "错误排查",
        "HTTP 状态码",
        "API"
      ],
      "rubric": "网络与端点 2 分；认证 2 分；参数与模型 2 分；额度与超时 2 分；能结合状态码说明 2 分。",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q011",
      "chapterId": "ch02",
      "type": "single",
      "difficulty": "normal",
      "score": 5,
      "stem": "关于 API 调用中的 token，下列说法最准确的是？",
      "options": [
        "token 是登录密码",
        "token 是模型处理文本时使用的计量单位，输入和输出长度通常会影响用量",
        "token 越多说明答案一定越准确",
        "token 只影响页面颜色"
      ],
      "answer": [
        1
      ],
      "explanation": "token 是模型处理文本的基本单位，通常用于计算上下文长度与调用量；数量多不等于质量高。",
      "knowledgePoints": [
        "Token",
        "调用成本"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q012",
      "chapterId": "ch02",
      "type": "short",
      "difficulty": "normal",
      "score": 10,
      "stem": "为什么课堂项目不应把真实 API Key 写进 data.js 或 README？请写出两个理由。",
      "options": [],
      "answer": "一是仓库或 Page 文件可能公开，任何人获取 Key 后都可能冒用账户并产生费用；二是 Key 一旦进入 Git 历史，即使后来删除当前文件也可能仍被找回，因此应从源头隔离并及时在服务端撤销、轮换。",
      "explanation": "考查对公开代码、Git 历史和密钥轮换的基本安全意识。",
      "knowledgePoints": [
        "API Key",
        "Git 安全",
        "凭据管理"
      ],
      "rubric": "公开暴露风险 4 分；冒用或费用风险 2 分；Git 历史风险 2 分；删除与轮换措施 2 分。",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q013",
      "chapterId": "ch03",
      "type": "single",
      "difficulty": "easy",
      "score": 5,
      "stem": "关于 Git 与 GitHub，下列说法正确的是？",
      "options": [
        "二者完全一样",
        "Git 负责版本记录，GitHub 可托管 Git 仓库并提供协作与发布功能",
        "GitHub 只能存图片",
        "Git 是 AI 模型名称"
      ],
      "answer": [
        1
      ],
      "explanation": "Git 是版本管理工具，GitHub 是基于 Git 的托管与协作平台。",
      "knowledgePoints": [
        "Git",
        "GitHub"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q014",
      "chapterId": "ch03",
      "type": "multiple",
      "difficulty": "normal",
      "score": 8,
      "stem": "一个便于复查和继续扩充的学习笔记仓库，通常应包含哪些内容？",
      "options": [
        "说明用途、打开方式和文件结构的 README",
        "能够运行的页面及数据文件",
        "知识点、实践任务和来源说明",
        "真实 API Key 和账号密码"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "说明、可运行文件和可追溯的知识内容便于维护；凭据必须排除在公开仓库之外。",
      "knowledgePoints": [
        "仓库结构",
        "README",
        "安全"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q015",
      "chapterId": "ch03",
      "type": "single",
      "difficulty": "easy",
      "score": 5,
      "stem": "下列哪条提交信息最能说明本次改动？",
      "options": [
        "更新",
        "修改一下",
        "docs: 扩充 AI 工具与 API 章节，并新增拓展练习题",
        "111"
      ],
      "answer": [
        2
      ],
      "explanation": "清晰的提交信息应概括改动范围和目的，便于以后追踪项目历史。",
      "knowledgePoints": [
        "Commit",
        "提交信息"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q016",
      "chapterId": "ch03",
      "type": "truefalse",
      "difficulty": "normal",
      "score": 4,
      "stem": "从分支和根目录发布 GitHub Pages 时，入口文件 index.html 需要位于所选发布源目录的顶层。",
      "options": [
        "正确",
        "错误"
      ],
      "answer": [
        0
      ],
      "explanation": "GitHub Pages 会从所选分支和目录寻找网站入口，入口文件必须位于该目录顶层。",
      "knowledgePoints": [
        "GitHub Pages",
        "部署"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q017",
      "chapterId": "ch03",
      "type": "short",
      "difficulty": "normal",
      "score": 10,
      "stem": "请简述一次学习笔记扩充从本地修改到线上验收的流程。",
      "options": [],
      "answer": "先确认资料来源和学习目标，再按现有数据结构修改内容；本地检查页面、章节、题库、控制台和移动布局；写清提交信息并推送；等待 GitHub Pages 发布，再检查在线地址和 404、缓存等问题。",
      "explanation": "考查内容维护、版本记录、测试和部署的完整闭环。",
      "knowledgePoints": [
        "版本管理",
        "部署",
        "质量检查"
      ],
      "rubric": "来源分层 2 分；内容修改 2 分；本地测试 2 分；提交与推送 2 分；线上验收 2 分。",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q018",
      "chapterId": "ch03",
      "type": "short",
      "difficulty": "normal",
      "score": 10,
      "stem": "按通用理解，一个用于整理学习笔记的 Skill 应包含哪些可复用内容？",
      "options": [],
      "answer": "应包含适用场景、资料来源规则、章节结构、事实与拓展的区分方式、安全限制、输出格式和最后检查清单。课堂所指 Skills 的具体平台格式仍应以老师要求为准。",
      "explanation": "考查能否把重复性工作整理为带有边界和检查项的说明。",
      "knowledgePoints": [
        "Skills",
        "学习流程",
        "质量控制"
      ],
      "rubric": "场景与来源 3 分；结构与标注 3 分；安全与输出 2 分；检查清单 2 分。",
      "quality": 3,
      "source": "课程学习练习"
    },
    {
      "id": "q019",
      "chapterId": "ch03",
      "type": "multiple",
      "difficulty": "hard",
      "score": 8,
      "stem": "发布学习笔记前，哪些检查属于必要项？",
      "options": [
        "data.js 能够被正常解析，页面没有脚本错误",
        "核心概念、实践步骤和待核对事项标注清楚",
        "仓库和截图中没有真实 API Key",
        "只要能在自己电脑打开，就无需检查在线地址"
      ],
      "answer": [
        0,
        1,
        2
      ],
      "explanation": "本地可运行不等于线上发布成功；语法、来源标注、安全和线上验收都应检查。",
      "knowledgePoints": [
        "质量检查",
        "来源标注",
        "凭据安全",
        "线上验收"
      ],
      "rubric": "",
      "quality": 3,
      "source": "课程学习练习"
    }
  ]
};
