import { SQUAT_CONFIG } from "../config/squat.js";
import { angleAt } from "./geometry.js";
import { checkSquatVisibility } from "./visibility.js";
import { scoreRep } from "./scoring.js";

// Crea un analizzatore con il suo stato interno. Si chiama update() a ogni fotogramma.
export function createSquatAnalyzer(config = SQUAT_CONFIG) {
  let phase = "standing"; // "standing" (in piedi) | "moving" (discesa/risalita in corso)
  let side = null;        // lato del corpo in uso
  let smoothed = null;    // angolo filtrato
  let minAngle = null;    // angolo minimo della ripetizione in corso
  let reps = 0;
  let lostFrames = 0;     // fotogrammi consecutivi senza punti visibili

  function reset() {
    phase = "standing"; side = null; smoothed = null; minAngle = null; reps = 0; lostFrames = 0;
  }

  // points: i 33 punti filtrati dello Step 5 (null dove inaffidabili). aspect: larghezza/altezza video.
  function update(points, aspect = 1) {
    const vis = checkSquatVisibility(points, side);
    const raw = vis.ok ? angleAt(vis.parts.hip, vis.parts.knee, vis.parts.ankle, aspect) : null;

    // Punti non visibili: nessun aggiornamento. Se dura troppo, si annulla la ripetizione.
    if (raw === null) {
      lostFrames++;
      if (lostFrames > config.lostFramesReset) {
        phase = "standing"; minAngle = null; smoothed = null; side = null;
      }
      return {
        visible: false, missing: vis.ok ? [] : vis.missing,
        side: null, angle: null, phase, reps, repCompleted: null,
      };
    }
    lostFrames = 0;

    if (vis.side !== side) { side = vis.side; smoothed = null; } // cambio lato: si riparte dal valore grezzo
    // Media mobile esponenziale: smorza il "tremolio" della stima.
    smoothed = smoothed === null ? raw : smoothed + config.smoothing * (raw - smoothed);

    // Macchina a stati.
    let repCompleted = null;
    if (phase === "standing") {
      if (smoothed < config.repStartAngle) { phase = "moving"; minAngle = smoothed; }
    } else {
      minAngle = Math.min(minAngle, smoothed);
      if (smoothed >= config.repEndAngle) { // risalita completata
        phase = "standing";
        if (minAngle <= config.minRepDepth) { // conta solo se è scesa abbastanza
          reps++;
          repCompleted = { number: reps, minAngle: Math.round(minAngle), score: scoreRep(minAngle, config) };
        }
        minAngle = null;
      }
    }

    return { visible: true, missing: [], side, angle: smoothed, phase, reps, repCompleted };
  }

  return { update, reset };
}