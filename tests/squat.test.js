import { angleAt } from "../js/squat/geometry.js";
import { scoreRep } from "../js/squat/scoring.js";
import { checkSquatVisibility } from "../js/squat/visibility.js";
import { createSquatAnalyzer } from "../js/squat/analyzer.js";
import { SQUAT_CONFIG } from "../js/config/squat.js";

let ok = 0, ko = 0;
function test(name, fn) {
  try { fn(); console.log("%c✔ " + name, "color: green"); ok++; }
  catch (e) { console.error("✘ " + name + " → " + e.message); ko++; }
}
function equal(a, b) { if (a !== b) throw new Error(`atteso ${b}, ottenuto ${a}`); }
function near(a, b, tol = 0.01) { if (Math.abs(a - b) > tol) throw new Error(`atteso ~${b}, ottenuto ${a}`); }

const INDEX = { left: [23, 25, 27], right: [24, 26, 28] }; // anca, ginocchio, caviglia

// Costruisce 33 punti con le gambe indicate, con il ginocchio all'angolo dato (in gradi).
function legFrame(angle, sides = ["left"], visibility = 0.9) {
  const f = new Array(33).fill(null);
  const rad = (angle * Math.PI) / 180;
  for (const side of sides) {
    const [hip, knee, ankle] = INDEX[side];
    f[knee] = { x: 0.5, y: 0.6, visibility };
    f[ankle] = { x: 0.5, y: 0.8, visibility };                                  // sotto il ginocchio
    f[hip] = { x: 0.5 + 0.2 * Math.sin(rad), y: 0.6 + 0.2 * Math.cos(rad), visibility };
  }
  return f;
}

// Fa girare l'analizzatore su una sequenza di angoli (null = nessun punto visibile).
function runSequence(analyzer, angles) {
  const completed = [];
  let last = null;
  for (const a of angles) {
    last = analyzer.update(a === null ? null : legFrame(a));
    if (last.repCompleted) completed.push(last.repCompleted);
  }
  return { completed, last };
}

const NO_FILTER = { ...SQUAT_CONFIG, smoothing: 1 }; // senza filtro, per risultati prevedibili
const FULL = [175, 160, 150, 140, 120, 100, 90, 100, 120, 140, 160, 170, 175];

// Lancio: (await import("./tests/squat.test.js")).run()
export function run() {
  test("angleAt: 90°, 180°, 45° e correzione delle proporzioni", () => {
    near(angleAt({ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 }), 90);
    near(angleAt({ x: 0, y: -1 }, { x: 0, y: 0 }, { x: 0, y: 1 }), 180);
    near(angleAt({ x: 0.5, y: 0.5 }, { x: 0, y: 0 }, { x: 0, y: 1 }), 45);
    near(angleAt({ x: 0.5, y: 0.5 }, { x: 0, y: 0 }, { x: 0, y: 1 }, 2), 63.43); // aspect 2
  });

  test("scoreRep: dentro l'intervallo 100, poi cala con la distanza", () => {
    equal(scoreRep(90, SQUAT_CONFIG), 100);
    equal(scoreRep(100, SQUAT_CONFIG), 100);
    equal(scoreRep(70, SQUAT_CONFIG), 100);
    equal(scoreRep(115, SQUAT_CONFIG), 70);
    equal(scoreRep(130, SQUAT_CONFIG), 40);
    equal(scoreRep(40, SQUAT_CONFIG), 40);   // troppo profonda: distanza 30 dal limite 70
    equal(scoreRep(150, SQUAT_CONFIG), 0);
    equal(scoreRep(200, SQUAT_CONFIG), 0);
  });

  test("visibilità: punti completi, mancanti, assenti, lato preferito", () => {
    const full = checkSquatVisibility(legFrame(170));
    equal(full.ok, true);
    equal(full.side, "left");

    const noKnee = legFrame(170);
    noKnee[25] = null;
    const r = checkSquatVisibility(noKnee);
    equal(r.ok, false);
    equal(r.missing.join(","), "ginocchio");

    equal(checkSquatVisibility(null).missing.length, 3);

    const both = legFrame(170, ["left", "right"]);
    equal(checkSquatVisibility(both, "right").side, "right");
    equal(checkSquatVisibility(legFrame(170), "right").side, "left"); // il preferito non c'è: ripiega
  });

  test("squat completo: 1 ripetizione, minimo 90°, punteggio 100", () => {
    const { completed, last } = runSequence(createSquatAnalyzer(NO_FILTER), FULL);
    equal(completed.length, 1);
    equal(completed[0].minAngle, 90);
    equal(completed[0].score, 100);
    equal(last.reps, 1);
  });

  test("discesa parziale: conta ma con punteggio basso (< 50)", () => {
    const partial = [175, 150, 140, 130, 140, 150, 160, 170];
    const { completed } = runSequence(createSquatAnalyzer(NO_FILTER), partial);
    equal(completed.length, 1);
    equal(completed[0].minAngle, 130);
    equal(completed[0].score, 40);
  });

  test("oscillazioni leggere e angolo vicino alla soglia non contano", () => {
    const a = createSquatAnalyzer(NO_FILTER);
    equal(runSequence(a, [175, 148, 152, 160, 175]).last.reps, 0);        // scende solo a 148°
    equal(runSequence(a, [175, 155, 158, 155, 158, 175]).last.reps, 0);   // non scende sotto 150°
  });

  test("punti persi a lungo: ripetizione annullata; assenti: messaggio con i punti mancanti", () => {
    const a = createSquatAnalyzer(NO_FILTER);
    const lost = new Array(16).fill(null);
    const { last, completed } = runSequence(a, [175, 140, 100, ...lost, 175]);
    equal(completed.length, 0);
    equal(last.reps, 0);
    const r = a.update(null);
    equal(r.visible, false);
    equal(r.missing.length, 3);
  });

  test("filtro: con smoothing 0,4 l'angolo converge entro ~1,5° in 10 fotogrammi", () => {
    const a = createSquatAnalyzer(); // configurazione normale
    a.update(legFrame(175));
    let r;
    for (let i = 0; i < 10; i++) r = a.update(legFrame(100));
    near(r.angle, 100, 1.5);
  });

  test("due squat di fila: contatore e numero progressivo", () => {
    const { completed, last } = runSequence(createSquatAnalyzer(NO_FILTER), [...FULL, ...FULL]);
    equal(completed.length, 2);
    equal(completed[1].number, 2);
    equal(last.reps, 2);
  });

  console.log(`%cRisultato: ${ok} ok, ${ko} falliti`, `font-weight:bold; color:${ko ? "red" : "green"}`);
  ok = 0; ko = 0;
}