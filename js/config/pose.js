//Impostazioni del riconoscimento della posa (separate dalla logica)
//Versione fissata per avere sempre lo stesso comportamento. Se non si carica, 
//controllare la versione corrente di mediapipe
const MEDIAPIPE_VERSION = "0.10.14";
const CDN = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}`;

export const POSE_CONFIG = {
    libraryUrl: `${CDN}/vision_bundle.mjs`,   // codice della libreria
  wasmUrl: `${CDN}/wasm`,                   // motore di calcolo della libreria
  // Modello "lite": il più leggero, adatto a uno smartphone di fascia media.
  modelUrl:
    "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
  minConfidence: 0.5,                        //Sotto questa soglia il punto è escluso
};