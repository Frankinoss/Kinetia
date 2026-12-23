import { squatRepsForStage } from "../js/game/stageReps.js";
import { getStageRule, isStagePassed, coinsForStage } from "../js/game/rules.js";
import { stageType } from "../js/game/path.js";
import { bossHpFor } from "../js/boss/boss.js";
import { completeStage } from "../js/game/engine.js";
import { getState, updateState, resetState } from "../js/storage.js";
import { EXERCISE_REPS, BOSS_REPS, EXERCISE_PASS_RATIO } from "../js/config/stages.js";
import { BOSS_CONFIG } from "../js/config/boss.js";
import { SESSION_CONFIG } from "../js/config/session.js";

let ok = 0, ko = 0;
function test(name, fn) {
  try { fn(); console.log("%c✔ " + name, "color: green"); ok++; }
  catch (e) { console.error("✘ " + name + " → " + e.message); ko++; }
}
function equal(a, b) { if (a !== b) throw new Error(`atteso ${b}, ottenuto ${a}`); }

// Lancio: (await import("./tests/stages.test.js")).run()
export function run() {
  test("ripetizioni per tappa e valori di riserva", () => {
    equal(squatRepsForStage(1), 5);
    equal(squatRepsForStage(3), 10);
    equal(squatRepsForStage(7), 12);
    equal(squatRepsForStage(9), 15);
    equal(squatRepsForStage(5), 15);   // boss
    equal(squatRepsForStage(10), 20);  // boss
    equal(squatRepsForStage(13), SESSION_CONFIG.targetReps);  // esercizio non elencato
    equal(squatRepsForStage(15), BOSS_CONFIG.squatReps);      // boss non elencato
  });

  test("soglia per superare la tappa scalata sulle ripetizioni (40%)", () => {
    equal(getStageRule(1).minScore, 200);
    equal(getStageRule(3).minScore, 400); 
    equal(getStageRule(7).minScore, 480);
    equal(getStageRule(9).minScore, 600);
    equal(getStageRule(2).minScore, 450); // l'eccezione fissata a mano resta valida
  });

  test("per ogni tappa configurata: la quota giusta passa, un punto in meno no", () => {
    for (const [stage, reps] of Object.entries(EXERCISE_REPS)) {
      const min = Math.round(reps * 100 * EXERCISE_PASS_RATIO);
      equal(isStagePassed(Number(stage), min), true);
      equal(isStagePassed(Number(stage), min - 1), false);
    }
  });

  test("le monete restano proporzionali al punteggio e crescono con le ripetizioni", () => {
    equal(coinsForStage(1, 199), 0);
    equal(coinsForStage(1, 200), 10);
    equal(coinsForStage(1, 500), 25);   // 5 squat perfetti
    equal(coinsForStage(9, 1500), 75);  // 15 squat perfetti
  });

  test("configurazione coerente: le ripetizioni sono su tappe del tipo giusto", () => {
    for (const stage of Object.keys(EXERCISE_REPS)) equal(stageType(Number(stage)), "exercise");
    for (const stage of Object.keys(BOSS_REPS)) equal(stageType(Number(stage)), "boss");
  });

  test("punti vita del boss in base agli squat", () => {
    equal(bossHpFor(6), 70);
    equal(bossHpFor(15), 133);
    equal(bossHpFor(20), 168);
    equal(bossHpFor(20) > bossHpFor(15), true);
  });

  test("integrazione: tappa 1 con 5 squat da 80 superata, con 5 squat da 30 no", () => {
    const backup = { ...getState() };
    try {
      resetState();
      let r = completeStage(1, Array(5).fill(80)); // 400 ≥ 200
      equal(r.passed, true);
      equal(r.coins, 20);
      equal(r.xpGained, 40);
      equal(r.unlockedStage, 2);
      r = completeStage(1, Array(5).fill(30));     // 150 < 200
      equal(r.passed, false);
      equal(r.coins, 0);
      equal(r.unlockedStage, 2);                   // nessun passo indietro
    } finally {
      resetState();
      updateState(backup); // ripristina i tuoi dati
    }
  });

  console.log(`%cRisultato: ${ok} ok, ${ko} falliti`, `font-weight:bold; color:${ko ? "red" : "green"}`);
  ok = 0; ko = 0;
}