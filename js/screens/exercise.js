import { html } from "../utils/dom.js";
import { navigate } from "../router.js";
import { createSquatSession } from "../components/squatSession.js";
import { summarize } from "../session/session.js";
import { completeStage } from "../game/engine.js";
import { getStageRule } from "../game/rules.js";
import { SESSION_CONFIG } from "../config/session.js";
import { DEV_MODE } from "../config/app.js";
import { squatRepsForStage } from "../game/stageReps.js";

export function renderExercise(stage) {
  const { countdownSeconds } = SESSION_CONFIG;
  const targetReps = squatRepsForStage(stage); // ripetizioni di questa tappa

  const screen = html(`
    <section class="screen">
      <h1>Tappa ${stage}</h1>
      <p>Squat: completa ${targetReps} ripetizioni.</p>
      <div id="slot"></div>
      ${DEV_MODE ? `<button class="btn btn-secondary" id="simulate">Simula sessione (test)</button>` : ""}
      <div class="summary" id="summary" hidden></div>
      <button class="btn btn-secondary" id="back">Torna al percorso</button>
    </section>
  `);
  const simulateBtn = screen.querySelector("#simulate");
  const summaryEl = screen.querySelector("#summary");

  // Fine sessione: riepilogo e salvataggio (RF-13).
  function showSummary(scores) {
    squat.hidden = true;
    if (simulateBtn) simulateBtn.hidden = true;

    const { reps, average } = summarize(scores);
    const r = completeStage(stage, scores); // motore di gioco dello Step 2

    summaryEl.hidden = false;
    summaryEl.innerHTML = `
      <h2>${r.passed ? "Tappa superata!" : "Tappa non superata"}</h2>
      <ul>
        <li>Ripetizioni: ${reps}</li>
        <li>Punteggio medio: ${average}/100</li>
        <li>Punteggio totale: ${r.score}</li>
        <li>Monete guadagnate: ${r.coins}</li>
        <li>XP guadagnati: ${r.xpGained}</li>
      </ul>
      ${r.leveledUp ? `<p><strong>Livello su! Ora sei al livello ${r.level}.</strong></p>` : ""}
      ${r.passed ? "" : `<p>Per superarla servono almeno ${getStageRule(stage).minScore} punti totali: riprova!</p>`}
    `;
  }

  const squat = createSquatSession({ targetReps, countdownSeconds, onFinish: showSummary });
  screen.querySelector("#slot").append(squat);

  simulateBtn?.addEventListener("click", () => squat.finishWith(Array(targetReps).fill(90))); // solo DEV_MODE, senza webcam
  screen.querySelector("#back").addEventListener("click", () => navigate("home"));
  screen.onLeave = squat.onLeave;

  return screen;
}