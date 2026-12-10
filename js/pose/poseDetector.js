import { POSE_CONFIG } from "../config/pose.js";

export const POSE_LOAD_ERROR = 
    "Non riesco a caricare il riconoscimento della posa. Controlla la connessione ad internet e riprova.";

let detectorPromise = null; //il modello si carica una sola volta e poi si riusa.

export function loadPoseDetector() {
    if (!detectorPromise) {
        detectorPromise = createDetector().catch((error) => {
            detectorPromise = null; //se fallisce, al prossimo tentativo riprova.
            throw error;
        });
    }
    return detectorPromise;
}

async function createDetector(){
    //La libreria viene scaricata solo ora (import dinamico), non all'avvio dell'app.
    const {FilesetResolver, PoseLandmarker } = await import(POSE_CONFIG.libraryUrl);
    const vision = await FilesetResolver.forVisionTasks(POSE_CONFIG.wasmUrl);

    const option = (delegate) => ({
        baseOptions: {modelAssetPath: POSE_CONFIG.modelUrl, delegate },
        runningMode: "VIDEO", //modalità per flussi video
        numPoses: 1,          //una sola persona.
    });

    let landmarker;
    try {
        landmarker = await PoseLandmarker.createFromOptions(vision, option("GPU")); //Pià veloce
    } catch {
        landmarker = await PoseLandmarker.createFromOptions(vision, option("CPU")); //Alternativa
    }

    return {
        //Restituisce i 33 punti della persona (x,y tra 0 e 1, visibility) oppure null se non c'è nessuno.
        detect(video, timestampsMs) {
            const resullt = landmarker.detectForVideo(video, timestampsMs);
            return resullt.landmarks?.[0] ?? null;
        },
    };
}

// Avvia in anticipo il download di libreria e modello, senza accendere la fotocamera
export function preloadPoseDetector() {
  loadPoseDetector().catch(() => {});
}