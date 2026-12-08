import { html } from "../utils/dom.js";
import { navigate } from "../router.js";
import { createCameraPanel } from "../components/cameraPanel.js";
import { createSquatAnalyzer } from "../squat/analyzer.js";
import { createSession, summarize } from "../session/session.js";
import { feedbackForRep } from "../session/feedback.js";
import { completeStage } from "../game/engine.js";
import { getStageRule } from "../game/rules.js";
import { SESSION_CONFIG } from "../config/session.js";
import { DEV_MODE } from "../config/app.js";

export function renderExercise(stage) {
    const { targetReps, countdownSeconds } = SESSION_CONFIG;
    const analyzer = createSquatAnalyzer();
    let session = createSession({ targetReps});
    let phase = "setup"; //setup -> countdown -> running -> finished
    let timer = null;

    const screen = html(`
    <section class="screen">
      <h1>Tappa ${stage}</h1>
      <p>Squat: completa ${targetReps} ripetizioni.</p>

      <div id="live" hidden>
        <p class="counter" id="counter"></p>
        <p class="message" id="message" role="status"></p>
        <p class="error" id="warning" role="alert" hidden></p>
      </div>

      <div id="cameraSlot"></div>

      <button class="btn" id="start" disabled>Avvia sessione</button>
      <button class="btn btn-danger" id="end" hidden>Termina sessione</button>
      ${DEV_MODE ? `<button class="btn btn-secondary" id="simulate">Simula sessione (test)</button>` : ""}

      <div class="summary" id="summary" hidden></div>
      <button class="btn btn-secondary" id="back">Torna al percorso</button>
    </section>
  `);

  const $ = (id) => screen.querySelector(id);
  const live = $("#live"), counter = $("#message"), warning = $("#warning");
  const cameraSlot = $("#cameraSlot"), startBtn = $("#start"), endBtn = $("#end");
  const summaryEl = $("#summary"), simulateBtn = $("#simulate");

  //Aggiorna un testo solo se è cambiato (evita lavoro inutile a ogni fotogramma).
  function setText(el, text) {
    if (el.textContent !== text) el.textContent = text;
  }

  // ---- Fotocamera ----
  const panel = createCameraPanel({
    onPose: handlePose,
    onReady() { if (phase === "setup" ) startBtn.disabled = false; },
    onStop() {
        if (phase === "setup") startBtn.disabled = true;
        else if (phase === "countdown" || phase === "running") finish(session.getScores());
    },
  });
  cameraSlot.append(panel);

  // ----Avvio----
  startBtn.addEventListener("click", () => {
    phase = "countdown";
    startBtn.hidden = true;
    endBtn.hidden = false;
    live.hidden = false;
    setText(counter, `Ripetizioni 0/${targetReps}`);

    let n = countdownSeconds;
    setText(message, `Mettiti di profilo… ${n}`);
    timer = setInterval(() => {
        n--;
        if (n>0) { setText(message, `Mettiti di profilo… ${n}`); return; }
        clearInterval(timer);
        timer = null;
        analyzer.reset();   //conteggio da zero
        session = createSession({ targetReps });
        phase = "running"; 
        setText(message, "Via! Inizia gli squat.");
    }, 1000);
  });

  // ---- A ogni fotogramma (chiamata dal pannello) ----
  function handlePose( {points, aspect }) {
    if (phase !== "running") return;
    const r = analyzer.update(points, aspect);

    // Avviso se i punti necessari non si vedono.
    warning.hidden = r.visible;
    if (!r.visible) {
        const what = r.missing.length ? `Non vedo: ${r.missing.join(", ")}.` : "Non riesco a misurare l'angolo.";
      setText(warning, `${what} Riposizionati: corpo intero visibile, di profilo, a 2-3 metri.`);
    }

    // Ripetizione completata: il feeback compare subito, nello stesso fotogramma.
    if (r.repCompleted) {
        const done = session.addRep(r.repCompleted.score);
        setText (counter, `Ripetizioni ${session.getReps()}/${targetReps}`);
        setText(message, `${r.repCompleted.score}/100 · ${feedbackForRep(r.repCompleted)}`);
        if (done) finish(session.getScores());
    }
  }

  // ----Fine sessione: riepilogo e salvataggio ----
  function finish(scores) {
    if (phase === "finished") return; //evita di assegnare le monete due volte
    phase = "finished";
    clearInterval(timer);
    panel.stopCamera();
    cameraSlot.hidden = true;
    startBtn.hidden = true;
    if (simulateBtn) simulateBtn.hidden = true;
    
    const { reps, average } = summarize(scores);
    const r = completeStage(stage, scores); //motore di gioco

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

  endBtn.addEventListener("click", () => finish(session.getScores()));
  simulateBtn?.addEventListener("click", () => finish(Array(10). fill(90))); //Solo DEV_MODE, senza webcam
  $("#back").addEventListener("click", () => navigate("home"));

  // Uscendo dalla schermata: tutto si ferma (se la sessione era in corso, non si assegna nulla).
  screen.onLeave= () => {
    phase = "finshed";
    clearInterval(timer);
    panel.onLeave();
  };

  return screen;
}
