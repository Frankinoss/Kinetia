import {html } from "../utils/dom.js"
import { startCamera, stopCamera } from "../camera/camera.js";
import { classifyCameraError, CAMERA_ERRORS } from "../camera/errors.js";

const BUTTON_LABELS = {
    idle: "Attiva la fotocamera",
    starting: "Avvio in corso...",
    active: "Ferma la fotocamera",
    error: "Riprova",
};

//Restituisce un elemento HTML con la proprietà .onLeave da richiamare quando si lascia la schemrata.
export function createCameraPanel() {
  const panel = html(`
    <div class="camera-panel">
      <div id="instructions">
        <h2>Prepara la ripresa</h2>
        <ul>
          <li><strong>Distanza:</strong> appoggia il telefono a 2-3 metri da te.</li>
          <li><strong>Altezza:</strong> circa all'altezza del bacino, in posizione stabile.</li>
          <li><strong>Ripresa laterale:</strong> mettiti di profilo, così si vede bene il ginocchio.</li>
          <li><strong>Inquadratura:</strong> corpo intero visibile, una sola persona, luce normale.</li>
        </ul>
      </div>
      <div class="video-box" id="videoBox" hidden>
        <video id="video" playsinline muted autoplay></video>
      </div>
      <p class="error" id="error" role="alert" hidden></p>
      <button class="btn" id="toggle"></button>
    </div>
  `);

  const instructions = panel.querySelector("#instructions");
  const videoBox = panel.querySelector("#videoBox");
  const video = panel.querySelector("#video");
  const errorEl = panel.querySelector("#error");
  const button = panel.querySelector("#toggle");

  let stream = null;         //il flusso video attivo
  let alive = true;          //diventa false quando l'utente lascia la schermata
  let current = "idle";      //idle | starting | active | error

  //Un'unica funzinoe decide cosa si vede in ogni stato.
   function show(state, message = "") {
    current = state;
    instructions.hidden = state === "active";
    videoBox.hidden = state !== "starting" && state !== "active";
    errorEl.hidden = state !== "error";
    errorEl.textContent = state === "error" ? message : "";
    button.disabled = state === "starting";
    button.textContent = BUTTON_LABELS[state];
  }

  async function start() {
    show("starting");
    try {
        const s = await startCamera(video);
        if (!alive) { stopCamera(s, video); return;} //l'utente è già uscito mentre aspettavamo
        stream = s;

    //Se il flusso si interrompe da solo (permesso revocato, app in conflitto)...
    s.getVideoTracks()[0].addEventListener("ended", () => {
        if (alive && current === "active") {
        stopCamera(stream, video);
        stream = null;
        show("error", CAMERA_ERRORS.unkown);
    }
});
show("active");
  } catch (error) {
    if (alive) show("error", CAMERA_ERRORS[classifyCameraError(error)]);
  }
}

function stop() {
    stopCamera(stream,video);
    stream = null;
}

button.addEventListener("click", () => {
    if (current === "active") { stop(); show ("idle"); }
    else start();           //dal clic parte la richiesta di permesso
});

panel.onLeave = () => {alive = false; stop(); };

show("idle");
return panel;
}