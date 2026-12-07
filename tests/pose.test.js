import { isReliable, filterReliable, LANDMARK, BODY_CONNECTIONS } from "../js/pose/landmarks.js";
import { computeFps } from "../js/pose/fps.js";

let ok = 0, ko = 0;
function test(name, fn) {
  try { fn(); console.log("%c✔ " + name, "color: green"); ok++; }
  catch (e) { console.error("✘ " + name + " → " + e.message); ko++; }
}
function equal(a, b) { if (a !== b) throw new Error(`atteso ${b}, ottenuto ${a}`); }

// Lancio: (await import("./tests/pose.test.js")).run()
export function run() {
  test("isReliable: la soglia 0,5 è inclusa", () => {
    equal(isReliable({ visibility: 0.5 }, 0.5), true);
    equal(isReliable({ visibility: 0.49 }, 0.5), false);
    equal(isReliable({ visibility: 0.9 }, 0.5), true);
  });

  test("isReliable: punti mancanti o senza visibility sono esclusi", () => {
    equal(isReliable(undefined, 0.5), false);
    equal(isReliable(null, 0.5), false);
    equal(isReliable({ x: 0.1 }, 0.5), false);
  });

  test("filterReliable mantiene le posizioni e mette null sui punti deboli", () => {
    const a = { visibility: 0.9 }, b = { visibility: 0.2 }, c = { visibility: 0.5 };
    const r = filterReliable([a, b, c], 0.5);
    equal(r.length, 3);
    equal(r[0], a);
    equal(r[1], null);
    equal(r[2], c);
  });

  test("indici dei punti (anca, ginocchio, caviglia) e segmenti validi", () => {
    equal(LANDMARK.LEFT_HIP, 23);
    equal(LANDMARK.LEFT_KNEE, 25);
    equal(LANDMARK.RIGHT_ANKLE, 28);
    equal(BODY_CONNECTIONS.every(([a, b]) => a >= 0 && b <= 32), true);
  });

  test("computeFps", () => {
    equal(computeFps([]), 0);
    equal(computeFps([100]), 0);
    equal(computeFps([0, 100, 200, 300]), 10); // 3 intervalli in 300 ms = 10 fps
    equal(computeFps([5, 5]), 0);              // tempo zero: niente divisione per zero
  });

  console.log(`%cRisultato: ${ok} ok, ${ko} falliti`, `font-weight:bold; color:${ko ? "red" : "green"}`);
  ok = 0; ko = 0;
}