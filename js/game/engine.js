import { getState, updateState } from "../storage.js";
import {
  totalScore, isStagePassed, coinsForStage, xpForScore, levelFromXp, coinsForQuiz,
} from "./rules.js";
import { QUIZ_CONFIG } from "../config/quiz.js";

// Parte comune: applica un risultato allo stato salvato e restituisce il riepilogo.
function applyProgress(stage, { passed, coins, xpGained }) {
  const before = getState();
  const xp = before.xp + xpGained;
  const level = Math.max(before.level, levelFromXp(xp)); // il livello non scende mai
  const unlockedStage = passed
    ? Math.max(before.unlockedStage, stage + 1)
    : before.unlockedStage;

  updateState({ coins: before.coins + coins, xp, level, unlockedStage });
  return { passed, coins, xpGained, level, leveledUp: level > before.level, unlockedStage };
}

// Fine di una tappa-esercizio, con i punteggi (0-100) di ogni ripetizione.
export function completeStage(stage, repScores) {
  const score = totalScore(repScores);
  return {
    score,
    ...applyProgress(stage, {
      passed: isStagePassed(stage, score),
      coins: coinsForStage(stage, score),
      xpGained: xpForScore(score),
    }),
  };
}

// Fine di una tappa-quiz (RF-22): monete per ogni risposta corretta, anche se la tappa non è superata.
// Si supera con almeno `passCorrect` risposte corrette. XP: come se ogni risposta corretta valesse 100 punti.
export function completeQuizStage(stage, correct, total) {
  const right = Math.max(0, Math.min(correct, total));
  return {
    correct: right,
    total,
    ...applyProgress(stage, {
      passed: right >= QUIZ_CONFIG.passCorrect,
      coins: coinsForQuiz(right),
      xpGained: xpForScore(right * 100),
    }),
  };
}

// Solo monete (resta per compatibilità con lo Step 2).
export function addQuizCoins(correctAnswers) {
  const coins = coinsForQuiz(correctAnswers);
  updateState({ coins: getState().coins + coins });
  return coins;
}