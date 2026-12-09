import { html } from "../utils/dom.js";
import { navigate } from "../router.js";
import { QUIZ_QUESTIONS, QUIZ_SOURCES } from "../config/quizQuestions.js";
import { QUIZ_CONFIG } from "../config/quiz.js";
import { QUIZ_COINS_PER_CORRECT } from "../config/game.js";
import { DEV_MODE } from "../config/app.js";
import {
  createQuestionPicker, drawQuestions, prepareQuestion, validateQuestions,
} from "../quiz/logic.js";
import { completeQuizStage } from "../game/engine.js";

// Un solo selettore per tutta la visita: così nemmeno tra un quiz e l'altro esce la stessa domanda di fila.
const picker = createQuestionPicker(QUIZ_QUESTIONS);

// In modalità sviluppo avvisa in console se la banca dati ha errori.
if (DEV_MODE) {
  const problems = validateQuestions(QUIZ_QUESTIONS, QUIZ_SOURCES);
  if (problems.length) console.warn("Problemi nella banca dei quiz:", problems);
}

export function renderQuiz(stage) {
  const { questionsPerStage, passCorrect } = QUIZ_CONFIG;
  const questions = drawQuestions(picker, questionsPerStage, QUIZ_QUESTIONS.length).map((q) => prepareQuestion(q));
  let index = 0;   // domanda attuale
  let correct = 0; // risposte corrette finora

  const screen = html(`
    <section class="screen">
      <h1>Tappa ${stage}</h1>
      <div id="content"></div>
      <button class="btn btn-secondary" id="back">Torna al percorso</button>
    </section>
  `);
  const content = screen.querySelector("#content");
  screen.querySelector("#back").addEventListener("click", () => navigate("home"));

  function showQuestion() {
    const q = questions[index];
    const card = html(`
      <div class="quiz">
        <p class="quiz-progress">Domanda ${index + 1}/${questions.length}</p>
        <h2 class="quiz-question"></h2>
        <div class="quiz-options"></div>
        <div class="quiz-feedback" hidden></div>
      </div>
    `);
    card.querySelector(".quiz-question").textContent = q.text; // textContent: il testo non viene mai interpretato come HTML
    const optionsBox = card.querySelector(".quiz-options");
    const feedback = card.querySelector(".quiz-feedback");

    const buttons = q.options.map((opt) => {
      const b = document.createElement("button");
      b.className = "btn quiz-option";
      b.textContent = opt.text;
      optionsBox.append(b);
      return b;
    });

    buttons.forEach((b, i) => {
      b.addEventListener("click", () => {
        const chosen = q.options[i];
        buttons.forEach((x) => (x.disabled = true)); // una sola risposta per domanda

        // Si evidenzia la risposta giusta; se si è sbagliato, anche la scelta fatta (con simboli, non solo colori).
        buttons.forEach((x, k) => {
          if (q.options[k].isCorrect) { x.classList.add("quiz-correct"); x.textContent = "✔ " + q.options[k].text; }
        });
        if (!chosen.isCorrect) { b.classList.add("quiz-wrong"); b.textContent = "✘ " + chosen.text; }
        if (chosen.isCorrect) correct++;

        // esito + spiegazione. Le monete si vedono per ogni risposta giusta.
        feedback.hidden = false;
        feedback.innerHTML = `
          <p class="quiz-outcome"></p>
          <p class="quiz-explanation"></p>
          <p class="quiz-source"></p>
          <button class="btn" id="next"></button>`;
        feedback.querySelector(".quiz-outcome").textContent = chosen.isCorrect
          ? `Corretta! +${QUIZ_COINS_PER_CORRECT} monete`
          : "Risposta sbagliata";
        feedback.querySelector(".quiz-explanation").textContent = q.explanation;
        feedback.querySelector(".quiz-source").textContent = `Fonte: ${QUIZ_SOURCES[q.source].name}`;

        const next = feedback.querySelector("#next");
        next.textContent = index + 1 < questions.length ? "Prossima domanda" : "Vedi il risultato";
        next.addEventListener("click", () => {
          index++;
          if (index < questions.length) showQuestion(); else showResult();
        });
        next.focus();
      });
    });

    content.replaceChildren(card);
  }

  // Riepilogo e salvataggio (monete, XP, sblocco) con il motore dello Step 2.
  function showResult() {
    const r = completeQuizStage(stage, correct, questions.length);
    content.replaceChildren(html(`
      <div class="summary">
        <h2>${r.passed ? "Tappa superata!" : "Tappa non superata"}</h2>
        <ul>
          <li>Risposte corrette: ${r.correct}/${r.total}</li>
          <li>Monete guadagnate: ${r.coins}</li>
          <li>XP guadagnati: ${r.xpGained}</li>
        </ul>
        ${r.leveledUp ? `<p><strong>Livello su! Ora sei al livello ${r.level}.</strong></p>` : ""}
        ${r.passed ? "" : `<p>Servono almeno ${passCorrect} risposte corrette per superarla: riprova!</p>`}
      </div>
    `));
  }

  showQuestion();
  return screen;
}