(function () {
  "use strict";

  // ---------- State ----------
  let bank = [];          // full question bank (loaded from questions.json)
  let test = [];          // questions for the current test (with shuffled options)
  let index = 0;          // current question index
  let score = 0;          // number correct
  let selected = null;    // index of the currently selected option
  let answered = false;   // has the current question been submitted?
  let missed = [];        // { question, yourAnswer, correctAnswer }

  // ---------- Elements ----------
  const $ = (id) => document.getElementById(id);
  const screens = { start: $("screen-start"), quiz: $("screen-quiz"), results: $("screen-results") };
  const btnStart = $("btn-start");
  const btnSubmit = $("btn-submit");
  const btnNext = $("btn-next");
  const btnExit = $("btn-exit");
  const btnAgain = $("btn-again");
  const btnReview = $("btn-review");
  const optionsEl = $("options");
  const feedbackEl = $("feedback");
  const LETTERS = ["A", "B", "C"];

  // ---------- Helpers ----------
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function show(name) {
    Object.entries(screens).forEach(([key, el]) => { el.hidden = key !== name; });
    window.scrollTo(0, 0);
  }

  function selectedLength() {
    const checked = document.querySelector('input[name="length"]:checked');
    return checked ? parseInt(checked.value, 10) : 20;
  }

  // ---------- Load question bank ----------
  fetch("questions.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then((data) => {
      bank = data;
      $("bank-count").textContent = String(bank.length);
      btnStart.disabled = false;
      btnStart.textContent = "Start practice test";
    })
    .catch(() => {
      btnStart.textContent = "Unavailable";
      $("load-error").hidden = false;
    });

  // ---------- Test flow ----------
  function startTest() {
    const n = Math.min(selectedLength(), bank.length);
    test = shuffle(bank).slice(0, n).map((q) => {
      const opts = shuffle([
        { text: q.correct, isCorrect: true },
        { text: q.incorrect[0], isCorrect: false },
        { text: q.incorrect[1], isCorrect: false },
      ]);
      return { ...q, options: opts };
    });
    index = 0;
    score = 0;
    missed = [];
    $("running-score").textContent = "0";
    show("quiz");
    renderQuestion();
  }

  function renderQuestion() {
    const q = test[index];
    selected = null;
    answered = false;

    $("progress-text").textContent = `Question ${index + 1} of ${test.length}`;
    const pct = Math.round((index / test.length) * 100);
    $("progress-bar").style.width = pct + "%";
    document.querySelector(".progress").setAttribute("aria-valuenow", String(pct));

    $("q-section").textContent = q.section || "";
    $("q-text").textContent = q.question;

    optionsEl.innerHTML = "";
    q.options.forEach((opt, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "option";
      b.setAttribute("aria-pressed", "false");
      b.dataset.index = String(i);
      b.innerHTML = `<span class="letter">${LETTERS[i]}</span><span class="opt-text"></span><span class="mark" aria-hidden="true"></span>`;
      b.querySelector(".opt-text").textContent = opt.text;
      b.addEventListener("click", () => selectOption(i));
      optionsEl.appendChild(b);
    });

    feedbackEl.hidden = true;
    feedbackEl.className = "feedback";
    feedbackEl.innerHTML = "";

    btnSubmit.hidden = false;
    btnSubmit.disabled = true;
    btnNext.hidden = true;
  }

  function selectOption(i) {
    if (answered) return;
    selected = i;
    optionsEl.querySelectorAll(".option").forEach((el, k) => {
      const on = k === i;
      el.classList.toggle("selected", on);
      el.setAttribute("aria-pressed", on ? "true" : "false");
    });
    btnSubmit.disabled = false;
  }

  function submitAnswer() {
    if (answered || selected === null) return;
    answered = true;

    const q = test[index];
    const correctIdx = q.options.findIndex((o) => o.isCorrect);
    const isCorrect = selected === correctIdx;
    if (isCorrect) score++;
    else missed.push({ question: q.question, yourAnswer: q.options[selected].text, correctAnswer: q.options[correctIdx].text });
    $("running-score").textContent = String(score);

    optionsEl.querySelectorAll(".option").forEach((el, k) => {
      el.disabled = true;
      el.classList.remove("selected");
      const mark = el.querySelector(".mark");
      if (k === correctIdx) {
        el.classList.add("correct");
        mark.textContent = "✓";
      } else if (k === selected) {
        el.classList.add("wrong");
        mark.textContent = "✗";
      } else {
        el.classList.add("dim");
      }
    });

    feedbackEl.hidden = false;
    if (isCorrect) {
      feedbackEl.classList.add("is-correct");
      feedbackEl.innerHTML = '<span class="fb-title">Correct!</span><span class="fb-detail">Nice work.</span>';
    } else {
      feedbackEl.classList.add("is-wrong");
      feedbackEl.innerHTML = '<span class="fb-title">Incorrect</span><span class="fb-detail"></span>';
      feedbackEl.querySelector(".fb-detail").textContent =
        `The correct answer is ${LETTERS[correctIdx]}: ${q.options[correctIdx].text}`;
    }

    btnSubmit.hidden = true;
    btnNext.hidden = false;
    btnNext.textContent = index === test.length - 1 ? "See my results" : "Next question";
    btnNext.focus({ preventScroll: true });
    feedbackEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function nextQuestion() {
    if (!answered) return;
    if (index < test.length - 1) {
      index++;
      renderQuestion();
      window.scrollTo(0, 0);
    } else {
      showResults();
    }
  }

  function showResults() {
    const total = test.length;
    const pct = Math.round((score / total) * 100);
    $("progress-bar").style.width = "100%";
    $("score-fraction").textContent = `${score}/${total}`;
    $("score-percent").textContent = `${pct}% correct`;

    const ring = $("score-ring");
    ring.style.setProperty("--pct", String(pct));
    ring.style.setProperty("--ring", pct >= 80 ? "var(--correct)" : pct >= 60 ? "var(--gold)" : "var(--wrong)");

    let msg;
    if (pct === 100) msg = "Perfect score! You really know your stuff.";
    else if (pct >= 85) msg = "Great job! You're well prepared.";
    else if (pct >= 70) msg = "Good effort. Review the questions you missed and try again.";
    else msg = "Keep studying. Review the handbook and the questions you missed, then try again.";
    $("score-message").textContent = msg;

    // Review list
    const list = $("review-list");
    list.innerHTML = "";
    missed.forEach((m, i) => {
      const li = document.createElement("li");
      li.className = "review-item";
      li.innerHTML = '<p class="rq"></p><p class="ra your"></p><p class="ra right"></p>';
      li.querySelector(".rq").textContent = `${i + 1}. ${m.question}`;
      li.querySelector(".your").textContent = `Your answer: ${m.yourAnswer}`;
      li.querySelector(".right").textContent = `Correct answer: ${m.correctAnswer}`;
      list.appendChild(li);
    });
    $("review").hidden = true;
    btnReview.hidden = missed.length === 0;
    btnReview.textContent = "Review missed questions";

    show("results");
  }

  // ---------- Events ----------
  btnStart.addEventListener("click", startTest);
  btnSubmit.addEventListener("click", submitAnswer);
  btnNext.addEventListener("click", nextQuestion);
  btnAgain.addEventListener("click", () => show("start"));
  btnExit.addEventListener("click", () => {
    if (window.confirm("Exit this test? Your progress will be lost.")) show("start");
  });
  btnReview.addEventListener("click", () => {
    const review = $("review");
    review.hidden = !review.hidden;
    btnReview.textContent = review.hidden ? "Review missed questions" : "Hide missed questions";
    if (!review.hidden) review.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Keyboard shortcuts (desktop): 1/2/3 or A/B/C to select, Enter to submit / continue
  document.addEventListener("keydown", (e) => {
    if (screens.quiz.hidden) return;
    const key = e.key.toLowerCase();
    const map = { "1": 0, "2": 1, "3": 2, a: 0, b: 1, c: 2 };
    if (key in map && !answered) {
      selectOption(map[key]);
    } else if (key === "enter") {
      if (document.activeElement && document.activeElement.classList.contains("option")) e.preventDefault();
      if (!answered && selected !== null) submitAnswer();
      else if (answered && document.activeElement !== btnNext) nextQuestion();
    }
  });
})();
