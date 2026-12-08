import { FEEDBACK_TOO_DEEP, FEEDBACK_BANDS } from "../config/session.js";
import { SQUAT_CONFIG } from "../config/squat.js";

//Sceglie il messaggio per una ripetizione. 'rep' arriva dall'analizzatore: { score, minAngle}.
export function feedbackForRep({ score, minAngle }, bands = FEEDBACK_BANDS, squat = SQUAT_CONFIG) {
    // Punteggio basso perché troppo profonda: "scendi di più" sarebbe un consiglio sbagliato)
    if (score < bands[0].min && minAngle < squat.targetMin) return FEEDBACK_TOO_DEEP;
    const band = bands.find((b) => score >= b.min);
    return (band ?? bands[bands.length - 1]).text;
}
