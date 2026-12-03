import { getState, updateState } from "../storage.js";
import  {
    totalScore, isStagePassed, coinsForStage, xpForScore, levelFromXp, coinsForQuiz, }
    from "./rules.js";

//Da chiamare a fine tappa con i punteggi (0-100) di ogni ripetizione. 
//Aggiorna lo stato salvato e restituisce un riepilogo per la schermata.
export function completeStage(stage, repScores) {
    const before = getState();

    const score = totalScore(repScores);
    const passed = isStagePassed(stage, score);
    const coins = coinsForStage(stage, score);
    const xpGained = xpForScore(score);

    const xp = before.xp + xpGained;
    const level = Math.max(before.level, levelFromXp(xp));
    const unlockedStage = passed
    ? Math.max(before.unlockedStage, stage + 1)
    : before.unlockedStage;

    updateState({ coins: before.coins + coins, xp, level, unlockedStage});

    return {score, passed, coins, xpGained, level,  leveledUp: level > before.level, unlockedStage };
}

//Da chiamare a fine quiz con il numero di risposte esatte.
export function addQuizCoins(correctAnswers) {
    const coins = coinsForQuiz(correctAnswers);
    updateState({ coins: getState().coins + coins});
    return coins;
}


