import { html } from "../utils/dom.js";
import { getState } from "../storage.js";
import { navigate } from "../router.js";
import { stageType } from "../game/path.js";
import { PATH_LENGTH } from "../config/game.js";
import { renderExercise } from "./exercise.js";
import { renderQuiz } from "./quiz.js";
import { renderBoss } from "./boss.js";

// Smista la tappa scelta sulla mappa verso la schermata giusta.
export function renderStage(stageParam) {
  const stage = Number(stageParam);
  const { unlockedStage } = getState();

  // Tappa non valida o ancora bloccata: si torna alla mappa.
  if (!Number.isInteger(stage) || stage < 1 || stage > PATH_LENGTH || stage > unlockedStage) {
    navigate("home");
    return html(`<section class="screen"></section>`);
  }

  const type = stageType(stage);
  if (type === "exercise") return renderExercise(stage); // Step 7
  if (type === "quiz") return renderQuiz(stage);          // Step 8
  return renderBoss(stage);                                // Step 9
}