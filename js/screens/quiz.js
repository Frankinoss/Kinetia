import { html } from "../utils/dom.js";
import { navigate } from "../router.js";
import { QUIZ_CONFIG } from "../config/quiz.js";
import { QUIZ_COINS_PER_CORRECT } from "../config/game.js";
import { drawPrepared } from "../quiz/bank.js";
import { createQuizRound } from "../components/quizRound.js";
import { completeQuizStage } from "../game/engine.js";

export function renderQuiz(stage) {
  const { questionsPerStage, passCorrect } = QUIZ_CONFIG;

  const screen = html(`
    <section class="screen">
      <h1>Tappa ${stage}</h1>
      <div id="slot"></div>
      <button class="btn btn-secondary" id="back">Torna al percorso</button>
    </section>
  `);
  const slot = screen.querySelector("#slot");
  screen.querySelector("#back").addEventListener("click", () => navigate("home"));

  // Riepilogo e salvataggio (monete, XP, sblocco) con il motore dello Step 2.
  function showResult({ correct, total }) {
    const r = completeQuizStage(stage, correct, total);
    slot.replaceChildren(html(`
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

  slot.append(createQuizRound({
    questions: drawPrepared(questionsPerStage),
    onAnswer: (isCorrect) => (isCorrect ? `+${QUIZ_COINS_PER_CORRECT} monete` : ""), // RF-22
    onDone: showResult,
  }));

  return screen;
}