import { html } from "../utils/dom.js";
import { getState } from "../storage.js";
import { navigate } from "../router.js";
import { completeStage } from "../game/engine.js";
import { stageType } from "../game/path.js";
import { PATH_LENGTH } from "../config/game.js";
import { DEV_MODE } from "../config/app.js";
import { createCameraPanel } from "../components/cameraPanel.js";

const TITLES = {exercise: "Esercizio di squat", quiz: "Quiz sull'alimentazione", boss: "Sfida boss" };

export function renderStage(stageParam) {
    const stage = Number(stageParam) ;
    const { unlockedStage } = getState();
    
    //Tappa non valida o ancora non bloccata: si torna alla mappa.
    if (!Number.isInteger(stage) || stage < 1 || stage > PATH_LENGTH || stage > unlockedStage) {
    navigate("home");
    return html(`<section class="screen"></section>`);
}

const type = stageType(stage);
const cameraPanel = type === "exercise" ? createCameraPanel() : null;
const devButtons = DEV_MODE
? `<button class="btn" id="win">Simula tappa superata (test)</button>
       <button class="btn btn-danger" id="lose">Simula tappa fallita (test)</button>`
    : "";

    const screen = html(`
    <section class="screen">
      <h1>Tappa ${stage}</h1>
      <p>${TITLES[type]}</p>
      <p>Qui arriverà il contenuto vero della tappa.</p>
      <div id = "camera-slot"></div>
      ${devButtons}
      <p id="result" role="status"></p>
      <button class="btn btn-secondary" id="back">Torna al percorso</button>
    </section>
  `);

  if (cameraPanel) {
    screen.querySelector("#camera-slot").append(cameraPanel);
    screen.onLeave = cameraPanel.onLeave; //il router spegne la fotocamera quando esci
  }

  const result = screen.quesrySelector("#result");

  function simulate(repScore) {
    const r = completeStage(stage, Array(10).fill(repScore)); //10 ripetizioni uguali
    result.textContent =  
    `Punteggio ${r.score} · ${r.passed ? "superata" : "non superata"} · ` +
      `+${r.coins} monete · +${r.xpGained} XP` + (r.leveledUp ? " · LIVELLO SU!" : "");
  }

  if (DEV_MODE) {
    screen.querySelector("#win").addEventListener("click", () => simulate(90));
    screen.querySelector("#lose").addEventListener("click", () => simulate(10));
  }
  screen.querySelector("#back").addEventListener("click", () => navigate=("home"));
  
  return screen;

}