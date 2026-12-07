(() => {
  "use strict";

  const STORAGE_KEY = "ai2-course-workbench-gao-v2";
  const app = document.querySelector("#app");
  const sidebar = document.querySelector("#sidebar");
  const menuButton = document.querySelector("#menu-button");
  const toastRegion = document.querySelector("#toast-region");
  const viewLabels = {
    overview: "学习总览",
    notes: "章节笔记",
    bank: "知识题库",
    exam: "组卷考试",
    teacher: "教师工作台"
  };

  const typeLabels = {
    single: "单选题",
    multiple: "多选题",
    truefalse: "判断题",
    short: "简答题"
  };

  const difficultyLabels = {
    easy: "基础",
    medium: "进阶",
    hard: "挑战"
  };

  const initialView = window.location.hash.slice(1);
  let savedWorkspace = loadWorkspace();
  let state = {
    data: normalizeCourse(savedWorkspace?.data || window.INITIAL_COURSE_DATA),
    view: viewLabels[initialView] ? initialView : "overview",
    chapterId: "",
    progress: savedWorkspace?.progress || {},
    notes: savedWorkspace?.notes || {},
    attempts: savedWorkspace?.attempts || [],
    generatedExam: savedWorkspace?.generatedExam || null,
    examMode: "paper",
    activeAttemptId: null,
    bankFilters: {
      search: "",
      chapterId: "all",
      type: "all",
      difficulty: "all",
      minQuality: "0"
    },
    examSettings: {
      title: "人工智能应用 · 阶段测验",
      chapterIds: [],
      types: ["single", "multiple", "truefalse", "short"],
      difficulty: "all",
      count: 8,
      minQuality: 0
    }
  };

  state.chapterId = state.data.chapters[0]?.id || "";
  state.examSettings.chapterIds = state.data.chapters.map((chapter) => chapter.id);

  let noteSaveTimer = 0;

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function escapeHTML(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function normalizeCourse(raw) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.chapters) || !Array.isArray(raw.questions)) {
      throw new Error("课程包缺少 chapters 或 questions 数组。");
    }
    const chapters = raw.chapters.map((chapter, index) => ({
      id: String(chapter.id || `chapter-${index + 1}`),
      order: Number(chapter.order || index + 1),
      title: String(chapter.title || `第 ${index + 1} 章`),
      theme: String(chapter.theme || ""),
      summary: String(chapter.summary || ""),
      lectureDate: String(chapter.lectureDate || ""),
      source: String(chapter.source || ""),
      objectives: Array.isArray(chapter.objectives) ? chapter.objectives.map(String) : [],
      sections: Array.isArray(chapter.sections)
        ? chapter.sections.map((section) => ({
            title: String(section.title || "课堂内容"),
            content: Array.isArray(section.content) ? section.content.map(String) : [],
            example: String(section.example || "")
          }))
        : [],
      keyPoints: Array.isArray(chapter.keyPoints) ? chapter.keyPoints.map(String) : [],
      pitfalls: Array.isArray(chapter.pitfalls) ? chapter.pitfalls.map(String) : [],
      activities: Array.isArray(chapter.activities) ? chapter.activities.map(String) : [],
      keywords: Array.isArray(chapter.keywords) ? chapter.keywords.map(String) : []
    }));

    const chapterIds = new Set(chapters.map((chapter) => chapter.id));
    const questions = raw.questions
      .filter((question) => chapterIds.has(String(question.chapterId)))
      .map((question, index) => ({
        id: String(question.id || `question-${index + 1}`),
        chapterId: String(question.chapterId),
        type: ["single", "multiple", "truefalse", "short"].includes(question.type)
          ? question.type
          : "single",
        difficulty: ["easy", "medium", "hard"].includes(question.difficulty)
          ? question.difficulty
          : "medium",
        score: Math.max(1, Number(question.score || 5)),
        stem: String(question.stem || ""),
        options: Array.isArray(question.options) ? question.options.map(String) : [],
        answer: question.answer ?? [],
        explanation: String(question.explanation || ""),
        knowledgePoints: Array.isArray(question.knowledgePoints)
          ? question.knowledgePoints.map(String)
          : [],
        rubric: String(question.rubric || ""),
        quality: Math.min(5, Math.max(1, Number(question.quality || 3))),
        source: String(question.source || "教师录入")
      }));

    return {
      schemaVersion: Number(raw.schemaVersion || 1),
      course: {
        title: String(raw.course?.title || "人工智能应用课程"),
        subtitle: String(raw.course?.subtitle || "课堂笔记与评测"),
        term: String(raw.course?.term || ""),
        instructor: String(raw.course?.instructor || "任课教师"),
        institution: String(raw.course?.institution || ""),
        description: String(raw.course?.description || ""),
        version: String(raw.course?.version || "1.0"),
        lastUpdated: String(raw.course?.lastUpdated || "")
      },
      chapters,
      questions
    };
  }

  function loadWorkspace() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          data: state.data,
          progress: state.progress,
          notes: state.notes,
          attempts: state.attempts,
          generatedExam: state.generatedExam
        })
      );
      return true;
    } catch (error) {
      showToast("浏览器未能保存数据，请导出课程包备份。", "error");
      return false;
    }
  }

  function showToast(message, type = "") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`.trim();
    toast.textContent = message;
    toastRegion.append(toast);
    window.setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function currentChapter() {
    return (
      state.data.chapters.find((chapter) => chapter.id === state.chapterId) ||
      state.data.chapters[0]
    );
  }

  function completedCount() {
    return state.data.chapters.filter((chapter) => state.progress[chapter.id]).length;
  }

  function averageQuality() {
    if (!state.data.questions.length) return "0.0";
    const total = state.data.questions.reduce(
      (sum, question) => sum + Number(question.quality || 0),
      0
    );
    return (total / state.data.questions.length).toFixed(1);
  }

  function chapterTitle(chapterId) {
    return (
      state.data.chapters.find((chapter) => chapter.id === chapterId)?.title || "未知章节"
    );
  }

  function formatDate(dateValue, withTime = false) {
    if (!dateValue) return "未记录";
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return String(dateValue);
    return new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {})
    }).format(date);
  }

  function optionLetter(index) {
    return String.fromCharCode(65 + index);
  }

  function isObjective(question) {
    return question.type !== "short";
  }

  function answerText(question) {
    if (!isObjective(question)) return String(question.answer || "见评分标准");
    if (!Array.isArray(question.answer)) return String(question.answer);
    return question.answer.map((index) => optionLetter(Number(index))).join("、");
  }

  function attemptStats(attempt) {
    const total = attempt.questions.reduce((sum, question) => sum + Number(question.score), 0);
    const scored = attempt.results.reduce(
      (sum, result) => sum + (result.awarded == null ? 0 : Number(result.awarded)),
      0
    );
    const pending = attempt.results.filter((result) => result.awarded == null).length;
    return { total, scored, pending };
  }

  function examStats(exam) {
    if (!exam) return { count: 0, total: 0 };
    return {
      count: exam.questions.length,
      total: exam.questions.reduce((sum, question) => sum + Number(question.score), 0)
    };
  }

  function render() {
    document.querySelector("#sidebar-course-title").textContent = state.data.course.title;
    document.querySelectorAll(".nav-item").forEach((button) => {
      button.classList.toggle("active", button.dataset.view === state.view);
    });

    const renderers = {
      overview: renderOverview,
      notes: renderNotes,
      bank: renderBank,
      exam: renderExam,
      teacher: renderTeacher
    };

    app.innerHTML = (renderers[state.view] || renderOverview)();
    app.classList.remove("view-enter");
    void app.offsetWidth;
    app.classList.add("view-enter");
    sidebar.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");

    if (state.view === "teacher") {
      refreshNewQuestionFields();
    }
  }

  function setView(view) {
    if (!viewLabels[view]) return;
    state.view = view;
    window.history.replaceState(null, "", `#${view}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  }

  function renderOverview() {
    const progress = state.data.chapters.length
      ? Math.round((completedCount() / state.data.chapters.length) * 100)
      : 0;
    const noteCharacters = Object.values(state.notes).join("").length;
    const recentAttempts = [...state.attempts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
    const courseIdentity = [
      state.data.course.institution,
      state.data.course.instructor ? `${state.data.course.instructor}老师` : ""
    ]
      .filter(Boolean)
      .join(" · ");

    return `
      <section class="hero">
        <div>
          <p class="eyebrow">${escapeHTML(courseIdentity || state.data.course.term || "课程工作台")}</p>
          <h1>${escapeHTML(state.data.course.title)}</h1>
          <p class="hero-copy">${escapeHTML(state.data.course.description)}</p>
          <div class="button-row">
            <button class="btn btn-accent" type="button" data-view="notes">继续学习</button>
            <button class="btn btn-secondary" type="button" data-view="exam">创建一份试卷</button>
          </div>
        </div>
        <div class="progress-panel">
          <div class="progress-ring" style="--progress:${progress}">
            <strong>${progress}%</strong>
          </div>
          <div>
            <h3>学习进度</h3>
            <p>已完成 ${completedCount()} / ${state.data.chapters.length} 章</p>
          </div>
        </div>
      </section>

      <section class="metric-grid" aria-label="课程数据概览">
        ${metricCard("课程章节", state.data.chapters.length, `${state.data.course.version || "课程包"}`, "#d9efeb")}
        ${metricCard("可用题目", state.data.questions.length, state.data.questions.length ? `平均质量 ${averageQuality()} / 5` : "等待教师录入", "#e1edf6")}
        ${metricCard("个人摘录", noteCharacters, noteCharacters ? "个字符已记录" : "学习时随手记录", "#faead2")}
        ${metricCard("考试记录", state.attempts.length, "含自动评分与人工批改", "#f1e2eb")}
      </section>

      <div class="section-heading">
        <div>
          <h2>课程地图</h2>
          <p>仅展示已经确认的课堂内容，待补充信息不会当作老师讲授内容</p>
        </div>
        <div class="legend">
          <span><i></i>已完成</span>
          <span><i class="mid"></i>学习中</span>
        </div>
      </div>
      <div class="course-map">
        ${state.data.chapters
          .map((chapter) => {
            const questionCount = state.data.questions.filter(
              (question) => question.chapterId === chapter.id
            ).length;
            return `
              <button
                class="chapter-card ${state.progress[chapter.id] ? "done" : ""}"
                type="button"
                data-action="open-chapter"
                data-chapter-id="${escapeHTML(chapter.id)}"
              >
                <span class="chapter-number">${state.progress[chapter.id] ? "✓" : `0${chapter.order}`.slice(-2)}</span>
                <span>
                  <h3>${escapeHTML(chapter.title)}</h3>
                  <p>${escapeHTML(chapter.summary)}</p>
                </span>
                <span class="tag">${questionCount} 题</span>
              </button>
            `;
          })
          .join("")}
      </div>

      <div class="section-heading">
        <div>
          <h2>近期活动</h2>
          <p>继续上次的学习，或批改等待人工评分的主观题</p>
        </div>
      </div>
      <div class="two-column">
        <div class="panel flush">
          <div class="panel-head">
            <h3>考试与练习</h3>
            <button class="btn btn-ghost btn-sm" type="button" data-view="exam">打开考试中心 →</button>
          </div>
          ${
            recentAttempts.length
              ? `<div class="recent-list">${recentAttempts.map(renderRecentAttempt).join("")}</div>`
              : `<div class="empty-state"><strong>还没有考试记录</strong>组卷后完成作答，客观题会自动评分。</div>`
          }
        </div>
        <div class="panel">
          <p class="eyebrow">整理规则</p>
          <h3>只收录已确认的课堂内容</h3>
          <p class="small muted">章节笔记只记录高春辉老师已经讲授的内容。尚未提供的操作步骤、课堂案例和考试题不会自动补写；题库录入后再按质量评分抽题。</p>
          <div class="button-row">
            <button class="btn btn-secondary btn-sm" type="button" data-view="bank">检查题库</button>
            <button class="btn btn-secondary btn-sm" type="button" data-view="teacher">维护内容</button>
          </div>
        </div>
      </div>
    `;
  }

  function metricCard(label, value, note, color) {
    return `
      <article class="metric-card" style="--metric-color:${escapeHTML(color)}">
        <small>${escapeHTML(label)}</small>
        <strong>${escapeHTML(value)}</strong>
        <div class="metric-note">${escapeHTML(note)}</div>
      </article>
    `;
  }

  function renderRecentAttempt(attempt) {
    const stats = attemptStats(attempt);
    return `
      <div class="recent-item">
        <div>
          <strong>${escapeHTML(attempt.title)}</strong>
          <small>${formatDate(attempt.createdAt, true)} · 待批 ${stats.pending} 题</small>
        </div>
        <span class="score-pill ${stats.pending ? "pending" : ""}">
          ${stats.scored} / ${stats.total}
        </span>
        <button class="btn btn-ghost btn-sm" type="button" data-action="open-attempt" data-attempt-id="${escapeHTML(attempt.id)}">查看</button>
      </div>
    `;
  }

  function renderNotes() {
    const chapter = currentChapter();
    if (!chapter) {
      return `<div class="empty-state"><strong>课程包还没有章节</strong>请到教师工作台导入课程内容。</div>`;
    }
    const index = state.data.chapters.findIndex((item) => item.id === chapter.id);
    const previous = state.data.chapters[index - 1];
    const next = state.data.chapters[index + 1];
    const noteValue = state.notes[chapter.id] || "";
    const completed = Boolean(state.progress[chapter.id]);

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">章节笔记 · Chapter ${String(chapter.order).padStart(2, "0")}</p>
          <h1>${escapeHTML(chapter.title)}</h1>
          <p class="page-subtitle">${escapeHTML(chapter.theme)} · 课堂主线、要点与应用任务</p>
        </div>
        <div class="button-row">
          <button class="btn ${completed ? "btn-secondary" : "btn-primary"}" type="button" data-action="toggle-complete" data-chapter-id="${escapeHTML(chapter.id)}">
            ${completed ? "✓ 已完成本章" : "标记本章完成"}
          </button>
        </div>
      </div>

      <div class="notes-layout">
        <aside class="chapter-index">
          <div class="chapter-index-head">
            <strong>章节目录</strong>
            <span>${state.data.chapters.length} 个章节</span>
          </div>
          <div class="chapter-index-list">
            ${state.data.chapters
              .map(
                (item) => `
                  <button
                    class="chapter-index-item ${item.id === chapter.id ? "active" : ""} ${state.progress[item.id] ? "completed" : ""}"
                    type="button"
                    data-action="select-chapter"
                    data-chapter-id="${escapeHTML(item.id)}"
                  >
                    <span class="index-num">${String(item.order).padStart(2, "0")}</span>
                    <span class="index-title">${escapeHTML(item.title)}</span>
                    <span class="completion-dot" aria-hidden="true"></span>
                  </button>
                `
              )
              .join("")}
          </div>
        </aside>

        <article class="note-document">
          <header class="note-cover" data-chapter="${String(chapter.order).padStart(2, "0")}">
            <p class="eyebrow">${escapeHTML(chapter.theme)}</p>
            <h1>${escapeHTML(chapter.title)}</h1>
            <p>${escapeHTML(chapter.summary)}</p>
            <div class="note-cover-meta">
              ${chapter.lectureDate ? `<span class="tag amber">授课 ${escapeHTML(chapter.lectureDate)}</span>` : ""}
              ${chapter.source ? `<span class="tag">来源 ${escapeHTML(chapter.source)}</span>` : ""}
              ${chapter.keywords.map((keyword) => `<span class="tag teal">${escapeHTML(keyword)}</span>`).join("")}
            </div>
          </header>

          <div class="note-body">
            ${
              chapter.objectives.length
                ? `
                  <section class="objective-box">
                    <span aria-hidden="true">◎</span>
                    <div>
                      <h3>学完本章，应该能够</h3>
                      <ol>${chapter.objectives.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ol>
                    </div>
                  </section>
                `
                : ""
            }

            ${
              chapter.keyPoints.length
                ? `
                  <section class="objective-box knowledge-box">
                    <span aria-hidden="true">知</span>
                    <div>
                      <h3>本课知识点</h3>
                      <ul>${chapter.keyPoints.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
                    </div>
                  </section>
                `
                : ""
            }

            ${chapter.sections.map(renderNoteSection).join("")}

            ${
              chapter.pitfalls.length
                ? `
                  <div class="insight-grid">
                    <section class="insight-card warning">
                      <h3>⚠ 常见误区</h3>
                      <ul>${chapter.pitfalls.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
                    </section>
                  </div>
                `
                : ""
            }

            ${
              chapter.activities.length
                ? `
                  <section class="practice-box">
                    <h3>课堂实践</h3>
                    <ol>${chapter.activities.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ol>
                  </section>
                `
                : ""
            }

            <section class="personal-note">
              <label for="personal-note">
                我的课堂摘录
                <span id="note-save-status">自动保存到当前浏览器</span>
              </label>
              <textarea
                id="personal-note"
                data-chapter-id="${escapeHTML(chapter.id)}"
                placeholder="记录老师补充的例子、自己的疑问或复习提醒……"
              >${escapeHTML(noteValue)}</textarea>
            </section>
          </div>

          <footer class="note-footer">
            <button class="btn btn-secondary btn-sm" type="button" ${previous ? "" : "disabled"} data-action="select-chapter" data-chapter-id="${previous ? escapeHTML(previous.id) : ""}">
              ← 上一章
            </button>
            <span class="micro muted">第 ${chapter.order} / ${state.data.chapters.length} 章</span>
            <button class="btn btn-primary btn-sm" type="button" ${next ? "" : "disabled"} data-action="select-chapter" data-chapter-id="${next ? escapeHTML(next.id) : ""}">
              下一章 →
            </button>
          </footer>
        </article>
      </div>
    `;
  }

  function renderNoteSection(section, index) {
    return `
      <section class="note-section">
        <div class="note-section-title">
          <span>${String(index + 1).padStart(2, "0")}</span>
          <h2>${escapeHTML(section.title)}</h2>
        </div>
        ${section.content.map((paragraph) => `<p>${escapeHTML(paragraph)}</p>`).join("")}
        ${section.example ? `<div class="example-box">${escapeHTML(section.example)}</div>` : ""}
      </section>
    `;
  }

  function getFilteredQuestions() {
    const filters = state.bankFilters;
    const search = filters.search.trim().toLowerCase();
    return state.data.questions.filter((question) => {
      const matchesSearch =
        !search ||
        [
          question.stem,
          question.explanation,
          question.knowledgePoints.join(" "),
          question.source
        ]
          .join(" ")
          .toLowerCase()
          .includes(search);
      const matchesChapter =
        filters.chapterId === "all" || question.chapterId === filters.chapterId;
      const matchesType = filters.type === "all" || question.type === filters.type;
      const matchesDifficulty =
        filters.difficulty === "all" || question.difficulty === filters.difficulty;
      const matchesQuality = Number(question.quality) >= Number(filters.minQuality);
      return matchesSearch && matchesChapter && matchesType && matchesDifficulty && matchesQuality;
    });
  }

  function selected(value, target) {
    return String(value) === String(target) ? "selected" : "";
  }

  function checked(value, values) {
    return values.map(String).includes(String(value)) ? "checked" : "";
  }

  function renderBank() {
    const questions = getFilteredQuestions();
    const filters = state.bankFilters;

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">知识题库</p>
          <h1>筛选与评价题目</h1>
          <p class="page-subtitle">从章节、题型、难度和教师质量评分中筛题。评分越高的题目，越适合优先进入正式考试。</p>
        </div>
        <div class="button-row">
          <button class="btn btn-secondary" type="button" data-view="teacher">添加题目</button>
          <button class="btn btn-primary" type="button" data-view="exam">前往组卷</button>
        </div>
      </div>

      <form class="filter-bar" id="bank-filter-form">
        <div class="field">
          <label for="bank-search">搜索题干、知识点或解析</label>
          <div class="search-input-wrap">
            <input id="bank-search" name="search" type="search" value="${escapeHTML(filters.search)}" placeholder="输入关键词" />
          </div>
        </div>
        <div class="field">
          <label for="bank-chapter">章节</label>
          <select id="bank-chapter" name="chapterId">
            <option value="all" ${selected(filters.chapterId, "all")}>全部章节</option>
            ${state.data.chapters
              .map(
                (chapter) =>
                  `<option value="${escapeHTML(chapter.id)}" ${selected(filters.chapterId, chapter.id)}>${escapeHTML(chapter.title)}</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="field">
          <label for="bank-type">题型</label>
          <select id="bank-type" name="type">
            <option value="all" ${selected(filters.type, "all")}>全部题型</option>
            ${Object.entries(typeLabels)
              .map(
                ([value, label]) =>
                  `<option value="${value}" ${selected(filters.type, value)}>${label}</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="field">
          <label for="bank-difficulty">难度</label>
          <select id="bank-difficulty" name="difficulty">
            <option value="all" ${selected(filters.difficulty, "all")}>全部难度</option>
            ${Object.entries(difficultyLabels)
              .map(
                ([value, label]) =>
                  `<option value="${value}" ${selected(filters.difficulty, value)}>${label}</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="field">
          <label for="bank-quality">最低评分</label>
          <select id="bank-quality" name="minQuality">
            ${[0, 2, 3, 4, 5]
              .map(
                (value) =>
                  `<option value="${value}" ${selected(filters.minQuality, value)}>${value === 0 ? "不限" : `${value} 星及以上`}</option>`
              )
              .join("")}
          </select>
        </div>
        <button class="btn btn-primary" type="submit">筛选</button>
      </form>

      <div class="result-summary">
        <span>找到 <strong>${questions.length}</strong> 道题 · 共 ${state.data.questions.length} 道</span>
        <span class="small">点击星标可更新题目质量评分</span>
      </div>

      <div class="question-list">
        ${
          questions.length
            ? questions.map(renderQuestionCard).join("")
            : `<div class="panel empty-state"><strong>没有符合条件的题目</strong>调整筛选条件，或到教师工作台添加新题。</div>`
        }
      </div>
    `;
  }

  function renderQuestionCard(question) {
    const correctIndexes = Array.isArray(question.answer)
      ? question.answer.map(Number)
      : [];
    return `
      <article class="question-card">
        <div class="question-card-head">
          <span class="question-type-mark">${escapeHTML(typeLabels[question.type] || "题目")}</span>
          <div>
            <p class="question-stem">${escapeHTML(question.stem)}</p>
            <div class="question-meta">
              <span class="tag">${escapeHTML(chapterTitle(question.chapterId))}</span>
              <span class="tag">${escapeHTML(difficultyLabels[question.difficulty])}</span>
              <span class="tag">${question.score} 分</span>
              <span class="tag">${escapeHTML(question.source)}</span>
            </div>
          </div>
          <div class="question-actions">
            <div class="quality" aria-label="题目质量评分">
              ${[1, 2, 3, 4, 5]
                .map(
                  (rating) => `
                    <button
                      class="star-button ${rating <= question.quality ? "active" : ""}"
                      type="button"
                      title="评为 ${rating} 星"
                      aria-label="评为 ${rating} 星"
                      data-action="rate-question"
                      data-question-id="${escapeHTML(question.id)}"
                      data-rating="${rating}"
                    >★</button>
                  `
                )
                .join("")}
            </div>
          </div>
        </div>
        <details class="question-detail">
          <summary>查看选项、答案与评分依据</summary>
          ${
            question.options.length
              ? `<ul class="option-list">${question.options
                  .map(
                    (option, index) =>
                      `<li class="${correctIndexes.includes(index) ? "correct" : ""}"><strong>${optionLetter(index)}.</strong> ${escapeHTML(option)}</li>`
                  )
                  .join("")}</ul>`
              : ""
          }
          <div class="answer-box">
            <strong>参考答案</strong>
            <div>${escapeHTML(answerText(question))}</div>
            ${question.explanation ? `<div class="rubric-line"><strong>解析：</strong>${escapeHTML(question.explanation)}</div>` : ""}
            ${question.rubric ? `<div class="rubric-line"><strong>评分标准：</strong>${escapeHTML(question.rubric)}</div>` : ""}
            ${question.knowledgePoints.length ? `<div class="rubric-line"><strong>知识点：</strong>${question.knowledgePoints.map(escapeHTML).join("、")}</div>` : ""}
          </div>
        </details>
      </article>
    `;
  }

  function examPool(settings) {
    return state.data.questions.filter(
      (question) =>
        settings.chapterIds.includes(question.chapterId) &&
        settings.types.includes(question.type) &&
        (settings.difficulty === "all" || question.difficulty === settings.difficulty) &&
        Number(question.quality) >= Number(settings.minQuality)
    );
  }

  function shuffle(items) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  }

  function renderExam() {
    const settings = state.examSettings;
    const activeAttempt = state.attempts.find(
      (attempt) => attempt.id === state.activeAttemptId
    );
    const stats = examStats(state.generatedExam);

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">组卷考试</p>
          <h1>按知识点抽取题目</h1>
          <p class="page-subtitle">设置范围和条件后随机抽题。试卷完成可自动批改客观题；简答题按参考答案和评分标准人工批改。</p>
        </div>
        <div class="button-row">
          <button class="btn btn-secondary" type="button" data-view="bank">浏览题库</button>
          <button class="btn btn-primary" type="button" data-view="teacher">批改与内容管理</button>
        </div>
      </div>

      <div class="exam-layout">
        <aside class="panel exam-builder">
          <form id="exam-builder-form">
            <div class="builder-section">
              <div class="field">
                <label for="exam-title">试卷标题</label>
                <input id="exam-title" name="title" value="${escapeHTML(settings.title)}" required />
              </div>
            </div>

            <div class="builder-section">
              <span class="field-label">章节范围</span>
              <div class="checkbox-grid">
                ${state.data.chapters
                  .map(
                    (chapter) => `
                      <label class="check-item">
                        <input type="checkbox" name="chapters" value="${escapeHTML(chapter.id)}" ${checked(chapter.id, settings.chapterIds)} />
                        <span>${escapeHTML(chapter.title)}</span>
                      </label>
                    `
                  )
                  .join("")}
              </div>
            </div>

            <div class="builder-section">
              <span class="field-label">题型</span>
              <div class="checkbox-grid">
                ${Object.entries(typeLabels)
                  .map(
                    ([value, label]) => `
                      <label class="check-item">
                        <input type="checkbox" name="types" value="${value}" ${checked(value, settings.types)} />
                        <span>${label}</span>
                      </label>
                    `
                  )
                  .join("")}
              </div>
            </div>

            <div class="builder-section">
              <div class="form-grid">
                <div class="field">
                  <label for="exam-difficulty">难度</label>
                  <select id="exam-difficulty" name="difficulty">
                    <option value="all" ${selected(settings.difficulty, "all")}>混合难度</option>
                    ${Object.entries(difficultyLabels)
                      .map(
                        ([value, label]) =>
                          `<option value="${value}" ${selected(settings.difficulty, value)}>${label}</option>`
                      )
                      .join("")}
                  </select>
                </div>
                <div class="field">
                  <label for="exam-count">题目数量</label>
                  <input id="exam-count" name="count" type="number" min="1" max="50" value="${escapeHTML(settings.count)}" />
                </div>
                <div class="field full">
                  <label for="exam-quality">最低题目质量</label>
                  <select id="exam-quality" name="minQuality">
                    ${[0, 2, 3, 4, 5]
                      .map(
                        (value) =>
                          `<option value="${value}" ${selected(settings.minQuality, value)}>${value === 0 ? "不限" : `${value} 星及以上`}</option>`
                      )
                      .join("")}
                  </select>
                </div>
              </div>
              <div class="builder-tip" style="margin-top:12px">
                当前条件下约有 <strong>${examPool(settings).length}</strong> 道题可选。评分由教师在“知识题库”中维护。
              </div>
            </div>

            <div class="builder-section">
              <button class="btn btn-primary" type="submit" style="width:100%">随机抽题并生成试卷</button>
            </div>
          </form>
        </aside>

        <div>
          ${
            activeAttempt
              ? renderAttemptResult(activeAttempt)
              : state.examMode === "take" && state.generatedExam
                ? renderTakingExam(state.generatedExam)
                : state.generatedExam
                  ? renderGeneratedExam(state.generatedExam)
                  : renderExamEmpty()
          }
        </div>
      </div>
    `;
  }

  function renderExamEmpty() {
    return `
      <div class="paper-wrap">
        <div class="paper-empty">
          <div>
            <div class="paper-empty-mark">✓</div>
            <h3>试卷将在这里生成</h3>
            <p>在左侧选择章节、题型、难度和题目质量范围。系统随机抽取题目，并默认隐藏答案。</p>
            <p class="micro muted" style="margin-top:8px">已生成 ${examStats(state.generatedExam).count} 题</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderGeneratedExam(exam) {
    const stats = examStats(exam);
    const showAnswers = state.examMode === "answers";
    return `
      <div class="paper-wrap">
        <div class="paper-toolbar">
          <span class="small"><strong>${stats.count}</strong> 题 · 总分 <strong>${stats.total}</strong></span>
          <div class="button-row">
            <button class="btn btn-secondary btn-sm" type="button" data-action="set-exam-mode" data-mode="${showAnswers ? "paper" : "answers"}">
              ${showAnswers ? "隐藏答案" : "查看答案版"}
            </button>
            <button class="btn btn-accent btn-sm" type="button" data-action="start-exam">开始作答</button>
            <button class="btn btn-secondary btn-sm" type="button" data-action="print-exam">打印</button>
            <button class="btn btn-ghost btn-sm" type="button" data-action="clear-exam">清空</button>
          </div>
        </div>
        <div class="paper">
          ${renderPaperHeader(exam)}
          ${exam.questions
            .map((question, index) => renderPaperQuestion(question, index, showAnswers, false))
            .join("")}
        </div>
      </div>
    `;
  }

  function renderPaperHeader(exam) {
    const stats = examStats(exam);
    return `
      <header class="paper-header">
        <h2>${escapeHTML(exam.title)}</h2>
        <p>${escapeHTML(state.data.course.title)} · ${escapeHTML(state.data.course.term)}</p>
        <div class="paper-meta">
          <span>姓名：________________</span>
          <span>共 ${stats.count} 题</span>
          <span>总分：${stats.total} 分</span>
          <span>生成时间：${formatDate(exam.createdAt)}</span>
        </div>
      </header>
    `;
  }

  function renderPaperQuestion(question, index, showAnswer, taking) {
    return `
      <section class="paper-question">
        <div class="paper-question-head">
          <strong>${index + 1}. ${escapeHTML(question.stem)}</strong>
          <span class="paper-score">${question.score} 分</span>
        </div>
        ${
          question.type === "short"
            ? taking
              ? `<textarea class="short-answer-input" name="q-${escapeHTML(question.id)}" placeholder="请写下你的答案和推理过程"></textarea>`
              : `<div style="height:78px;border-bottom:1px dashed #ccc;margin-top:12px"></div><div style="height:78px;border-bottom:1px dashed #ccc"></div>`
            : `<div class="paper-options">${question.options
                .map((option, optionIndex) => {
                  const inputType = question.type === "multiple" ? "checkbox" : "radio";
                  return `
                    <label class="answer-option">
                      <input
                        type="${inputType}"
                        name="q-${escapeHTML(question.id)}"
                        value="${optionIndex}"
                        ${taking ? "" : "disabled"}
                      />
                      <span><strong>${optionLetter(optionIndex)}.</strong> ${escapeHTML(option)}</span>
                    </label>
                  `;
                })
                .join("")}</div>`
        }
        ${
          showAnswer
            ? `
              <div class="answer-key">
                <strong>参考答案：${escapeHTML(answerText(question))}</strong>
                <div>${escapeHTML(question.explanation)}</div>
                ${question.rubric ? `<div style="margin-top:5px"><strong>评分标准：</strong>${escapeHTML(question.rubric)}</div>` : ""}
              </div>
            `
            : ""
        }
      </section>
    `;
  }

  function renderTakingExam(exam) {
    const stats = examStats(exam);
    return `
      <div class="paper-wrap">
        <div class="paper-toolbar">
          <span class="small">作答模式 · <strong>${stats.count}</strong> 题 · 总分 <strong>${stats.total}</strong></span>
          <button class="btn btn-ghost btn-sm" type="button" data-action="cancel-exam">取消作答</button>
        </div>
        <form class="paper" id="take-exam-form">
          ${renderPaperHeader(exam)}
          ${exam.questions
            .map((question, index) => renderPaperQuestion(question, index, false, true))
            .join("")}
          <div class="button-row" style="margin-top:20px">
            <button class="btn btn-primary" type="submit">提交并自动评分</button>
            <span class="small muted">简答题提交后进入人工评分。</span>
          </div>
        </form>
      </div>
    `;
  }

  function renderAttemptResult(attempt) {
    const stats = attemptStats(attempt);
    const date = formatDate(attempt.createdAt, true);
    return `
      <div class="paper-wrap">
        <div class="paper-toolbar">
          <span class="small">${escapeHTML(attempt.title)} · ${date}</span>
          <div class="button-row">
            <button class="btn btn-secondary btn-sm" type="button" data-action="print-result">打印</button>
            <button class="btn btn-ghost btn-sm" type="button" data-action="close-result">关闭结果</button>
          </div>
        </div>
        <div class="paper">
          <div class="result-banner">
            <div class="result-score">
              ${stats.scored}
              <small>/ ${stats.total}</small>
            </div>
            <div>
              <h3>${stats.pending ? "等待人工评分" : "评分完成"}</h3>
              <p>${stats.pending ? `还有 ${stats.pending} 道简答题需要按评分标准批改。` : "所有题目均已完成评分。"}</p>
            </div>
            <span class="score-pill ${stats.pending ? "pending" : ""}">${stats.pending ? "待批改" : "已批改"}</span>
          </div>

          ${attempt.questions
            .map((question, index) => {
              const result = attempt.results.find((item) => item.questionId === question.id);
              return renderResultQuestion(question, index, result, attempt.id);
            })
            .join("")}
        </div>
      </div>
    `;
  }

  function renderResultQuestion(question, index, result, attemptId) {
    const studentAnswer =
      question.type === "short"
        ? result.response || "未作答"
        : Array.isArray(result.response)
          ? result.response.map((value) => optionLetter(Number(value))).join("、") || "未作答"
          : "未作答";
    return `
      <section class="paper-question">
        <div class="paper-question-head">
          <strong>${index + 1}. ${escapeHTML(question.stem)}</strong>
          <span class="score-pill ${result.awarded == null ? "pending" : ""}">
            ${result.awarded == null ? "待评分" : `${result.awarded} / ${question.score}`}
          </span>
        </div>
        <div class="result-detail">
          <div><strong>你的答案：</strong>${escapeHTML(studentAnswer)}</div>
          <div><strong>参考答案：</strong>${escapeHTML(answerText(question))}</div>
          ${question.explanation ? `<div><strong>解析：</strong>${escapeHTML(question.explanation)}</div>` : ""}
          ${question.rubric ? `<div><strong>评分标准：</strong>${escapeHTML(question.rubric)}</div>` : ""}
        </div>
        ${
          result.awarded == null
            ? `
              <label class="manual-grade">
                教师评分（0–${question.score}）
                <input
                  class="manual-score-input"
                  type="number"
                  min="0"
                  max="${question.score}"
                  step="0.5"
                  value="0"
                  data-attempt-id="${escapeHTML(attemptId)}"
                  data-question-id="${escapeHTML(question.id)}"
                  aria-label="第 ${index + 1} 题教师评分"
                />
              </label>
            `
            : ""
        }
      </section>
    `;
  }

  function renderTeacher() {
    const pendingAttempts = state.attempts
      .filter((attempt) => attemptStats(attempt).pending > 0)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const qualityCounts = [1, 2, 3, 4, 5].map(
      (rating) =>
        state.data.questions.filter((question) => Number(question.quality) === rating).length
    );

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">教师工作台</p>
          <h1>内容、题目与批改</h1>
          <p class="page-subtitle">整理课堂内容后维护题目，按质量评分筛选进试卷，并在这里处理需要人工判断的简答题。</p>
        </div>
        <div class="button-row">
          <button class="btn btn-secondary" type="button" data-view="bank">查看题库</button>
          <button class="btn btn-primary" type="button" data-action="export-course">导出课程包</button>
        </div>
      </div>

      <section class="metric-grid">
        ${metricCard("课程章节", state.data.chapters.length, `最近更新 ${escapeHTML(state.data.course.lastUpdated || "未记录")}`, "#d9efeb")}
        ${metricCard("题库总量", state.data.questions.length, `平均质量 ${averageQuality()} / 5`, "#e1edf6")}
        ${metricCard("待批简答题", pendingAttempts.reduce((sum, attempt) => sum + attemptStats(attempt).pending, 0), `${pendingAttempts.length} 份考试`, "#faead2")}
        ${metricCard("高评分题", state.data.questions.filter((question) => question.quality >= 4).length, "4 星及以上", "#e8f0cc")}
      </section>

      <div class="teacher-grid">
        <div style="display:grid;gap:18px">
          <section class="panel">
            <div class="panel-head" style="padding:0 0 15px;margin-bottom:18px">
              <div>
                <h2>新增题目</h2>
                <p class="small muted" style="margin:3px 0 0">必填项会进入题库，并立即参与组卷。</p>
              </div>
            </div>
            <form id="new-question-form" class="form-grid">
              <div class="field">
                <label for="new-chapter">所属章节</label>
                <select id="new-chapter" name="chapterId" required>
                  ${state.data.chapters
                    .map(
                      (chapter) =>
                        `<option value="${escapeHTML(chapter.id)}">${escapeHTML(chapter.title)}</option>`
                    )
                    .join("")}
                </select>
              </div>
              <div class="field">
                <label for="new-question-type">题型</label>
                <select id="new-question-type" name="type">
                  ${Object.entries(typeLabels)
                    .map(([value, label]) => `<option value="${value}">${label}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="field">
                <label for="new-difficulty">难度</label>
                <select id="new-difficulty" name="difficulty">
                  ${Object.entries(difficultyLabels)
                    .map(([value, label]) => `<option value="${value}">${label}</option>`)
                    .join("")}
                </select>
              </div>
              <div class="field">
                <label for="new-score">分值</label>
                <input id="new-score" name="score" type="number" min="1" max="100" value="5" required />
              </div>
              <div class="field full">
                <label for="new-stem">题干</label>
                <textarea id="new-stem" name="stem" required placeholder="写清情境与提问"></textarea>
              </div>
              <div class="field full" id="new-options-field">
                <label for="new-options">选项（每行一项）</label>
                <textarea id="new-options" name="options" placeholder="第一项&#10;第二项&#10;第三项"></textarea>
                <span class="field-hint">判断题会自动使用“正确 / 错误”，无需填写选项。</span>
              </div>
              <div class="field full" id="new-correct-field">
                <label for="new-correct">正确选项序号（从 1 开始）</label>
                <input id="new-correct" name="correct" placeholder="单选填 1；多选填 1,3；判断题填 1 或 2" />
              </div>
              <div class="field full" id="new-short-field" hidden>
                <label for="new-answer">简答题参考答案</label>
                <textarea id="new-answer" name="answer" placeholder="写出可对照的参考答案"></textarea>
              </div>
              <div class="field full">
                <label for="new-explanation">解析</label>
                <textarea id="new-explanation" name="explanation" placeholder="说明为什么是这个答案"></textarea>
              </div>
              <div class="field full">
                <label for="new-rubric">评分标准（简答题建议填写）</label>
                <textarea id="new-rubric" name="rubric" placeholder="例如：概念正确 3 分；结合案例 4 分；结论合理 3 分"></textarea>
              </div>
              <div class="field">
                <label for="new-knowledge-points">知识点（用逗号分隔）</label>
                <input id="new-knowledge-points" name="knowledgePoints" placeholder="模型评估, 指标选择" />
              </div>
              <div class="field">
                <label for="new-quality">初始质量评分</label>
                <select id="new-quality" name="quality">
                  <option value="3">3 星 · 可用</option>
                  <option value="4">4 星 · 推荐</option>
                  <option value="5">5 星 · 核心</option>
                  <option value="2">2 星 · 待完善</option>
                  <option value="1">1 星 · 暂不使用</option>
                </select>
              </div>
              <div class="field full">
                <div class="button-row">
                  <button class="btn btn-primary" type="submit">保存到题库</button>
                  <span class="small muted">新题保存后会获得唯一编号。</span>
                </div>
              </div>
            </form>
          </section>

          <section class="panel flush">
            <div class="panel-head">
              <div>
                <h2>待批改考试</h2>
                <p class="small muted" style="margin:2px 0 0">客观题已自动评分，点击进入简答题评分。</p>
              </div>
              <span class="tag amber">${pendingAttempts.length} 份</span>
            </div>
            ${
              pendingAttempts.length
                ? `<div class="attempt-list">${pendingAttempts
                    .map((attempt) => {
                      const stats = attemptStats(attempt);
                      return `
                        <div class="attempt-row">
                          <div>
                            <strong>${escapeHTML(attempt.title)}</strong>
                            <small>${formatDate(attempt.createdAt, true)} · ${stats.pending} 道待批</small>
                          </div>
                          <span class="score-pill pending">${stats.scored} / ${stats.total}</span>
                          <button class="btn btn-primary btn-sm" type="button" data-action="open-attempt" data-attempt-id="${escapeHTML(attempt.id)}">批改</button>
                        </div>
                      `;
                    })
                    .join("")}</div>`
                : `<div class="empty-state"><strong>没有待批考试</strong>完成带简答题的练习后，记录会出现在这里。</div>`
            }
          </section>
        </div>

        <aside style="display:grid;gap:18px">
          <section class="panel">
            <p class="eyebrow">内容维护</p>
            <h2>课程包导入与备份</h2>
            <div class="teacher-guide">
              <div class="guide-step">
                <span>1</span>
                <div><h4>整理讲义</h4><p>把老师提供的课件、板书和补充案例放入对应章节。</p></div>
              </div>
              <div class="guide-step">
                <span>2</span>
                <div><h4>创建题目</h4><p>每题绑定章节、知识点、难度、答案和评分标准。</p></div>
              </div>
              <div class="guide-step">
                <span>3</span>
                <div><h4>质量评分</h4><p>教师在题库中用 1–5 星评价，组卷时可按最低星级筛选。</p></div>
              </div>
              <div class="guide-step">
                <span>4</span>
                <div><h4>定期导出</h4><p>浏览器数据可能被清理，正式题库应导出 JSON 另存。</p></div>
              </div>
            </div>
            <div class="data-actions">
              <label class="btn btn-secondary import-label">
                导入课程包（JSON）
                <input id="course-import" type="file" accept=".json,application/json" />
              </label>
              <button class="btn btn-primary" type="button" data-action="export-course">导出当前课程包</button>
            </div>
          </section>

          <section class="panel">
            <p class="eyebrow">质量分布</p>
            <h3>题目评分</h3>
            <div style="display:grid;gap:9px;margin-top:14px">
              ${qualityCounts
                .map((count, index) => {
                  const star = index + 1;
                  const width = state.data.questions.length
                    ? Math.round((count / state.data.questions.length) * 100)
                    : 0;
                  return `
                    <div>
                      <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--ink-soft);margin-bottom:3px">
                        <span>${star} 星</span><span>${count} 题</span>
                      </div>
                      <div style="height:5px;border-radius:999px;background:var(--surface-2);overflow:hidden">
                        <div style="height:100%;width:${width}%;background:${star >= 4 ? "var(--teal)" : star === 3 ? "var(--amber)" : "var(--rose)"}"></div>
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </section>

          <div class="notice">
            <strong>内容边界</strong><br />
            当前项目只记录高春辉老师已经明确讲授的三节课信息。题库暂时为空；新增课堂内容和考试题目前应先确认老师是否讲过。
          </div>
        </aside>
      </div>
    `;
  }

  function refreshNewQuestionFields() {
    const typeSelect = document.querySelector("#new-question-type");
    if (!typeSelect) return;
    const isShort = typeSelect.value === "short";
    const isTrueFalse = typeSelect.value === "truefalse";
    const optionsField = document.querySelector("#new-options-field");
    const correctField = document.querySelector("#new-correct-field");
    const shortField = document.querySelector("#new-short-field");
    optionsField.hidden = isShort || isTrueFalse;
    correctField.hidden = isShort;
    shortField.hidden = !isShort;
  }

  function handleGenerateExam(form) {
    const formData = new FormData(form);
    const settings = {
      title: String(formData.get("title") || "").trim(),
      chapterIds: formData.getAll("chapters").map(String),
      types: formData.getAll("types").map(String),
      difficulty: String(formData.get("difficulty") || "all"),
      count: Math.max(1, Math.min(50, Number(formData.get("count") || 1))),
      minQuality: Number(formData.get("minQuality") || 0)
    };

    if (!settings.title) {
      showToast("请填写试卷标题。", "error");
      return;
    }
    if (!settings.chapterIds.length) {
      showToast("请至少选择一个章节。", "error");
      return;
    }
    if (!settings.types.length) {
      showToast("请至少选择一种题型。", "error");
      return;
    }

    const pool = examPool(settings);
    if (!pool.length) {
      showToast("当前条件下没有可用题目，请放宽筛选。", "error");
      return;
    }
    if (settings.count > pool.length) {
      showToast(`题库中只有 ${pool.length} 道题符合条件，已全部抽取。`);
    }

    state.examSettings = settings;
    state.generatedExam = {
      id: `exam-${Date.now()}`,
      title: settings.title,
      createdAt: new Date().toISOString(),
      questions: shuffle(pool)
        .slice(0, Math.min(settings.count, pool.length))
        .map(deepClone)
    };
    state.examMode = "paper";
    state.activeAttemptId = null;
    persist();
    render();
    showToast(`已生成 ${state.generatedExam.questions.length} 道题的试卷。`);
  }

  function normalizeIndexes(values) {
    return [...new Set(values.map(Number).filter(Number.isInteger))].sort((a, b) => a - b);
  }

  function arraysEqual(left, right) {
    const a = normalizeIndexes(left);
    const b = normalizeIndexes(right);
    return a.length === b.length && a.every((value, index) => value === b[index]);
  }

  function handleTakeExam(form) {
    if (!state.generatedExam) return;
    const formData = new FormData(form);
    const results = state.generatedExam.questions.map((question) => {
      if (question.type === "short") {
        return {
          questionId: question.id,
          response: String(formData.get(`q-${question.id}`) || "").trim(),
          awarded: null,
          correct: null
        };
      }
      const response = normalizeIndexes(formData.getAll(`q-${question.id}`).map(String));
      const correct = arraysEqual(response, question.answer);
      return {
        questionId: question.id,
        response,
        awarded: correct ? Number(question.score) : 0,
        correct
      };
    });

    const attempt = {
      id: `attempt-${Date.now()}`,
      examId: state.generatedExam.id,
      title: state.generatedExam.title,
      createdAt: new Date().toISOString(),
      questions: deepClone(state.generatedExam.questions),
      results
    };

    state.attempts.unshift(attempt);
    state.activeAttemptId = attempt.id;
    state.examMode = "result";
    persist();
    render();
    const stats = attemptStats(attempt);
    showToast(
      stats.pending
        ? `客观题已评分，${stats.pending} 道简答题等待教师批改。`
        : "试卷已完成自动评分。"
    );
  }

  function handleQuestionRating(questionId, rating) {
    const question = state.data.questions.find((item) => item.id === questionId);
    if (!question) return;
    question.quality = Math.min(5, Math.max(1, Number(rating)));
    persist();
    render();
    showToast(`题目质量已更新为 ${question.quality} 星。`);
  }

  function handleNewQuestion(form) {
    const formData = new FormData(form);
    const type = String(formData.get("type"));
    const stem = String(formData.get("stem") || "").trim();
    if (!stem) {
      showToast("题干不能为空。", "error");
      return;
    }

    let options = [];
    let answer = [];
    if (type === "truefalse") {
      options = ["正确", "错误"];
      const value = Number(formData.get("correct"));
      if (![1, 2].includes(value)) {
        showToast("判断题的正确选项应填写 1 或 2。", "error");
        return;
      }
      answer = [value - 1];
    } else if (type === "short") {
      answer = String(formData.get("answer") || "").trim();
      if (!answer) {
        showToast("简答题需要填写参考答案。", "error");
        return;
      }
    } else {
      options = String(formData.get("options") || "")
        .split(/\r?\n/)
        .map((option) => option.trim())
        .filter(Boolean);
      if (options.length < 2) {
        showToast("选择题至少需要两个选项。", "error");
        return;
      }
      answer = normalizeIndexes(
        String(formData.get("correct") || "")
          .split(/[,，、\s]+/)
          .filter(Boolean)
          .map((value) => Number(value) - 1)
      ).filter((index) => index >= 0 && index < options.length);
      if (!answer.length) {
        showToast("请填写有效的正确选项序号。", "error");
        return;
      }
      if (type === "single" && answer.length !== 1) {
        showToast("单选题只能设置一个正确选项。", "error");
        return;
      }
    }

    const question = {
      id: `q-${Date.now()}`,
      chapterId: String(formData.get("chapterId")),
      type,
      difficulty: String(formData.get("difficulty")),
      score: Math.max(1, Number(formData.get("score") || 5)),
      stem,
      options,
      answer,
      explanation: String(formData.get("explanation") || "").trim(),
      knowledgePoints: String(formData.get("knowledgePoints") || "")
        .split(/[,，、]/)
        .map((value) => value.trim())
        .filter(Boolean),
      rubric: String(formData.get("rubric") || "").trim(),
      quality: Number(formData.get("quality") || 3),
      source: "教师录入"
    };

    state.data.questions.push(question);
    persist();
    render();
    showToast("题目已加入题库。");
  }

  function handleCourseImport(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const normalized = normalizeCourse(parsed);
        if (!normalized.chapters.length) {
          throw new Error("课程包中没有有效章节。");
        }
        state.data = normalized;
        state.chapterId = normalized.chapters[0].id;
        state.generatedExam = null;
        state.activeAttemptId = null;
        state.examSettings.chapterIds = normalized.chapters.map((chapter) => chapter.id);
        state.examSettings.types = ["single", "multiple", "truefalse", "short"];
        persist();
        render();
        showToast(`已导入《${normalized.course.title}》，共 ${normalized.chapters.length} 章、${normalized.questions.length} 题。`);
      } catch (error) {
        showToast(`导入失败：${error.message}`, "error");
      }
    };
    reader.onerror = () => showToast("文件读取失败。", "error");
    reader.readAsText(file, "utf-8");
  }

  function exportCourse() {
    const blob = new Blob([JSON.stringify(state.data, null, 2)], {
      type: "application/json;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeTitle = state.data.course.title.replace(/[\\/:*?"<>|]/g, "-");
    link.href = url;
    link.download = `${safeTitle}-课程包-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("课程包已导出。");
  }

  function handleManualScore(input) {
    const attempt = state.attempts.find((item) => item.id === input.dataset.attemptId);
    if (!attempt) return;
    const result = attempt.results.find((item) => item.questionId === input.dataset.questionId);
    if (!result) return;
    const question = attempt.questions.find((item) => item.id === input.dataset.questionId);
    if (!question) return;
    const value = Number(input.value);
    if (!Number.isFinite(value) || value < 0 || value > Number(question.score)) {
      showToast(`分数应在 0 到 ${question.score} 之间。`, "error");
      input.value = 0;
      return;
    }
    result.awarded = Math.round(value * 2) / 2;
    persist();
    render();
    showToast("评分已保存。");
  }

  document.addEventListener("click", (event) => {
    const viewTarget = event.target.closest("[data-view]");
    if (viewTarget) {
      setView(viewTarget.dataset.view);
      return;
    }

    const actionTarget = event.target.closest("[data-action]");
    if (!actionTarget) return;
    const action = actionTarget.dataset.action;

    if (action === "open-chapter" || action === "select-chapter") {
      state.chapterId = actionTarget.dataset.chapterId;
      setView("notes");
      return;
    }

    if (action === "toggle-complete") {
      const chapterId = actionTarget.dataset.chapterId;
      state.progress[chapterId] = !state.progress[chapterId];
      persist();
      render();
      showToast(state.progress[chapterId] ? "已标记本章完成。" : "已取消完成标记。");
      return;
    }

    if (action === "rate-question") {
      handleQuestionRating(actionTarget.dataset.questionId, actionTarget.dataset.rating);
      return;
    }

    if (action === "set-exam-mode") {
      state.examMode = actionTarget.dataset.mode;
      state.activeAttemptId = null;
      render();
      return;
    }

    if (action === "start-exam") {
      state.examMode = "take";
      state.activeAttemptId = null;
      render();
      return;
    }

    if (action === "cancel-exam") {
      state.examMode = "paper";
      render();
      return;
    }

    if (action === "clear-exam") {
      state.generatedExam = null;
      state.examMode = "paper";
      state.activeAttemptId = null;
      persist();
      render();
      showToast("当前试卷已清空，考试记录仍保留。");
      return;
    }

    if (action === "open-attempt") {
      state.activeAttemptId = actionTarget.dataset.attemptId;
      state.view = "exam";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (action === "close-result") {
      state.activeAttemptId = null;
      state.examMode = "paper";
      render();
      return;
    }

    if (action === "print-exam" || action === "print-result") {
      window.setTimeout(() => window.print(), 80);
      return;
    }

    if (action === "export-course") {
      exportCourse();
    }
  });

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (form.id === "bank-filter-form") {
      event.preventDefault();
      const formData = new FormData(form);
      state.bankFilters = {
        search: String(formData.get("search") || ""),
        chapterId: String(formData.get("chapterId") || "all"),
        type: String(formData.get("type") || "all"),
        difficulty: String(formData.get("difficulty") || "all"),
        minQuality: String(formData.get("minQuality") || "0")
      };
      render();
      return;
    }

    if (form.id === "exam-builder-form") {
      event.preventDefault();
      handleGenerateExam(form);
      return;
    }

    if (form.id === "take-exam-form") {
      event.preventDefault();
      handleTakeExam(form);
      return;
    }

    if (form.id === "new-question-form") {
      event.preventDefault();
      handleNewQuestion(form);
    }
  });

  document.addEventListener("change", (event) => {
    if (event.target.id === "new-question-type") {
      refreshNewQuestionFields();
    }
    if (event.target.id === "course-import") {
      handleCourseImport(event.target.files?.[0]);
    }
    if (event.target.classList.contains("manual-score-input")) {
      handleManualScore(event.target);
    }
  });

  document.addEventListener("input", (event) => {
    if (event.target.id !== "personal-note") return;
    const chapterId = event.target.dataset.chapterId;
    state.notes[chapterId] = event.target.value;
    const status = document.querySelector("#note-save-status");
    if (status) status.textContent = "正在保存…";
    window.clearTimeout(noteSaveTimer);
    noteSaveTimer = window.setTimeout(() => {
      persist();
      const currentStatus = document.querySelector("#note-save-status");
      if (currentStatus) currentStatus.textContent = "已自动保存";
    }, 420);
  });

  menuButton.addEventListener("click", () => {
    const open = sidebar.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });

  document.addEventListener("click", (event) => {
    if (
      sidebar.classList.contains("open") &&
      !sidebar.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      sidebar.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });

  render();
})();
