import { damageForRep, damageForAnswer, createBoss, bossNameForStage } from "../js/boss/boss.js";
import { completeBossStage } from "../js/game/engine.js";
import { drawPrepared } from "../js/quiz/bank.js";
import { getState, updateState, resetState } from "../js/storage.js";
import { BOSS_CONFIG, BOSS_NAMES } from "../js/config/boss.js";
import { BOSS_EVERY } from "../js/config/game.js";
import { bossHpFor } from "../js/boss/boss.js";
import { BOSS_REPS } from "../js/config/stages.js";

let ok = 0, ko = 0;
function test(name, fn) {
  try { fn(); console.log("%c✔ " + name, "color: green"); ok++; }
  catch (e) { console.error("✘ " + name + " → " + e.message); ko++; }
}
function equal(a, b) { if (a !== b) throw new Error(`atteso ${b}, ottenuto ${a}`); }

// Lancio: (await import("./tests/boss.test.js")).run()
export function run() {
  test("damageForRep: proporzionale al punteggio e limitato a 0-100", () => {
    equal(damageForRep(100), 10);
    equal(damageForRep(85), 9);   // 8,5 arrotondato
    equal(damageForRep(50), 5);
    equal(damageForRep(40), 4);
    equal(damageForRep(0), 0);
    equal(damageForRep(150), 10);
    equal(damageForRep(-20), 0);
  });

  test("damageForAnswer: danno solo se corretta", () => {
    equal(damageForAnswer(true), BOSS_CONFIG.damagePerCorrect);
    equal(damageForAnswer(false), 0);
  });

  test("createBoss: i PV scendono, mai sotto zero; sconfitto a zero (RF-16)", () => {
    const b = createBoss(20);
    equal(b.getMaxHp(), 20);
    equal(b.hit(5), 15);
    equal(b.hit(-10), 15);          // danni negativi ignorati
    equal(b.isDefeated(), false);
    equal(b.hit(14), 1);
    equal(b.isDefeated(), false);
    equal(b.hit(100), 0);           // non scende sotto zero
    equal(b.isDefeated(), true);
  });

  test("il boss è battibile con la configurazione attuale (per ogni boss)", () => {
    for (const reps of Object.values(BOSS_REPS)) {
      const maxDamage = reps * damageForRep(100) + BOSS_CONFIG.quizQuestions * damageForAnswer(true);
      equal(bossHpFor(reps) <= maxDamage, true);
    }
  });

  test("scenario: 6 squat perfetti non bastano, poi 2 risposte giuste sì (70 PV)", () => {
    const b = createBoss(bossHpFor(BOSS_CONFIG.squatReps));
    for (let i = 0; i < BOSS_CONFIG.squatReps; i++) b.hit(damageForRep(100));
    equal(b.getHp(), 10);
    equal(b.isDefeated(), false);
    b.hit(damageForAnswer(true));
    equal(b.isDefeated(), false);   // restano 2 PV
    b.hit(damageForAnswer(true));
    equal(b.isDefeated(), true);
  });

  test("nome del boss in base alla tappa", () => {
    equal(bossNameForStage(BOSS_EVERY), BOSS_NAMES[0]);
    equal(bossNameForStage(BOSS_EVERY * 2), BOSS_NAMES[1]);
    equal(bossNameForStage(BOSS_EVERY * (BOSS_NAMES.length + 1)), BOSS_NAMES[0]); // ricomincia dal primo
  });

  test("completeBossStage: boss sconfitto → superata, monete e XP con bonus, sblocco", () => {
    const backup = { ...getState() };
    try {
      resetState();
      const r = completeBossStage(5, { defeated: true, repScores: Array(6).fill(100), correct: 3 });
      equal(r.passed, true);
      equal(r.coins, 3 * 5 + BOSS_CONFIG.victoryCoins);       // 65
      equal(r.xpGained, 90 + BOSS_CONFIG.victoryXp);          // (600+300)/10 + 50 = 140
      equal(r.level, 2);
      equal(r.leveledUp, true);
      equal(r.unlockedStage, 6);
    } finally {
      resetState();
      updateState(backup); // ripristina i tuoi dati
    }
  });

  test("completeBossStage: boss non sconfitto → nessuno sblocco né bonus", () => {
    const backup = { ...getState() };
    try {
      resetState();
      const r = completeBossStage(5, { defeated: false, repScores: [50, 50], correct: 1 });
      equal(r.passed, false);
      equal(r.coins, 5);          // solo la risposta corretta
      equal(r.xpGained, 20);      // (100+100)/10, senza bonus
      equal(r.unlockedStage, 1);
    } finally {
      resetState();
      updateState(backup);
    }
  });

  test("selettore condiviso: domande diverse in ogni serie e nessuna ripetizione tra serie consecutive", () => {
    let lastOfPrevious = null;
    for (let i = 0; i < 100; i++) {
      const drawn = drawPrepared(5);
      equal(drawn.length, 5);
      equal(new Set(drawn.map((q) => q.id)).size, 5);
      equal(drawn[0].options.filter((o) => o.isCorrect).length, 1);
      if (drawn[0].id === lastOfPrevious) throw new Error(`ripetuta tra una serie e l'altra (serie ${i})`);
      lastOfPrevious = drawn[4].id;
    }
  });

  console.log(`%cRisultato: ${ok} ok, ${ko} falliti`, `font-weight:bold; color:${ko ? "red" : "green"}`);
  ok = 0; ko = 0;
}