const STORAGE_KEY = "mfdoom-quiz-best";

class Quiz {
  constructor(questions, els) {
    this.questions = questions; // dados originais, nunca alterados
    this.deck = []; // perguntas embaralhadas da partida atual
    this.els = els;

    this.currentIndex = 0;
    this.score = 0;
    this.answered = false;
  }

  // Fisher-Yates: devolve uma cópia embaralhada
  shuffle(array) {
    const copy = [...array];

    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
  }

  buildDeck() {
    return this.shuffle(this.questions).map((q) => ({
      ...q,
      correctText: q.options[q.correct],
      options: this.shuffle(q.options),
    }));
  }

  start() {
    this.deck = this.buildDeck();
    this.currentIndex = 0;
    this.score = 0;
    this.answered = false;

    this.showScreen("question");
    this.renderQuestion();
  }

  showScreen(name) {
    Object.entries(this.els.screens).forEach(([key, screen]) => {
      screen.classList.toggle("hidden", key !== name);
    });
  }

  renderQuestion() {
    const current = this.deck[this.currentIndex];
    this.answered = false;

    this.els.questionText.textContent = current.question;
    this.els.options.innerHTML = "";

    current.options.forEach((text, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.dataset.index = index;
      button.setAttribute("aria-keyshortcuts", String(index + 1));

      const key = document.createElement("span");
      key.className = "option-key";
      key.textContent = index + 1;
      key.setAttribute("aria-hidden", "true");

      const label = document.createElement("span");
      label.textContent = text;

      button.append(key, label);
      this.els.options.appendChild(button);
    });

    this.els.feedback.classList.add("hidden");
    this.els.nextBtn.classList.add("hidden");
    this.els.nextBtn.textContent = "Próxima";
    this.els.srStatus.textContent = "";

    this.updateProgress();
    this.els.questionText.focus();
  }

  selectAnswer(index) {
    if (this.answered) return;
    this.answered = true;

    const current = this.deck[this.currentIndex];
    const correctIndex = current.options.indexOf(current.correctText);
    const isCorrect = index === correctIndex;
    const buttons = this.els.options.querySelectorAll(".option");

    buttons.forEach((button, i) => {
      button.disabled = true;

      if (i === correctIndex) {
        button.classList.add("correct");
      } else if (i === index) {
        button.classList.add("wrong");
      }
    });

    if (isCorrect) this.score++;

    const verdict = isCorrect
      ? "Acertou!"
      : `Errou. A resposta certa era "${current.correctText}".`;
    const message = `${verdict} ${current.explanation}`;

    this.els.feedbackText.textContent = message;
    this.els.srStatus.textContent = message;
    this.els.feedback.classList.remove("hidden");

    const isLast = this.currentIndex === this.deck.length - 1;
    this.els.nextBtn.textContent = isLast ? "Ver resultado" : "Próxima";
    this.els.nextBtn.classList.remove("hidden");
    this.els.nextBtn.focus();

    this.updateProgress();
  }

  // Atalhos 1 a 4
  handleKey(key) {
    if (this.els.screens.question.classList.contains("hidden")) return;

    const number = Number(key);
    const total = this.els.options.children.length;

    if (Number.isInteger(number) && number >= 1 && number <= total) {
      this.selectAnswer(number - 1);
    }
  }

  nextQuestion() {
    this.currentIndex++;

    if (this.currentIndex < this.deck.length) {
      this.renderQuestion();
    } else {
      this.showResult();
    }
  }

  updateProgress() {
    const total = this.deck.length;
    const position = this.currentIndex + 1;

    this.els.progressText.textContent = `${position} de ${total}`;
    this.els.scoreText.textContent = `Pontos: ${this.score}`;
    this.els.progressFill.style.width = `${(position / total) * 100}%`;

    this.els.progressBar.setAttribute("aria-valuemax", total);
    this.els.progressBar.setAttribute("aria-valuenow", position);
  }

  getMessage() {
    const percent = (this.score / this.deck.length) * 100;

    if (percent === 100)
      return "Perfeito! Você é o próprio vilão. Todo mundo no rap te respeita.";
    if (percent >= 70)
      return "Mandou bem! Você conhece a discografia e a história.";
    if (percent >= 40)
      return "Nada mal, mas ainda dá para ouvir mais Madvillainy.";
    return "Hora de uma maratona: comece por Operation: Doomsday.";
  }

  showResult() {
    const total = this.deck.length;
    const isNewRecord = this.saveBestScore();

    this.showScreen("result");
    this.els.finalScore.textContent = `Você acertou ${this.score} de ${total}`;
    this.els.finalMessage.textContent = isNewRecord
      ? `Novo recorde! ${this.getMessage()}`
      : this.getMessage();

    this.showBestScore();
    this.els.resultTitle.focus();
  }

  // Recorde (localStorage)
  getBestScore() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === null ? null : Number(saved);
    } catch {
      return null;
    }
  }

  saveBestScore() {
    const best = this.getBestScore();

    if (best !== null && this.score <= best) return false;

    try {
      localStorage.setItem(STORAGE_KEY, String(this.score));
    } catch {
      return false;
    }

    return true;
  }

  showBestScore() {
    const best = this.getBestScore();

    this.els.bestScore.textContent =
      best === null ? "" : `Seu recorde: ${best} de ${this.questions.length}`;
  }
}

// Seleção de elementos
const els = {
  screens: {
    start: document.querySelector("#start-screen"),
    question: document.querySelector("#question-screen"),
    result: document.querySelector("#result-screen"),
  },
  questionText: document.querySelector("#question-text"),
  options: document.querySelector("#options"),
  feedback: document.querySelector("#feedback"),
  feedbackText: document.querySelector("#feedback-text"),
  nextBtn: document.querySelector("#next-btn"),
  progressText: document.querySelector("#progress-text"),
  scoreText: document.querySelector("#score-text"),
  progressFill: document.querySelector("#progress-fill"),
  progressBar: document.querySelector("#progress-bar"),
  finalScore: document.querySelector("#final-score"),
  finalMessage: document.querySelector("#final-message"),
  resultTitle: document.querySelector("#result-title"),
  bestScore: document.querySelector("#best-score"),
  srStatus: document.querySelector("#sr-status"),
};

const startBtn = document.querySelector("#start-btn");
const restartBtn = document.querySelector("#restart-btn");

const quiz = new Quiz(questions, els);

quiz.showBestScore();

// Eventos
startBtn.addEventListener("click", () => quiz.start());
restartBtn.addEventListener("click", () => quiz.start());
els.nextBtn.addEventListener("click", () => quiz.nextQuestion());

// Event delegation: um listener só para todas as alternativas
els.options.addEventListener("click", (e) => {
  const button = e.target.closest(".option");
  if (!button) return;

  quiz.selectAnswer(Number(button.dataset.index));
});

// Atalhos de teclado
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  quiz.handleKey(e.key);
});
