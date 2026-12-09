// Estratto da exercise per avere una componente riutilizzabile
import { html } from "../utils/dom.js";
import { createCameraPanel } from "./cameraPanel.js";
import { createSquatAnalyzer } from "../squat/analyzer.js";
import { createSession } from "../session/session.js";
import { feedbackForRep } from "../session/feedback.js";

/*  Sessione di squat completa: fotocamera, avvio, conto alla rovescia, contatore, messaggi, avviso punti mancanti.
    targetReps, countdownSeconds    parametri della sessione
    onRep(rep)                      facoltativa: chiamata ad ogni ripetizione.
                                    se restituisce true la sessione finisce subito (es. boss sconfitto)
    onFinish(scores)                chiamata una sola volta alla fine, con i punteggi delle ripetizioni
    L'elemento restituito ha anche: .onLeave (per il router) e .finishWith(scores) (per le prove senza webcam). */
export function createSquatSession({ targetReps, countdownSeconds, onRep, onFinish }) {
    const analyzer = createSquatAnalyzer();
    let session = createSession({ targetReps });
    let phase = "setup"; //setup -> countdown -> running -> finished
    let timer = null;

    const root = html(`
    <div class="squat-session">
      <div id="live" hidden>
        <p class="counter" id="counter"></p>
        <p class="message" id="message" role="status"></p>
        <p class="error" id="warning" role="alert" hidden></p>
      </div>
      <div id="cameraSlot"></div>
      <button class="btn" id="start" disabled>Avvia sessione</button>
      <button class="btn btn-danger" id="end" hidden>Termina sessione</button>
    </div>
  `);
  const $ = (id) => root.querySelector(id);
  const live = $("#live"), counter = $("#counter"), message = $("#message"), warning = $("#warning");
  const startBtn = $("#start"), endBtn = $("#end");

  function setText(el, text) {
    if(el.textContent !== text) el.textContent = text; //evita lavoro inutile ad ogni fotogramma
  }

  const panel = createCameraPanel({
    onPose: handlePose,
    onReady() { if (phase === "setup") startBtn.disabled = false; },
    onStop() {
        if(phase === "setup") startBtn.disabled = true;
        else if (phase === "countdown" || phase === "running") onFinish(session.getScores());
    },
  });
  $("#cameraSlot").append(panel);
  
  startBtn.addEventListener("click", () => {
    phase = "countdown";
    startBtn.hidden = true;
    endBtn.hidden = false;
    live.hidden = false;
    setText(counter, `Ripetizioni 0/${targetReps}`);
    timer = setInterval(() => {
        n--;
        if (n > 0) { setText(message, `Mettiti di profilo… ${n}`); return;}
        clearInterval(timer);
        timer = null;
        analyzer.reset();
        session = createSession({ targetReps });
        phase = "running";
        setText(message, "Via! Inizia gli squat.");

    }, 1000 );
  });

  function handlePose({points, aspect }) {
    if (phase !== "running") return;
    const r = analyzer.update(points,aspect);

    //Avviso se i punti necessari non si vedono.
    warning.hidden = r.visible;
    if (!r.visible) {
        const what = r.missing.length ? `Non vedo: ${r.missing.join(", ")}.` : "Non riesco a misurare l'angolo.";
      setText(warning, `${what} Riposizionati: corpo intero visibile, di profilo, a 2-3 metri.`);
    }

    if (r.repCompleted) {
        const rep = r.repCompleted;
        const done = session.addRep(rep.score);
        setText(counter, `Ripetizioni ${session.getReps()}/${targetReps}`);
      setText(message, `${rep.score}/100 · ${feedbackForRep(rep)}`);
      const stopNow = onRep?.(rep) === true; //Chi usa il componente può chiudere in anticipo
      if (done || stopNow) onFinish(session.getScores());
    }
  }

  function finish(scores) {
    if (phase === "finished") return; //la fine avviene una volta sola
    phase = "finished";
    clearInterval(timer);
    panel.stopCamera(); //spegne fotocamera e riconoscimento
    onFinish?.(scores);
  }

  endBtn.addEventListener("click", () => finish(session.getScores()));

  root.finishWith = (scores) => finish(scores);
  root.onLeave = () => {
    phase = "finished"; //niente più callback dopo l'uscita
    clearInterval(timer);
    panel.onLeave();
  };

  return root;
}
