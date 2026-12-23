import { EXERCISE_REPS, EXERCISE_PASS_RATIO } from "../config/stages.js";
import {
      BOSS_EVERY, STAGE_RULE, BOSS_RULE, STAGE_OVERRIDES,
  XP_PER_100_POINTS, XP_THRESHOLDS, QUIZ_COINS_PER_CORRECT,
} from "../config/game.js";

export const MAX_LEVEL = XP_THRESHOLDS.length;

//Somma i punteggi delle ripetizioni. Valori fuori da 0-100 vengono limitati,
//valori numerici non ignorati.
export function totalScore(repScores) {
    return repScores.reduce((sum, s) => {
        if (typeof s !== "number" || Number.isNaN(s)) return sum;
        return sum + Math.min(100,Math.max(0, s));
    }, 0);
}

export function isBossStage(stage) {
    return stage > 0 && stage % BOSS_EVERY === 0;
}

// Regola valida per una tappa: base (normale o boss) + eventuali eccezioni.
export function getStageRule(stage) {
  const base = isBossStage(stage) ? BOSS_RULE : STAGE_RULE;
  const rule = { ...base, ...(STAGE_OVERRIDES[stage] ?? {}) };

  // Tappe di squat con ripetizioni proprie: la soglia è una quota del punteggio massimo,
  // a meno che STAGE_OVERRIDES non la fissi a mano.
  if (EXERCISE_REPS[stage] && STAGE_OVERRIDES[stage]?.minScore === undefined) {
    rule.minScore = Math.round(EXERCISE_REPS[stage] * 100 * EXERCISE_PASS_RATIO);
  }
  return rule;
}

export function isStagePassed(stage, score) {
    return score >= getStageRule(stage).minScore;
}

//Monete proporzionali al punteggio, zero sotto la soglia minima.
export function coinsForStage(stage, score) {
    if (!isStagePassed(stage, score)) return 0;
    return Math.floor ((score * getStageRule(stage).coinsPer100Points) / 100);
}

export function xpForScore(score) {
    return Math.floor((score * XP_PER_100_POINTS) / 100);
}

//Livello più alto le cui soglie di XP sono state raggiunte.

export function levelFromXp(xp) {
    let level = 1;
    XP_THRESHOLDS.forEach((threshold, i) => {
        if (xp >= threshold) level = i + 1;
    });
    return level;
}

//Utile per una barra di avanzamento: XP fatti nel livello e XP che servono per il prossimo.
export function xpProgress(xp) {
    const level = levelFromXp(xp);
    if (level === MAX_LEVEL) return { level, xpInLevel: 0, xpNeeded: null };
    const start = XP_THRESHOLDS [level - 1];
    const next = XP_THRESHOLDS [level];
        return { level, xpInLevel: xp - start, xpNeeded: next - start };
}

export function coinsForQuiz(correctAnswers) {
    return Math.max(0, Math.floor(correctAnswers)) * QUIZ_COINS_PER_CORRECT;
}
