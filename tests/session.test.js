import { feedbackForRep } from "../js/session/feedback.js";
import { createSession, summarize } from "../js/session/session.js";
import { createSquatAnalyzer } from "../js/squat/analyzer.js";
import { completeStage } from "../js/game/engine.js";
import { getState, updateState, resetState } from "../js/storage.js";
import { FEEDBACK_BANDS, FEEDBACK_TOO_DEEP } from "../js/config/session.js";
import { SQUAT_CONFIG } from "../js/config/squat.js";

let ok = 0, ko = 0;
function test(name, fn) {
  try { fn(); console.log("%c✔ " + name, "color: green"); ok++; }
  catch (e) { console.error("✘ " + name + " → " + e.message); ko++; }
}
function equal(a, b) { if (a !== b) throw new Error(`atteso ${b}, ottenuto ${a}`); }

// Stessi aiuti di squat.test.js: fotogrammi finti con la gamba all'angolo indicato.
function legFrame(angle) {
  const f = new Array(33).fill(null);
  const rad = (angle * Math.PI) / 180;
  f[25] = { x: 0.5, y: 0.6, visibility: 0.9 };
  f[27] = { x: 0.5, y: 0.8, visibility: 0.9 };
  f[23] = { x: 0.5 + 0.2 * Math.sin(rad), y: 0.6 + 0.2 * Math.cos(rad), visibility: 0.9 };
  return f;
}
const NO_FILTER = { ...SQUAT_CONFIG, smoothing: 1 };
const FULL = [175, 160, 150, 140, 120, 100, 90, 100, 120, 140, 160, 170, 175];
const PARTIAL = [175, 150, 140, 130, 140, 150, 160, 170];

// Simula una sessione: analizzatore → sessione, come in exercise.js.
function runSession(angles, targetReps) {
  const analyzer = createSquatAnalyzer(NO_FILTER);
  const session = createSession({ targetReps });
  for (const a of angles) {
    const r = analyzer.update(legFrame(a));
    if (r.repCompleted) session.addRep(r.repCompleted.score);
  }
  return session;
}

// Lancio: (await import("./tests/session.test.js")).run()
export function run() {
  test("messaggi: almeno 3 e scelta in base al punteggio (soglie 80, 50)", () => {
    equal(FEEDBACK_BANDS.length >= 3, true);
    equal(feedbackForRep({ score: 100, minAngle: 90 }), FEEDBACK_BANDS[0].text);
    equal(feedbackForRep({ score: 80, minAngle: 90 }), FEEDBACK_BANDS[0].text);
    equal(feedbackForRep({ score: 79, minAngle: 110 }), FEEDBACK_BANDS[1].text);
    equal(feedbackForRep({ score: 50, minAngle: 120 }), FEEDBACK_BANDS[1].text);
    equal(feedbackForRep({ score: 49, minAngle: 130 }), FEEDBACK_BANDS[2].text);
    equal(feedbackForRep({ score: 0, minAngle: 160 }), FEEDBACK_BANDS[2].text);
  });

  test("messaggio 'troppo profondo' solo con punteggio non alto e angolo sotto il target", () => {
    equal(feedbackForRep({ score: 60, minAngle: 50 }), FEEDBACK_TOO_DEEP);
    equal(feedbackForRep({ score: 100, minAngle: 90 }) === FEEDBACK_TOO_DEEP, false);
    equal(feedbackForRep({ score: 40, minAngle: 130 }) === FEEDBACK_TOO_DEEP, false);
  });

  test("summarize: lista vuota, media e arrotondamento", () => {
    equal(summarize([]).reps, 0);
    equal(summarize([]).average, 0);
    equal(summarize([100, 50, 75]).average, 75);
    equal(summarize([90, 81]).average, 86); // 85,5 arrotondato
  });

  test("sessione: segnala il traguardo e ignora le ripetizioni oltre l'obiettivo", () => {
    const s = createSession({ targetReps: 3 });
    equal(s.addRep(90), false);
    equal(s.addRep(80), false);
    equal(s.addRep(70), true);
    equal(s.addRep(60), true);   // oltre l'obiettivo: resta vero ma non si aggiunge
    equal(s.getReps(), 3);
    s.getScores().push(999);     // modificare la copia non cambia la sessione
    equal(s.getReps(), 3);
  });

  test("percorso completo: 10 squat profondi → 10 ripetizioni, media 100", () => {
    const s = runSession(Array(10).fill(FULL).flat(), 10);
    equal(s.getReps(), 10);
    equal(summarize(s.getScores()).average, 100);
  });

  test("percorso parziale: 3 discese parziali → media 40", () => {
    const s = runSession(Array(3).fill(PARTIAL).flat(), 10);
    equal(s.getReps(), 3);
    equal(summarize(s.getScores()).average, 40);
  });

  test("integrazione con il motore: 10 squat perfetti → superata, 50 monete, 100 XP", () => {
    const backup = { ...getState() };
    try {
      resetState();
      const s = runSession(Array(10).fill(FULL).flat(), 10);
      const r = completeStage(1, s.getScores());
      equal(r.passed, true);
      equal(r.coins, 50);
      equal(r.xpGained, 100);
      equal(getState().unlockedStage, 2);
    } finally {
      resetState();
      updateState(backup); // ripristina i tuoi dati
    }
  });

  console.log(`%cRisultato: ${ok} ok, ${ko} falliti`, `font-weight:bold; color:${ko ? "red" : "green"}`);
  ok = 0; ko = 0;
}
