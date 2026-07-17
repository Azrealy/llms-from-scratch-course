(function () {
  "use strict";

  const course = window.LLM_COURSE;
  const page = document.body.dataset.page;
  const app = document.getElementById("courseApp");
  const codeBlocks = new Map();

  if (!course || !app) return;

  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const chapterHref = (chapter) => (page === "hub" ? chapter.url : `${chapter.slug}.html`);
  const repositoryHref = (path) => (page === "hub" ? path : `../${path}`);

  function completedChapters() {
    try {
      return JSON.parse(localStorage.getItem("llm-course-completed") || "[]");
    } catch {
      return [];
    }
  }

  function saveCompleted(ids) {
    try {
      localStorage.setItem("llm-course-completed", JSON.stringify(ids));
    } catch {
      // Progress storage can be unavailable on restricted local-file origins.
    }
  }

  function markComplete(id) {
    const completed = completedChapters();
    if (!completed.includes(id)) {
      completed.push(id);
      saveCompleted(completed);
    }
    updateGlobalProgress();
  }

  function progressMarkup(compact) {
    const complete = completedChapters().length;
    const percent = Math.round((complete / course.chapters.length) * 100);
    return `
      <div class="global-progress ${compact ? "compact" : ""}">
        <div><span>Course progress</span><b>${complete} / ${course.chapters.length} chapters</b></div>
        <i><b style="width:${percent}%"></b></i>
      </div>`;
  }

  function updateGlobalProgress() {
    document.querySelectorAll(".global-progress").forEach((node) => {
      const complete = completedChapters().length;
      const percent = Math.round((complete / course.chapters.length) * 100);
      node.querySelector("div b").textContent = `${complete} / ${course.chapters.length} chapters`;
      node.querySelector("i b").style.width = `${percent}%`;
    });
    document.querySelectorAll("[data-chapter-status]").forEach((node) => {
      const id = Number(node.dataset.chapterStatus);
      const done = completedChapters().includes(id);
      node.classList.toggle("done", done);
      node.textContent = done ? "✓ completed" : `Chapter ${String(id).padStart(2, "0")}`;
    });
  }

  function topNav(chapter) {
    const chapterLinks = course.chapters
      .map(
        (item) => `
          <a href="${chapterHref(item)}" class="${chapter && item.id === chapter.id ? "on" : ""}">
            <span>${String(item.id).padStart(2, "0")}</span>${escapeHtml(item.shortTitle)}
          </a>`
      )
      .join("");

    return `
      <nav class="course-top">
        <div class="shell top-inner">
          <a class="course-brand" href="${page === "hub" ? "#top" : "../index.html"}">
            LLMs<em>·</em>from Scratch <small>course</small>
          </a>
          <div class="chapter-strip">${chapterLinks}</div>
          ${progressMarkup(true)}
        </div>
      </nav>`;
  }

  function renderHub() {
    const totalLessons = course.chapters.reduce((sum, chapter) => sum + chapter.lessons.length, 0);
    const cards = course.chapters
      .map(
        (chapter) => `
          <article class="path-card reveal">
            <div class="path-index">
              <span data-chapter-status="${chapter.id}">Chapter ${String(chapter.id).padStart(2, "0")}</span>
              <b>${chapter.duration}</b>
            </div>
            <div class="path-body">
              <div class="path-icon path-icon-${chapter.lab}" aria-hidden="true">${hubIcon(chapter.lab)}</div>
              <h2>${escapeHtml(chapter.title)}</h2>
              <p>${escapeHtml(chapter.description)}</p>
              <ul>
                ${chapter.outcomes.map((outcome) => `<li>${escapeHtml(outcome)}</li>`).join("")}
              </ul>
            </div>
            <div class="path-foot">
              <span>${chapter.lessons.length} guided lessons</span>
              <a href="${chapter.url}">Start chapter →</a>
            </div>
          </article>`
      )
      .join("");

    app.innerHTML = `
      ${topNav(null)}
      <header class="hub-hero" id="top">
        <div class="shell hub-hero-grid">
          <div>
            <div class="eyebrow">A complete guided course · built from the repository notebooks</div>
            <h1>From a blank tensor to an <em>instruction-following LLM.</em></h1>
            <p class="hub-lede">
              Learn the whole machine in dependency order. Every chapter is a separate teaching page with
              interactive models, selectable examples, tensor-shape tracking, notebook code replays, and a checkpoint.
            </p>
            <div class="hero-buttons">
              <a class="primary-button" href="course/ch01.html">Begin with chapter 1 →</a>
              <a class="plain-button" href="${repositoryHref("setup/README.md")}">Set up the notebooks ↗</a>
            </div>
            <div class="course-facts">
              <span><b>7</b> chapter pages</span>
              <span><b>${totalLessons}</b> guided lessons</span>
              <span><b>6</b> executable notebooks</span>
            </div>
          </div>
          <div class="hero-workbench" aria-label="Animated course path">
            <div class="bench-head"><i></i><i></i><i></i><span>learning_path.trace</span></div>
            <div class="bench-flow">
              <div><b>raw text</b><small>meaning for humans</small></div>
              <span><i></i></span>
              <div><b>token IDs</b><small>addresses</small></div>
              <span><i></i></span>
              <div><b>embeddings</b><small>features</small></div>
              <span><i></i></span>
              <div><b>attention</b><small>context</small></div>
              <span><i></i></span>
              <div><b>GPT logits</b><small>predictions</small></div>
              <span><i></i></span>
              <div><b>loss</b><small>correction</small></div>
              <span><i></i></span>
              <div class="finish"><b>assistant</b><small>learned behavior</small></div>
            </div>
          </div>
        </div>
        <div class="shell hub-progress">${progressMarkup(false)}</div>
      </header>

      <main class="hub-main">
        <section class="shell">
          <div class="section-heading reveal">
            <span>The dependency path</span>
            <h2>Do not jump to the chatbot. <em>Build what it depends on.</em></h2>
            <p>Each page leaves behind an object the next chapter needs. Complete the checkpoint to record your progress locally.</p>
          </div>
          <div class="path-grid">${cards}</div>
        </section>

        <section class="shell study-method reveal">
          <div>
            <span class="eyebrow">How to study each page</span>
            <h2>Intuition first. Shapes second. Code third.</h2>
          </div>
          <ol>
            <li><b>Explore</b><span>Change the interactive model until the idea feels predictable.</span></li>
            <li><b>Track</b><span>Use the tensor passport to name the input, operation, and output.</span></li>
            <li><b>Replay</b><span>Run the concise notebook cell and inspect its checked-in output.</span></li>
            <li><b>Execute</b><span>Open the real notebook when you are ready to edit tensors yourself.</span></li>
          </ol>
        </section>
      </main>
      ${footerMarkup()}`;

    initReveal();
    updateGlobalProgress();
  }

  function hubIcon(type) {
    const icons = {
      lifecycle: "<span>pretrain</span><i></i><span>finetune</span><i></i><span>infer</span>",
      tokenizer: "<span>text</span><b>6109</b><b>3626</b><b>6100</b>",
      attention: "<i></i><i></i><i></i><b>Q · K · V</b>",
      transformer: "<span>LN</span><span>ATTN</span><span>+</span><span>FFN</span>",
      training: "<svg viewBox='0 0 150 60'><path d='M5 8 C35 12 30 42 59 32 S92 54 145 48'/></svg>",
      classifier: "<span>message</span><i></i><b>spam?</b>",
      instruction: "<span>instruction</span><i></i><b>response</b>"
    };
    return icons[type] || "";
  }

  function renderChapter(chapter) {
    const previous = course.chapters[chapter.id - 2];
    const next = course.chapters[chapter.id];
    const lessonNav = chapter.lessons
      .map(
        (lesson, index) => `
          <a href="#lesson-${index + 1}" data-lesson-link="${index}">
            <span>${lesson.number}</span>${escapeHtml(lesson.title)}
          </a>`
      )
      .join("");
    const lessons = chapter.lessons.map((lesson, index) => renderLesson(lesson, index, chapter)).join("");

    app.innerHTML = `
      ${topNav(chapter)}
      <div class="passport-dock" id="passportDock">
        <div class="shell">
          <span class="passport-name">Tensor passport</span>
          <div><small>input</small><b id="dockInput">Start the chapter lab</b></div>
          <i>→</i>
          <div><small>operation</small><b id="dockOperation">change a selection</b></div>
          <i>→</i>
          <div><small>output</small><b id="dockOutput">predict the shape</b></div>
        </div>
      </div>

      <header class="chapter-hero chapter-${chapter.id}">
        <div class="shell chapter-hero-grid">
          <div>
            <a class="back-course" href="../index.html">← Full course path</a>
            <div class="eyebrow">Chapter ${String(chapter.id).padStart(2, "0")} · ${chapter.lessons.length} guided lessons · ${chapter.duration}</div>
            <h1>${escapeHtml(chapter.title)}</h1>
            <p>${escapeHtml(chapter.promise)}</p>
            <div class="hero-buttons">
              <a class="primary-button" href="#chapter-lab">Open the intuition lab ↓</a>
              ${
                chapter.notebook
                  ? `<a class="plain-button" href="${chapter.notebook}">Open source notebook ↗</a>`
                  : `<a class="plain-button" href="../ch01/README.md">Open chapter notes ↗</a>`
              }
            </div>
          </div>
          <div class="chapter-brief">
            <span class="brief-label">By the end, you can</span>
            <ul>${chapter.outcomes.map((outcome) => `<li>${escapeHtml(outcome)}</li>`).join("")}</ul>
            <div class="prerequisites">
              <span>Before you start</span>
              <p>${chapter.prerequisites.map(escapeHtml).join(" · ")}</p>
            </div>
          </div>
        </div>
      </header>

      <div class="shell chapter-layout">
        <aside class="lesson-rail">
          <span class="rail-label">Lessons</span>
          ${lessonNav}
          <a class="checkpoint-link" href="#checkpoint"><span>✓</span>Checkpoint</a>
        </aside>

        <main class="chapter-content">
          <section class="chapter-lab reveal" id="chapter-lab">
            <div class="lab-heading">
              <span>Interactive intuition lab</span>
              <h2>${labTitle(chapter.lab)}</h2>
              <p>${labDescription(chapter.lab)}</p>
            </div>
            <div class="lab-frame">${renderLab(chapter.lab)}</div>
          </section>

          <div class="lesson-stack">${lessons}</div>

          <section class="checkpoint reveal" id="checkpoint">
            <div class="checkpoint-intro">
              <span>Chapter checkpoint</span>
              <h2>Can you predict the machine?</h2>
              <p>Answer all three questions correctly to mark chapter ${chapter.id} complete on this device.</p>
            </div>
            <div class="quiz-list">
              ${chapter.quiz.map((question, index) => renderQuizQuestion(question, index)).join("")}
            </div>
            <div class="quiz-result" id="quizResult">
              <span>0 / ${chapter.quiz.length}</span>
              <p>Choose one answer for each question.</p>
            </div>
          </section>

          <nav class="chapter-pager">
            ${
              previous
                ? `<a href="${previous.slug}.html"><small>Previous chapter</small><b>← ${escapeHtml(previous.shortTitle)}</b></a>`
                : `<a href="../index.html"><small>Course map</small><b>← All chapters</b></a>`
            }
            ${
              next
                ? `<a class="next" href="${next.slug}.html"><small>Next chapter</small><b>${escapeHtml(next.shortTitle)} →</b></a>`
                : `<a class="next" href="../index.html"><small>Course complete</small><b>Return to the map →</b></a>`
            }
          </nav>
        </main>
      </div>
      ${footerMarkup()}`;

    initReveal();
    initCodeCells();
    initLessonObserver(chapter);
    initQuiz(chapter);
    initLab(chapter.lab);
    updateGlobalProgress();
  }

  function labTitle(type) {
    return {
      lifecycle: "Move one model through its complete lifecycle",
      tokenizer: "Change how text becomes training tensors",
      attention: "Choose a query and watch attention move",
      transformer: "Send a tensor through one GPT block",
      training: "Control learning and decoding separately",
      classifier: "Turn language features into one decision",
      instruction: "Build the exact sequence used for instruction finetuning"
    }[type];
  }

  function labDescription(type) {
    return {
      lifecycle: "Select pretraining, finetuning, or inference. Notice what data enters, whether gradients exist, and what artifact leaves.",
      tokenizer: "Edit the sentence, compare tokenization strategies, and change the sliding-window context size.",
      attention: "Select the token asking the question, then toggle causal masking to see which relationships are legal.",
      transformer: "Select each sublayer and track what changes—and what deliberately stays the same.",
      training: "Move through epochs to see loss and sample quality, then adjust temperature and top-k without changing weights.",
      classifier: "Balance the dataset, choose trainable layers, and classify representative messages.",
      instruction: "Select a task, inspect prompt formatting, and reveal which padding targets contribute to loss."
    }[type];
  }

  function renderLesson(lesson, index, chapter) {
    const codeKey = `${chapter.id}-${index}`;
    if (lesson.code) codeBlocks.set(codeKey, lesson.code);
    return `
      <section class="lesson reveal" id="lesson-${index + 1}"
        data-input="${escapeHtml(lesson.passport.input)}"
        data-operation="${escapeHtml(lesson.passport.operation)}"
        data-output="${escapeHtml(lesson.passport.output)}">
        <div class="lesson-number"><span>${lesson.number}</span><i></i></div>
        <div class="lesson-main">
          <div class="lesson-heading">
            <span>Lesson ${index + 1} of ${chapter.lessons.length}</span>
            <h2>${escapeHtml(lesson.title)}</h2>
          </div>
          <div class="teacher-note">
            <b>Teacher’s picture</b>
            <p>${escapeHtml(lesson.intuition)}</p>
          </div>
          <div class="lesson-prose">
            ${lesson.body.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}
          </div>
          <div class="lesson-grid">
            <div class="key-points">
              <span>Keep these three facts</span>
              <ul>${lesson.keyPoints.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
            </div>
            ${passportCard(lesson.passport)}
          </div>
          ${
            lesson.code
              ? `
                <div class="code-replay" data-code="${codeKey}">
                  <div class="code-head">
                    <div><i></i><i></i><i></i><span>${escapeHtml(lesson.code.label)}</span></div>
                    <div><button type="button" data-copy-code="${codeKey}">copy</button><button class="run-code" type="button" data-run-code="${codeKey}">▶ replay cell</button></div>
                  </div>
                  <pre><code>${highlight(lesson.code.source)}</code></pre>
                  <div class="code-output" data-output-code="${codeKey}">
                    <span class="output-placeholder">Run the cell to reveal its checked-in notebook output.</span>
                  </div>
                </div>`
              : ""
          }
          <div class="predict-prompt">
            <b>Pause before moving on</b>
            <p>Say the passport aloud: <em>${escapeHtml(lesson.passport.input)}</em> becomes <em>${escapeHtml(lesson.passport.output)}</em> through <em>${escapeHtml(lesson.passport.operation)}</em>.</p>
          </div>
        </div>
      </section>`;
  }

  function passportCard(item) {
    return `
      <div class="passport-card">
        <span>Tensor passport</span>
        <div><small>input</small><b>${escapeHtml(item.input)}</b></div>
        <i>↓</i>
        <div><small>operation</small><b>${escapeHtml(item.operation)}</b></div>
        <i>↓</i>
        <div><small>output</small><b>${escapeHtml(item.output)}</b></div>
      </div>`;
  }

  function renderQuizQuestion(item, index) {
    return `
      <article class="quiz-question" data-question="${index}" data-answer="${item.answer}">
        <span>Question ${index + 1}</span>
        <h3>${escapeHtml(item.question)}</h3>
        <div>
          ${item.choices
            .map((choice, choiceIndex) => `<button type="button" data-choice="${choiceIndex}">${escapeHtml(choice)}</button>`)
            .join("")}
        </div>
        <p class="quiz-explanation">${escapeHtml(item.explanation)}</p>
      </article>`;
  }

  function highlight(source) {
    const pattern = new RegExp(
      [
        `("""[\\s\\S]*?"""|'''[\\s\\S]*?''')`,
        `("(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*')`,
        "(#[^\\n]*)",
        "\\b(def|class)(\\s+)([A-Za-z_]\\w*)",
        "\\b(import|from|as|for|in|if|else|elif|return|with|try|except|finally|raise|True|False|None)\\b",
        "\\b(print|len|range|sum|enumerate|zip|torch|tiktoken)\\b",
        "\\b(\\d+(?:\\.\\d+)?)\\b"
      ].join("|"),
      "gm"
    );
    let html = "";
    let last = 0;
    let match;
    while ((match = pattern.exec(source)) !== null) {
      html += escapeHtml(source.slice(last, match.index));
      if (match[1] || match[2]) {
        html += `<span class="tok-string">${escapeHtml(match[0])}</span>`;
      } else if (match[3]) {
        html += `<span class="tok-comment">${escapeHtml(match[0])}</span>`;
      } else if (match[4]) {
        html += `<span class="tok-keyword">${escapeHtml(match[4])}</span>${escapeHtml(match[5])}<span class="tok-function">${escapeHtml(match[6])}</span>`;
      } else if (match[7]) {
        html += `<span class="tok-keyword">${escapeHtml(match[0])}</span>`;
      } else if (match[8]) {
        html += `<span class="tok-builtin">${escapeHtml(match[0])}</span>`;
      } else {
        html += `<span class="tok-number">${escapeHtml(match[0])}</span>`;
      }
      last = match.index + match[0].length;
    }
    return html + escapeHtml(source.slice(last));
  }

  function initCodeCells() {
    document.querySelectorAll("[data-run-code]").forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.runCode;
        const item = codeBlocks.get(key);
        const output = document.querySelector(`[data-output-code="${key}"]`);
        if (!item || !output || button.classList.contains("running")) return;
        button.classList.add("running");
        button.textContent = "⟳ replaying";
        output.innerHTML = '<span class="running-line">executing notebook snapshot</span>';
        window.setTimeout(() => {
          output.innerHTML = "";
          item.output.forEach((line, index) => {
            window.setTimeout(() => {
              const row = document.createElement("div");
              row.className = "output-row";
              row.textContent = line;
              output.appendChild(row);
              requestAnimationFrame(() => row.classList.add("in"));
              if (index === item.output.length - 1) {
                button.classList.remove("running");
                button.textContent = "✓ replay complete";
                window.setTimeout(() => {
                  button.textContent = "▶ replay again";
                }, 1200);
              }
            }, index * 95);
          });
        }, 520);
      });
    });

    document.querySelectorAll("[data-copy-code]").forEach((button) => {
      button.addEventListener("click", () => {
        const item = codeBlocks.get(button.dataset.copyCode);
        if (item) copyText(item.source, button);
      });
    });
  }

  function copyText(text, button) {
    const original = button.textContent;
    const done = () => {
      button.textContent = "copied!";
      window.setTimeout(() => {
        button.textContent = original;
      }, 1100);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    done();
  }

  function initLessonObserver(chapter) {
    const lessons = Array.from(document.querySelectorAll(".lesson"));
    const links = Array.from(document.querySelectorAll("[data-lesson-link]"));
    const dockInput = document.getElementById("dockInput");
    const dockOperation = document.getElementById("dockOperation");
    const dockOutput = document.getElementById("dockOutput");

    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = lessons.indexOf(entry.target);
          links.forEach((link, linkIndex) => link.classList.toggle("on", linkIndex === index));
          dockInput.textContent = entry.target.dataset.input;
          dockOperation.textContent = entry.target.dataset.operation;
          dockOutput.textContent = entry.target.dataset.output;
        });
      },
      { rootMargin: "-24% 0px -63% 0px" }
    );
    lessons.forEach((lesson) => observer.observe(lesson));
  }

  function initQuiz(chapter) {
    const questions = Array.from(document.querySelectorAll(".quiz-question"));
    const result = document.getElementById("quizResult");
    const correct = new Set();

    questions.forEach((question, questionIndex) => {
      const answer = Number(question.dataset.answer);
      question.querySelectorAll("[data-choice]").forEach((button) => {
        button.addEventListener("click", () => {
          question.querySelectorAll("[data-choice]").forEach((choice) => {
            choice.classList.remove("correct", "wrong");
          });
          const chosen = Number(button.dataset.choice);
          if (chosen === answer) {
            button.classList.add("correct");
            correct.add(questionIndex);
            question.classList.add("answered");
          } else {
            button.classList.add("wrong");
            question.querySelector(`[data-choice="${answer}"]`).classList.add("correct");
            correct.delete(questionIndex);
            question.classList.add("answered");
          }

          result.querySelector("span").textContent = `${correct.size} / ${questions.length}`;
          if (correct.size === questions.length) {
            result.classList.add("complete");
            result.querySelector("p").textContent = `Chapter ${chapter.id} complete. Your progress has been saved on this device.`;
            markComplete(chapter.id);
          } else {
            result.classList.remove("complete");
            result.querySelector("p").textContent = "Review the explanation and correct any missed answer.";
          }
        });
      });
    });
  }

  function renderLab(type) {
    if (type === "lifecycle") {
      return `
        <div class="lifecycle-lab">
          <div class="lab-tabs">
            <button class="on" data-life="pretrain">Pretraining</button>
            <button data-life="finetune">Finetuning</button>
            <button data-life="inference">Inference</button>
          </div>
          <div class="life-stage">
            <div class="life-card"><small>data in</small><b id="lifeInput"></b><p id="lifeInputNote"></p></div>
            <i><span></span></i>
            <div class="life-model"><span>GPT weights</span><b id="lifeWeights"></b><div class="weight-grid">${"<i></i>".repeat(30)}</div></div>
            <i><span></span></i>
            <div class="life-card"><small>artifact out</small><b id="lifeOutput"></b><p id="lifeOutputNote"></p></div>
          </div>
          <div class="lab-readout"><span id="lifeGradient"></span><p id="lifeTeacher"></p></div>
        </div>`;
    }
    if (type === "tokenizer") {
      return `
        <div class="tokenizer-lab">
          <label class="text-control"><span>Edit the sentence</span><input id="tokenText" value="Every effort moves you forward"></label>
          <div class="lab-tabs">
            <button class="on" data-token-mode="word">Word pieces</button>
            <button data-token-mode="character">Characters</button>
            <button data-token-mode="bpe">GPT-2-style BPE</button>
          </div>
          <div class="token-output" id="tokenOutput"></div>
          <div class="window-control">
            <label for="windowSize">Context window <output id="windowValue">4 tokens</output></label>
            <input type="range" id="windowSize" min="2" max="8" value="4">
          </div>
          <div class="window-pairs"><div><small>input x</small><p id="windowInput"></p></div><i>shift by one →</i><div><small>target y</small><p id="windowTarget"></p></div></div>
        </div>`;
    }
    if (type === "attention") {
      return `
        <div class="attention-lab">
          <div class="attention-controls">
            <div><span>Select the query token</span><div id="attentionTokens"></div></div>
            <label class="switch"><input type="checkbox" id="causalToggle" checked><i></i><span>Causal mask on</span></label>
          </div>
          <div class="attention-map" id="attentionMap"></div>
          <div class="attention-bars" id="attentionBars"></div>
          <div class="lab-readout"><span id="attentionRule"></span><p>Read each bar as “how much information the selected query borrows from this token.”</p></div>
        </div>`;
    }
    if (type === "transformer") {
      return `
        <div class="transformer-lab">
          <div class="block-stack" id="blockStack">
            <button data-block-stage="embedding">token + position embeddings</button>
            <button data-block-stage="norm1">layer normalization</button>
            <button data-block-stage="attention">masked multi-head attention</button>
            <button data-block-stage="residual1">first residual addition</button>
            <button data-block-stage="norm2">layer normalization</button>
            <button data-block-stage="ffn">feed-forward + GELU</button>
            <button data-block-stage="residual2">second residual addition</button>
            <button data-block-stage="logits">vocabulary output head</button>
          </div>
          <div class="block-explainer">
            <span id="blockCounter"></span>
            <h3 id="blockTitle"></h3>
            <p id="blockText"></p>
            <div class="shape-transform"><b id="blockInput"></b><i>→</i><strong id="blockOutput"></strong></div>
            <div class="preserve-note" id="blockPreserve"></div>
          </div>
        </div>`;
    }
    if (type === "training") {
      return `
        <div class="training-lab">
          <div class="training-panel">
            <div class="window-control">
              <label for="epochRange">Training epoch <output id="epochValue">1</output></label>
              <input type="range" id="epochRange" min="1" max="10" value="1">
            </div>
            <div class="loss-display">
              <div><small>train loss</small><b id="trainLoss"></b><i><span id="trainLossBar"></span></i></div>
              <div><small>validation loss</small><b id="valLoss"></b><i><span id="valLossBar"></span></i></div>
            </div>
            <div class="sample-display"><small>sample after this epoch</small><p id="epochSample"></p></div>
          </div>
          <div class="decode-panel">
            <div class="window-control">
              <label for="temperatureRange">Temperature <output id="temperatureValue">1.0</output></label>
              <input type="range" id="temperatureRange" min="5" max="20" value="10">
            </div>
            <div class="window-control">
              <label for="topKRange">Top-k <output id="topKValue">3</output></label>
              <input type="range" id="topKRange" min="1" max="6" value="3">
            </div>
            <div class="decode-bars" id="decodeBars"></div>
            <div class="lab-readout"><span>Weights unchanged</span><p id="decodeNote"></p></div>
          </div>
        </div>`;
    }
    if (type === "classifier") {
      return `
        <div class="classifier-lab">
          <div class="balance-panel">
            <div class="lab-tabs"><button class="on" data-balance="original">Original data</button><button data-balance="balanced">Balanced data</button></div>
            <div class="class-counts"><div><span>ham</span><i><b id="hamBar"></b></i><strong id="hamCount"></strong></div><div><span>spam</span><i><b id="spamBar"></b></i><strong id="spamCount"></strong></div></div>
            <p id="balanceNote"></p>
          </div>
          <div class="scope-panel">
            <span>Choose trainable scope</span>
            <div class="scope-model" id="scopeModel">
              <button data-scope="embeddings">embeddings</button>
              <button data-scope="blocks">blocks 1–11</button>
              <button data-scope="last">block 12</button>
              <button data-scope="norm">final norm</button>
              <button data-scope="head">2-class head</button>
            </div>
            <div class="lab-tabs"><button data-scope-mode="head">Head only</button><button class="on" data-scope-mode="last">Last block + head</button><button data-scope-mode="all">All layers</button></div>
          </div>
          <div class="message-panel">
            <span>Classify a representative message</span>
            <div class="message-presets"><button class="on" data-message="winner">Prize message</button><button data-message="dinner">Dinner message</button><button data-message="delivery">Delivery message</button></div>
            <p id="messageText"></p>
            <div class="class-result"><span>not spam <b id="hamProbability"></b></span><i><b id="classProbability"></b></i><strong>spam <b id="spamProbability"></b></strong></div>
          </div>
        </div>`;
    }
    return `
      <div class="instruction-lab">
        <div class="instruction-controls">
          <span>Select a dataset example</span>
          <div class="lab-tabs"><button class="on" data-instruction="spelling">Spelling</button><button data-instruction="antonym">Antonym</button><button data-instruction="passive">Passive voice</button></div>
        </div>
        <div class="instruction-grid">
          <div class="prompt-builder" id="promptBuilder"></div>
          <div class="response-compare">
            <div class="lab-tabs"><button class="on" data-response-mode="before">Before finetuning</button><button data-response-mode="after">After finetuning</button></div>
            <div id="responseText"></div>
          </div>
        </div>
        <div class="mask-panel">
          <div><span>Batch targets</span><label class="switch"><input type="checkbox" id="maskToggle" checked><i></i><span>Ignore repeated padding</span></label></div>
          <div class="mask-tokens" id="maskTokens"></div>
          <p id="maskNote"></p>
        </div>
      </div>`;
  }

  function initLab(type) {
    if (type === "lifecycle") initLifecycleLab();
    else if (type === "tokenizer") initTokenizerLab();
    else if (type === "attention") initAttentionLab();
    else if (type === "transformer") initTransformerLab();
    else if (type === "training") initTrainingLab();
    else if (type === "classifier") initClassifierLab();
    else initInstructionLab();
  }

  function initLifecycleLab() {
    const phases = {
      pretrain: {
        input: "billions of ordinary text tokens",
        inputNote: "Targets are created by shifting each sequence one token.",
        weights: "gradients on · all weights learn",
        output: "a base language model",
        outputNote: "General next-token capability, not yet a helpful assistant.",
        gradient: "loss → backward → optimizer step",
        teacher: "The text labels itself: every next token is a supervised target."
      },
      finetune: {
        input: "smaller curated task examples",
        inputNote: "Classification labels or instruction-response pairs.",
        weights: "gradients on · selected or all weights adapt",
        output: "a specialized model",
        outputNote: "The base capability is redirected toward one behavior.",
        gradient: "task loss → backward → optimizer step",
        teacher: "Finetuning does not rebuild language from zero; it steers representations learned during pretraining."
      },
      inference: {
        input: "a user prompt",
        inputNote: "Tokenized and cropped to the supported context length.",
        weights: "gradients off · weights frozen",
        output: "generated next tokens",
        outputNote: "One token is selected, appended, and fed back in.",
        gradient: "torch.no_grad() · model.eval()",
        teacher: "Inference spends learned capability but does not change it."
      }
    };
    const buttons = document.querySelectorAll("[data-life]");
    function show(name) {
      const item = phases[name];
      buttons.forEach((button) => button.classList.toggle("on", button.dataset.life === name));
      document.getElementById("lifeInput").textContent = item.input;
      document.getElementById("lifeInputNote").textContent = item.inputNote;
      document.getElementById("lifeWeights").textContent = item.weights;
      document.getElementById("lifeOutput").textContent = item.output;
      document.getElementById("lifeOutputNote").textContent = item.outputNote;
      document.getElementById("lifeGradient").textContent = item.gradient;
      document.getElementById("lifeTeacher").textContent = item.teacher;
    }
    buttons.forEach((button) => button.addEventListener("click", () => show(button.dataset.life)));
    show("pretrain");
  }

  function initTokenizerLab() {
    const input = document.getElementById("tokenText");
    const output = document.getElementById("tokenOutput");
    const range = document.getElementById("windowSize");
    let mode = "word";

    const ids = {
      every: 6109,
      effort: 3626,
      moves: 6100,
      you: 345,
      forward: 2651,
      hello: 15496,
      world: 995
    };

    function tokenize(text) {
      if (mode === "character") return Array.from(text);
      if (mode === "bpe") {
        return text
          .trim()
          .split(/\s+/)
          .flatMap((word, index) => {
            const prefix = index === 0 ? "" : " ";
            if (word.length > 7) return [`${prefix}${word.slice(0, 4)}`, word.slice(4)];
            return [`${prefix}${word}`];
          });
      }
      return text.match(/[A-Za-z]+|[^\sA-Za-z]/g) || [];
    }

    function tokenId(token, index) {
      const key = token.trim().toLowerCase();
      if (ids[key]) return ids[key];
      return 1000 + ((Array.from(token).reduce((sum, char) => sum + char.charCodeAt(0), 0) * 37 + index * 97) % 48000);
    }

    function render() {
      const tokens = tokenize(input.value || " ");
      output.innerHTML = tokens
        .map((token, index) => `<span style="--i:${index}"><b>${escapeHtml(token === " " ? "␠" : token)}</b><small>${tokenId(token, index)}</small></span>`)
        .join("");
      const size = Math.min(Number(range.value), Math.max(1, tokens.length - 1));
      range.max = String(Math.max(2, Math.min(8, tokens.length - 1)));
      range.value = String(Math.min(Number(range.value), Number(range.max)));
      document.getElementById("windowValue").textContent = `${size} tokens`;
      document.getElementById("windowInput").innerHTML = tokens.slice(0, size).map((token) => `<span>${escapeHtml(token)}</span>`).join("");
      document.getElementById("windowTarget").innerHTML = tokens.slice(1, size + 1).map((token) => `<span>${escapeHtml(token)}</span>`).join("");
    }

    document.querySelectorAll("[data-token-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        mode = button.dataset.tokenMode;
        document.querySelectorAll("[data-token-mode]").forEach((item) => item.classList.toggle("on", item === button));
        render();
      });
    });
    input.addEventListener("input", render);
    range.addEventListener("input", render);
    render();
  }

  function initAttentionLab() {
    const tokens = ["Your", "journey", "starts", "with", "one", "step"];
    const weights = [
      [1, 0, 0, 0, 0, 0],
      [0.55, 0.45, 0, 0, 0, 0],
      [0.28, 0.22, 0.5, 0, 0, 0],
      [0.19, 0.16, 0.22, 0.43, 0, 0],
      [0.12, 0.18, 0.17, 0.2, 0.33, 0],
      [0.11, 0.23, 0.17, 0.14, 0.13, 0.22]
    ];
    let query = 5;
    const tokenRoot = document.getElementById("attentionTokens");
    const toggle = document.getElementById("causalToggle");
    tokenRoot.innerHTML = tokens.map((token, index) => `<button data-query="${index}">${token}</button>`).join("");

    function distribution() {
      const causal = toggle.checked;
      let row;
      if (causal) row = weights[query].slice();
      else {
        row = tokens.map((_, index) => 0.08 + ((query * 3 + index * 5) % 7) / 20);
        const sum = row.reduce((a, b) => a + b, 0);
        row = row.map((value) => value / sum);
      }
      return row;
    }

    function render() {
      const causal = toggle.checked;
      document.querySelectorAll("[data-query]").forEach((button) => button.classList.toggle("on", Number(button.dataset.query) === query));
      const row = distribution();
      const map = document.getElementById("attentionMap");
      map.innerHTML = tokens
        .map(
          (token, index) => `
            <div class="${index === query ? "query" : ""} ${causal && index > query ? "masked" : ""}">
              <span>${token}</span><i style="--strength:${row[index]}"></i>
            </div>`
        )
        .join("");
      document.getElementById("attentionBars").innerHTML = tokens
        .map(
          (token, index) => `
            <div class="${causal && index > query ? "masked" : ""}">
              <span>${token}</span><i><b style="width:${row[index] * 100}%"></b></i><strong>${causal && index > query ? "masked" : row[index].toFixed(2)}</strong>
            </div>`
        )
        .join("");
      document.getElementById("attentionRule").textContent = causal
        ? `"${tokens[query]}" may read positions 0 through ${query}`
        : `"${tokens[query]}" may read the complete sequence`;
    }

    tokenRoot.addEventListener("click", (event) => {
      const button = event.target.closest("[data-query]");
      if (!button) return;
      query = Number(button.dataset.query);
      render();
    });
    toggle.addEventListener("change", render);
    render();
  }

  function initTransformerLab() {
    const stages = [
      ["Token + position embeddings", "Look up a 768-value token vector and add a 768-value position vector.", "[2, 4] IDs", "[2, 4, 768]", "The sequence has entered the residual stream."],
      ["Layer normalization", "Normalize each token's feature values before attention.", "[2, 4, 768]", "[2, 4, 768]", "Meaning changes; shape does not."],
      ["Masked multi-head attention", "Twelve heads gather different mixtures from visible token positions.", "[2, 4, 768]", "[2, 4, 768]", "Communication across tokens."],
      ["First residual addition", "Add the attention correction back to the block input.", "shortcut + attention", "[2, 4, 768]", "The original signal keeps a direct path."],
      ["Layer normalization", "Prepare the updated residual stream for token-wise computation.", "[2, 4, 768]", "[2, 4, 768]", "Again: stable values, preserved shape."],
      ["Feed-forward + GELU", "Expand 768 → 3072, transform nonlinearly, then project 3072 → 768.", "[2, 4, 768]", "[2, 4, 768]", "Private computation at every token."],
      ["Second residual addition", "Add the feed-forward correction to the residual stream.", "shortcut + FFN", "[2, 4, 768]", "One complete transformer block."],
      ["Vocabulary output head", "After all 12 blocks, project each token vector to every vocabulary score.", "[2, 4, 768]", "[2, 4, 50,257]", "Only here does the feature dimension change."]
    ];
    const buttons = Array.from(document.querySelectorAll("[data-block-stage]"));

    function show(index) {
      const item = stages[index];
      buttons.forEach((button, buttonIndex) => button.classList.toggle("on", buttonIndex === index));
      document.getElementById("blockCounter").textContent = `stage ${index + 1} / ${stages.length}`;
      document.getElementById("blockTitle").textContent = item[0];
      document.getElementById("blockText").textContent = item[1];
      document.getElementById("blockInput").textContent = item[2];
      document.getElementById("blockOutput").textContent = item[3];
      document.getElementById("blockPreserve").textContent = item[4];
    }
    buttons.forEach((button, index) => button.addEventListener("click", () => show(index)));
    show(0);
  }

  function initTrainingLab() {
    const epochs = [
      [9.817, 9.924, "Every effort moves you,,,,,,,,,,,,."],
      [6.619, 7.042, "Every effort moves you, and, and, the, and…"],
      [5.524, 6.508, "Every effort moves you, and to the of the picture."],
      [4.83, 6.263, "Every effort moves you of the picture. \"I…\""],
      [3.879, 6.13, "Every effort moves you know he had been his pictures…"],
      [3.53, 6.183, "Every effort moves you know it was his pictures—"],
      [2.104, 6.133, "Every effort moves you know the picture to me—"],
      [1.391, 6.23, "Every effort moves you? \"Yes—quite insensible…\""],
      [0.8, 6.278, "Every effort moves you? \"Yes—quite insensible to the fact…\""],
      [0.569, 6.373, "Every effort moves you? \"Yes—quite insensible to the irony.\""]
    ];
    const epochRange = document.getElementById("epochRange");
    const temperature = document.getElementById("temperatureRange");
    const topK = document.getElementById("topKRange");
    const candidates = [
      ["forward", 6.75],
      ["toward", 6.28],
      ["closer", 4.51],
      ["every", 3.4],
      ["pizza", 2.2],
      ["inches", 1.7]
    ];

    function renderEpoch() {
      const index = Number(epochRange.value) - 1;
      const item = epochs[index];
      document.getElementById("epochValue").textContent = String(index + 1);
      document.getElementById("trainLoss").textContent = item[0].toFixed(3);
      document.getElementById("valLoss").textContent = item[1].toFixed(3);
      document.getElementById("trainLossBar").style.width = `${Math.max(5, (item[0] / 10) * 100)}%`;
      document.getElementById("valLossBar").style.width = `${Math.max(5, (item[1] / 10) * 100)}%`;
      document.getElementById("epochSample").textContent = item[2];
    }

    function renderDecode() {
      const temp = Number(temperature.value) / 10;
      const k = Number(topK.value);
      document.getElementById("temperatureValue").textContent = temp.toFixed(1);
      document.getElementById("topKValue").textContent = String(k);
      const active = candidates.slice(0, k);
      const scaled = active.map((item) => Math.exp(item[1] / temp));
      const total = scaled.reduce((a, b) => a + b, 0);
      document.getElementById("decodeBars").innerHTML = candidates
        .map((item, index) => {
          const probability = index < k ? scaled[index] / total : 0;
          return `<div class="${index >= k ? "masked" : ""}"><span>${item[0]}</span><i><b style="width:${probability * 100}%"></b></i><strong>${index >= k ? "masked" : probability.toFixed(2)}</strong></div>`;
        })
        .join("");
      document.getElementById("decodeNote").textContent =
        temp < 0.8
          ? "Low temperature sharpens the leading token. Output becomes predictable."
          : temp > 1.3
            ? "High temperature flattens the candidates. Output becomes more diverse and risky."
            : "Moderate temperature preserves preference while allowing alternatives.";
    }

    epochRange.addEventListener("input", renderEpoch);
    temperature.addEventListener("input", renderDecode);
    topK.addEventListener("input", renderDecode);
    renderEpoch();
    renderDecode();
  }

  function initClassifierLab() {
    const balanceData = {
      original: [4825, 747, "A model can reach 86.6% accuracy by predicting ham every time. That accuracy would be misleading."],
      balanced: [747, 747, "Now class frequency cannot solve the task. The model must learn message patterns."]
    };
    const messages = {
      winner: ["You are a winner selected to receive $1000 cash. Call now!", 0.03, 0.97],
      dinner: ["Hey, are we still on for dinner tonight? Let me know.", 0.98, 0.02],
      delivery: ["Your parcel is waiting. Confirm delivery details at this link.", 0.28, 0.72]
    };

    function showBalance(name) {
      const item = balanceData[name];
      document.querySelectorAll("[data-balance]").forEach((button) => button.classList.toggle("on", button.dataset.balance === name));
      document.getElementById("hamCount").textContent = item[0].toLocaleString();
      document.getElementById("spamCount").textContent = item[1].toLocaleString();
      document.getElementById("hamBar").style.width = `${(item[0] / 4825) * 100}%`;
      document.getElementById("spamBar").style.width = `${(item[1] / 4825) * 100}%`;
      document.getElementById("balanceNote").textContent = item[2];
    }

    function showScope(name) {
      const trainable = {
        head: ["head"],
        last: ["last", "norm", "head"],
        all: ["embeddings", "blocks", "last", "norm", "head"]
      }[name];
      document.querySelectorAll("[data-scope-mode]").forEach((button) => button.classList.toggle("on", button.dataset.scopeMode === name));
      document.querySelectorAll("[data-scope]").forEach((button) => button.classList.toggle("trainable", trainable.includes(button.dataset.scope)));
    }

    function showMessage(name) {
      const item = messages[name];
      document.querySelectorAll("[data-message]").forEach((button) => button.classList.toggle("on", button.dataset.message === name));
      document.getElementById("messageText").textContent = item[0];
      document.getElementById("hamProbability").textContent = item[1].toFixed(2);
      document.getElementById("spamProbability").textContent = item[2].toFixed(2);
      document.getElementById("classProbability").style.width = `${item[2] * 100}%`;
    }

    document.querySelectorAll("[data-balance]").forEach((button) => button.addEventListener("click", () => showBalance(button.dataset.balance)));
    document.querySelectorAll("[data-scope-mode]").forEach((button) => button.addEventListener("click", () => showScope(button.dataset.scopeMode)));
    document.querySelectorAll("[data-message]").forEach((button) => button.addEventListener("click", () => showMessage(button.dataset.message)));
    showBalance("original");
    showScope("last");
    showMessage("winner");
  }

  function initInstructionLab() {
    const examples = {
      spelling: {
        instruction: "Identify the correct spelling of the following word.",
        input: "Ocassion",
        desired: "The correct spelling is 'Occasion.'",
        before: "Ocassion is a word that is used to describe…",
        after: "The correct spelling is 'Occasion.'"
      },
      antonym: {
        instruction: "What is an antonym of 'complicated'?",
        input: "",
        desired: "An antonym of 'complicated' is 'simple'.",
        before: "What is an antonym of complicated? The following…",
        after: "An antonym of 'complicated' is 'simple'."
      },
      passive: {
        instruction: "Convert the active sentence to passive.",
        input: "The chef cooks the meal every day.",
        desired: "The meal is cooked every day by the chef.",
        before: "The chef cooks the meal every day. ### Instruction:",
        after: "The meal is cooked every day by the chef."
      }
    };
    let active = "spelling";
    let responseMode = "before";
    const toggle = document.getElementById("maskToggle");

    function renderExample() {
      const item = examples[active];
      document.querySelectorAll("[data-instruction]").forEach((button) => button.classList.toggle("on", button.dataset.instruction === active));
      document.getElementById("promptBuilder").innerHTML = `
        <span>formatted training sequence</span>
        <div><b>### Instruction:</b><p>${escapeHtml(item.instruction)}</p></div>
        ${item.input ? `<div><b>### Input:</b><p>${escapeHtml(item.input)}</p></div>` : ""}
        <div class="desired"><b>### Response:</b><p>${escapeHtml(item.desired)}</p></div>`;
      renderResponse();
    }

    function renderResponse() {
      const item = examples[active];
      document.querySelectorAll("[data-response-mode]").forEach((button) => button.classList.toggle("on", button.dataset.responseMode === responseMode));
      document.getElementById("responseText").innerHTML = `
        <span>${responseMode === "before" ? "base-model continuation" : "finetuned response"}</span>
        <p>${escapeHtml(item[responseMode])}</p>
        <b>${responseMode === "before" ? "fluent, but not reliably following the task" : "matches the requested response pattern"}</b>`;
    }

    function renderMask() {
      const masked = toggle.checked;
      const values = [1, 2, 3, 4, 50256, masked ? -100 : 50256, masked ? -100 : 50256];
      document.getElementById("maskTokens").innerHTML = values
        .map((value, index) => `<span class="${value === -100 ? "ignored" : ""}"><small>t${index}</small><b>${value}</b></span>`)
        .join("");
      document.getElementById("maskNote").textContent = masked
        ? "Targets -100 are ignored by cross-entropy. The first end-of-text token still teaches the model where the response ends."
        : "Repeated padding tokens now contribute loss, encouraging the model to spend probability on meaningless padding.";
    }

    document.querySelectorAll("[data-instruction]").forEach((button) =>
      button.addEventListener("click", () => {
        active = button.dataset.instruction;
        renderExample();
      })
    );
    document.querySelectorAll("[data-response-mode]").forEach((button) =>
      button.addEventListener("click", () => {
        responseMode = button.dataset.responseMode;
        renderResponse();
      })
    );
    toggle.addEventListener("change", renderMask);
    renderExample();
    renderMask();
  }

  function initReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((item) => item.classList.add("in"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    items.forEach((item) => observer.observe(item));
  }

  function footerMarkup() {
    return `
      <footer class="course-footer">
        <div class="shell">
          <div><a class="course-brand" href="${page === "hub" ? "#top" : "../index.html"}">LLMs<em>·</em>from Scratch <small>course</small></a><p>Interactive teaching pages derived from the repository's main notebook path.</p></div>
          <div><a href="${repositoryHref("README.md")}">Repository README</a><a href="${repositoryHref("setup/README.md")}">Setup</a><a href="${repositoryHref("troubleshooting.md")}">Troubleshooting</a></div>
        </div>
      </footer>`;
  }

  if (page === "hub") {
    renderHub();
  } else {
    const chapterId = Number(document.body.dataset.chapter);
    const chapter = course.chapters.find((item) => item.id === chapterId);
    if (chapter) renderChapter(chapter);
  }
})();
