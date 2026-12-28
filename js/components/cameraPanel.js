import { html } from "../utils/dom.js";
import { startCamera, stopCamera } from "../camera/camera.js";
import { classifyCameraError, CAMERA_ERRORS } from "../camera/errors.js";
import { createPoseTracker } from "../pose/poseTracker.js";
import { POSE_LOAD_ERROR } from "../pose/poseDetector.js";
import { DEV_MODE } from "../config/app.js";
import { createWakeLock } from "../camera/wakeLock.js";
import { createFpsStats } from "../pose/fps.js";

const BUTTON_LABELS = {
  idle: "Attiva la fotocamera",
  starting: "Avvio in corso...",
  active: "Ferma la fotocamera",
  error: "Riprova",
};

// Restituisce un elemento HTML con la proprietà .onLeave da richiamare quando si lascia la schermata.
export function createCameraPanel({ onPose, onReady, onStop } = {}) {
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
        <canvas id="overlay"></canvas>
      </div>
      <p class="status" id="status" role="status" hidden></p>
      <p class="dev-info" id="devInfo" hidden></p>
      <p class="error" id="error" role="alert" hidden></p>
      <button class="btn" id="toggle"></button>
    </div>
  `);

  const instructions = panel.querySelector("#instructions");
  const videoBox = panel.querySelector("#videoBox");
  const video = panel.querySelector("#video");
  const canvas = panel.querySelector("#overlay");
  const statusEl = panel.querySelector("#status");
  const devInfo = panel.querySelector("#devInfo");
  const errorEl = panel.querySelector("#error");
  const button = panel.querySelector("#toggle");

  let stream = null;          // il flusso video attivo
  let tracker = null;         // riconoscimento della posa attivo
  let alive = true;           // diventa false quando l'utente lascia la schermata
  let current = "idle";       // idle | starting | active | error
  const wakeLock = createWakeLock();
  let fpsStats = null;        // statistiche FPS (solo DEV_MODE)
  let activeSince = 0;        // istante di attivazione, per il cronometro

  function setStatus(text) {
    statusEl.hidden = !text;
    statusEl.textContent = text;
  }

  // Un'unica funzione decide cosa si vede in ogni stato.
  function show(state, message = "") {
    current = state;
    instructions.hidden = state === "active";
    videoBox.hidden = state !== "starting" && state !== "active";
    errorEl.hidden = state !== "error";
    errorEl.textContent = state === "error" ? message : "";
    button.disabled = state === "starting";
    button.textContent = BUTTON_LABELS[state];
    if (state !== "active") { setStatus(""); devInfo.hidden = true; }
  }

  // Chiamata a ogni fotogramma elaborato.
  function handleResult({ points, fps }) {
    if (DEV_MODE) {
      const reliable = points ? points.filter(Boolean).length : 0;
      const stats = fpsStats ? fpsStats.add(fps) : { min: null, average: null };
      const secs = Math.floor((performance.now() - activeSince) / 1000);
      const clock = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
      devInfo.hidden = false;
      devInfo.textContent =
        `FPS ${fps} (min ${stats.min ?? "-"}, media ${stats.average ?? "-"}) · punti ${reliable}/33 · ${clock}`;
    }
    onPose?.({ points, aspect: video.videoWidth / video.videoHeight });
  }

  async function startTracking() {
    setStatus("Carico il riconoscimento della posa… (la prima volta può richiedere qualche secondo)");
    tracker = createPoseTracker({
      video,
      canvas,
      onResult: handleResult,
            onError: (errore) => {
        console.error(errore);
        setStatus(POSE_LOAD_ERROR);
      },
    });
    try {
      await tracker.start();
      // Solo se la fotocamera è ancora attiva (l'utente potrebbe averla fermata)
      if (alive && current === "active") {
        setStatus("");
        onReady?.(); // fotocamera e modello sono pronti
      }
    } catch {
      // Il modello non si è caricato: l'anteprima video continua a funzionare.
      if (alive) setStatus(POSE_LOAD_ERROR);
    }
  }

  async function start() {
    show("starting");
    try {
      const s = await startCamera(video);
      if (!alive) { stopCamera(s, video); return; } // l'utente è già uscito mentre aspettavamo
      stream = s;

      // Se il flusso si interrompe da solo (permesso revocato, app in conflitto)...
      s.getVideoTracks()[0].addEventListener("ended", () => {
        if (alive && current === "active") {
          stop();
          show("error", CAMERA_ERRORS.unknown);
        }
      });

      show("active");
      fpsStats = createFpsStats();
      activeSince = performance.now();
      wakeLock.enable(); // lo schermo resta acceso durante la sessione
      startTracking();   // il riconoscimento parte dopo che il video è attivo
    } catch (error) {
      if (alive) show("error", CAMERA_ERRORS[classifyCameraError(error)]);
    }
  }

  // Ferma sia il riconoscimento sia la fotocamera.
  function stop() {
    wakeLock.disable();
    tracker?.stop();
    tracker = null;
    stopCamera(stream, video);
    stream = null;
  }

  button.addEventListener("click", () => {
    if (current === "active") { stop(); show("idle"); onStop?.(); }
    else start(); // dal clic parte la richiesta di permesso
  });

  // Spegne la fotocamera da codice, senza che l'utente prema il pulsante (usato a fine sessione).
  panel.stopCamera = () => { stop(); show("idle"); };

  panel.onLeave = () => { alive = false; stop(); };

  show("idle");
  return panel;
}