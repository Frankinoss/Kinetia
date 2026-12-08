import { loadPoseDetector } from "./poseDetector.js";
import { filterReliable } from "./landmarks.js";
import { drawSkeleton } from "./skeletonDrawer.js";
import {computeFps } from "./fps.js";
import { POSE_CONFIG } from "../config/pose.js";

//Collega video, riconoscimento e disegno.
// onResult({points, fps)} viene chiamata a ogni fotogramma elaborato (la useranno gli step successivi)
// onError(error) viene chiamata se il riconoscimento si interrompe
export function createPoseTracker({ video, canvas, onResult, onError}) {
    let running = false;
    let frameId= null;
    let lastVideoTime = -1;
    const frameTimes = []; //istanti degli ultimi fotogrammi, per i FPS

    //Carica il modello (può lanciare un errore) e poi avvia il ciclo.
    async function start() {
        running  = true;
        const detector = await loadPoseDetector();
        if (!running) return; //nel frattempo l'utente è uscito
        canvas.width = video.videoWidth; //il canvas ha le stesse dimensioni del video 
        canvas.height = video.videoHeight; //così lo scheletro combacia con l'immagine
        loop(detector);
    }

    function loop(detector) {
        if (!running) return;

        // Si elabora solo se il video ha un fotogramma nuovo.
        if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
            try {
                const now = performance.now();
                const raw = detector.detect(video, now);
                const points = raaw ? filterReliable(raw, POSE_CONFIG.minConfidence) : null;
                drawSkeleton(canvas, points);

                frameTimes.push(now);
                if (frameTimes.length > 30) frameTimes.shift(); //media sugli ultimi 30 fotogrammi
                onResult?.({points, fps: computeFps(frameTimes) });
            } catch (error) {
                running = false;
                onError?.(error);
                return;
            }
        }
        frameId = requestAnimationFrame(() => loop(detector)); //prossimo fotogramma
    }

    function stop() {
        running = false; cancelAnimationFrame(frameId);
        drawSkeleton(canvas, null); //cancella lo scheletro
    }

    return {start, stop };
}
