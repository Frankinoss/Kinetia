import {
  shuffle, prepareQuestion, createQuestionPicker, drawQuestions, validateQuestions,
} from "../js/quiz/logic.js";
import { QUIZ_QUESTIONS, QUIZ_SOURCES } from "../js/config/quizQuestions.js";
import { completeQuizStage } from "../js/game/engine.js";
import { getState, updateState, resetState } from "../js/storage.js";

let ok = 0, ko = 0;
function test(name, fn) {
  try { fn(); console.log("%c✔ " + name, "color: green"); ok++; }
  catch (e) { console.error("✘ " + name + " → " + e.message); ko++; }
}
function equal(a, b) { if (a !== b) throw new Error(`atteso ${b}, ottenuto ${a}`); }

// Generatore di numeri "casuali" ripetibili (mulberry32): a parità di seme dà sempre la stessa sequenza.
function seeded(seed) {
  return function () {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Lancio: (await import("./tests/quiz.test.js")).run()
export function run() {
  test("la banca dati è valida e ha almeno 15 domande (RF-20, RF-23, RF-24)", () => {
    const problems = validateQuestions(QUIZ_QUESTIONS, QUIZ_SOURCES);
    if (problems.length) throw new Error(problems.join(" | "));
    equal(QUIZ_QUESTIONS.length >= 15, true);
  });

  test("il controllo dati segnala i problemi", () => {
    const good = Array.from({ length: 15 }, (_, i) => ({
      id: "q" + i, text: "Domanda " + i, options: ["a", "b", "c", "d"], explanation: "Spiegazione", source: "oms",
    }));
    equal(validateQuestions(good, { oms: {} }).length, 0);
    equal(validateQuestions(good.slice(0, 14), { oms: {} }).length > 0, true);        // meno di 15
    equal(validateQuestions([...good.slice(0, 14), { ...good[0] }], { oms: {} }).length > 0, true); // id duplicato
    const bad = [{ id: "x", text: "", options: ["s", "s"], explanation: "", source: "zzz" }];
    equal(validateQuestions(bad, { oms: {} }, 1).length >= 4, true); // testo, opzioni, spiegazione, fonte
  });

  test("shuffle: stessi elementi e l'originale non cambia", () => {
    const original = [1, 2, 3, 4, 5, 6];
    const mixed = shuffle(original, seeded(5));
    equal(mixed.length, 6);
    equal([...mixed].sort().join(","), "1,2,3,4,5,6");
    equal(original.join(","), "1,2,3,4,5,6");
  });

  test("prepareQuestion: una sola risposta corretta, ed è quella giusta (RF-20)", () => {
    for (const q of QUIZ_QUESTIONS) {
      const p = prepareQuestion(q, seeded(1));
      equal(p.options.length, q.options.length);
      const right = p.options.filter((o) => o.isCorrect);
      equal(right.length, 1);
      equal(right[0].text, q.options[0]);
    }
  });

  test("il selettore pesca ogni domanda una volta per giro", () => {
    const n = QUIZ_QUESTIONS.length;
    const picker = createQuestionPicker(QUIZ_QUESTIONS, seeded(7));
    const ids = Array.from({ length: n }, () => picker.next().id);
    equal(new Set(ids).size, n);
  });

  test("mai la stessa domanda due volte di fila, anche al cambio di giro (RF-23)", () => {
    const picker = createQuestionPicker(QUIZ_QUESTIONS, seeded(42));
    let prev = null;
    for (let i = 0; i < 500; i++) {
      const id = picker.next().id;
      if (id === prev) throw new Error(`ripetuta ${id} alla pescata ${i}`);
      prev = id;
    }
  });

  test("regola valida anche con un generatore sfavorevole (sempre 0)", () => {
    const picker = createQuestionPicker(QUIZ_QUESTIONS, () => 0);
    let prev = null;
    for (let i = 0; i < 200; i++) {
      const id = picker.next().id;
      if (id === prev) throw new Error(`ripetuta ${id} alla pescata ${i}`);
      prev = id;
    }
  });

  test("drawQuestions: domande diverse, nessuna ripetizione tra tappe consecutive", () => {
    const picker = createQuestionPicker(QUIZ_QUESTIONS, seeded(3));
    let lastOfPrevious = null;
    for (let stage = 0; stage < 200; stage++) {
      const drawn = drawQuestions(picker, 5, QUIZ_QUESTIONS.length);
      equal(drawn.length, 5);
      equal(new Set(drawn.map((q) => q.id)).size, 5);
      if (drawn[0].id === lastOfPrevious) throw new Error(`ripetuta tra tappe, tappa ${stage}`);
      lastOfPrevious = drawn[4].id;
    }
    // Se ne chiedo più di quelle disponibili, si ferma al totale.
    equal(drawQuestions(createQuestionPicker(QUIZ_QUESTIONS, seeded(9)), 100, QUIZ_QUESTIONS.length).length, QUIZ_QUESTIONS.length);
  });

  test("completeQuizStage: monete per risposta corretta, soglia 3/5, XP e sblocco (RF-22)", () => {
    const backup = { ...getState() };
    try {
      resetState();
      let r = completeQuizStage(1, 4, 5);             // 4 corrette: superata
      equal(r.passed, true);
      equal(r.coins, 20);
      equal(r.xpGained, 40);
      equal(r.unlockedStage, 2);

      r = completeQuizStage(1, 2, 5);                 // 2 corrette: non superata, ma monete per le 2 giuste
      equal(r.passed, false);
      equal(r.coins, 10);
      equal(r.xpGained, 20);
      equal(r.unlockedStage, 2);                      // nessun nuovo sblocco, nessun passo indietro

      r = completeQuizStage(2, 5, 5);                 // 5 su 5: livello su (XP totali 110)
      equal(r.coins, 25);
      equal(r.level, 2);
      equal(r.leveledUp, true);
      equal(r.unlockedStage, 3);
      equal(getState().coins, 55);
    } finally {
      resetState();
      updateState(backup); // ripristina i tuoi dati
    }
  });

  console.log(`%cRisultato: ${ok} ok, ${ko} falliti`, `font-weight:bold; color:${ko ? "red" : "green"}`);
  ok = 0; ko = 0;
}