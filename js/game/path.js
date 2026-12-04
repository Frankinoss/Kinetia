import { PATH_LENGTH } from "../config/game.js";
import { isBossStage} from "./rules.js";

// TIpo di tappa: boss se previsto, altrimenti esercizio (dispari) e quiz (pari) alternati.
export function stageType(stage) {
    if (isBossStage(stage)) return "boss";
    return stage % 2 === 1 ? "exercise" : "quiz";
}

//Stato rispetto alla tappa sbloccata più avanti.
export function stageStatus(stage, unlockedStage) {
    if (stage < unlockedStage) return "completed";
    if (stage === unlockedStage) return "current";
    return "locked";
}

// Lista completa del percorso, pronta da disegnare.
export function buildPath(unlockedStage) {
    return Array.from({ length: PATH_LENGTH }, (_, i) => {
        const stage = i + 1;
        return { stage, type: stageType(stage), status: stageStatus(stage, unlockedStage)};
    });
}
