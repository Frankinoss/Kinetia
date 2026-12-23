import { isBossStage } from "./rules.js";
import { EXERCISE_REPS, BOSS_REPS } from "../config/stages.js";
import { SESSION_CONFIG } from "../config/session.js";
import { BOSS_CONFIG } from "../config/boss.js";

// Numero di squat della tappa, in base alla configurazione.
export function squatRepsForStage(stage) {
  if (isBossStage(stage)) return BOSS_REPS[stage] ?? BOSS_CONFIG.squatReps;
  return EXERCISE_REPS[stage] ?? SESSION_CONFIG.targetReps;
}