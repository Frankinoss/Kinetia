import { contrastRatio } from "../js/dev/audit.js";
import { createFpsStats } from "../js/pose/fps.js";
import { checkCounting, checkScoring } from "../js/dev/acceptance.js";
import { scoreRep } from "../js/squat/scoring.js";
import { SQUAT_CONFIG } from "../js/config/squat.js";

let ok = 0, ko = 0;
function test(name, fn) {
  try { fn(); console.log("%c✔ " + name, "color: green"); ok++; }
  catch (e) { console.error("✘ " + name + " → " + e.message); ko++; }
}
function equal(a, b) { if (a !== b) throw new Error(`atteso ${b}, ottenuto ${a}`); }
function near(a, b, tol = 0.02) { if (Math.abs(a - b) > tol) throw new Error(`atteso ~${b}, ottenuto ${a}`); }

// Lancio: (await import("./tests/release.test.js")).run()
export function run() {
  test("contrastRatio: valori noti (nero/bianco 21, #767676 su bianco 4,54, identici 1)", () => {
    near(contrastRatio([0, 0, 0], [255, 255, 255]), 21);
    near(contrastRatio([118, 118, 118], [255, 255, 255]), 4.54);
    near(contrastRatio([200, 10, 10], [200, 10, 10]), 1);
    near(contrastRatio([255, 255, 255], [0, 0, 0]), 21); // l'ordine non conta
  });

  test("createFpsStats: ignora il riscaldamento, poi minimo e media", () => {
    const s = createFpsStats(2);
    equal(s.add(5).min, null);      // fotogramma 1: ignorato
    equal(s.add(5).min, null);      // fotogramma 2: ignorato
    let r = s.add(20);
    equal(r.min, 20);
    equal(r.average, 20);
    r = s.add(10);
    equal(r.min, 10);
    equal(r.average, 15);
    equal(r.samples, 2);
  });

  test("checkCounting (RNF-04): 8 su 10 passa, 7 no, più di 10 (falsi positivi) no", () => {
    equal(checkCounting(10).passed, true);
    equal(checkCounting(8).passed, true);
    equal(checkCounting(7).passed, false);
    equal(checkCounting(12).passed, false);
    equal(checkCounting(12).extra, 2);
  });

  test("checkScoring (RNF-05): soglie 70 (inclusa) e 50 (esclusa), servono 8 su 10", () => {
    const full = (n) => [...Array(n).fill(70), ...Array(10 - n).fill(69)];
    const partial = (n) => [...Array(n).fill(49), ...Array(10 - n).fill(50)];
    equal(checkScoring(full(8), partial(8)).passed, true);
    equal(checkScoring(full(7), partial(8)).passed, false);
    equal(checkScoring(full(8), partial(7)).passed, false);
    equal(checkScoring(full(10), partial(10)).fullOk, 10);
  });

  test("configurazione attuale: squat completo (≤115°) ≥ 70, parziale (≥126°) < 50", () => {
    equal(scoreRep(115, SQUAT_CONFIG) >= 70, true);
    equal(scoreRep(100, SQUAT_CONFIG) >= 70, true);
    equal(scoreRep(126, SQUAT_CONFIG) < 50, true);
    equal(scoreRep(140, SQUAT_CONFIG) < 50, true);
  });

  console.log(`%cRisultato: ${ok} ok, ${ko} falliti`, `font-weight:bold; color:${ko ? "red" : "green"}`);
  ok = 0; ko = 0;
}