import {
  totalScore, isBossStage, coinsForStage, getStageRule, xpForScore,
  levelFromXp, xpProgress, coinsForQuiz, MAX_LEVEL,
} from "../js/game/rules.js";
import { completeStage, addQuizCoins } from "../js/game/engine.js";
import {getState, updateState, resetState} from "../js/storage.js";
import { BOSS_EVERY } from "../js/config/game.js";

let ok = 0, ko = 0;

function test(name, fn) {
  try {
    fn();
    console.log("%c✔ " + name, "color: green");
    ok++;
  } catch (e) {
    console.error("✘ " + name + " → " + e.message);
    ko++;
  }
}

function equal(actual, expected) {
    if (actual !== expected) throw new Error(`atteso${expected}, ottenuto ${actual}`);
}

function rulesTests() {
    test("totalScore somma i punteggi", () => equal(totalScore([80, 90, 100]), 270));
    test("totalScore limita a 0-100 e ignora i non numeri", () => equal(totalScore([120, -5, "x"]), 100));
    test ("totalScore di lista vuota è 0", () => equal(totalScore([]), 0));

    test("boss ogni BOSS_EVERY tappe", () => {
        equal(isBossStage(BOSS_EVERY), true);
        equal(isBossStage(BOSS_EVERY * 2), true);
        equal(isBossStage(BOSS_EVERY - 1), false);
        equal(isBossStage(0), false);
    });

    test("tappa normale: soglia 400, sotto soglia 0 monete", () => {
        equal(coinsForStage(3, 399), 0);
        equal(coinsForStage(3, 400), 20);
        equal(coinsForStage(3, 1000), 50);
    });

    test("eccezione sulla tappa 2: soglia 450", () => {
        equal(coinsForStage(2, 449), 0);
        equal(coinsForStage(2, 450), 22);
    });

    test("tappa boss: soglia 600, 10 monete ogni 100 punti", () => {
        equal(coinsForStage(BOSS_EVERY, 599), 0);
        equal(coinsForStage(BOSS_EVERY, 600), 60);
        equal(coinsForStage(BOSS_EVERY, 1000), 100);
    });

    test("xpForScore", () => {
        equal(xpForScore(1000), 100);
        equal(xpForScore(30), 3);
    });

    test("levelFromXp rispetta le soglie", () => {
        equal(levelFromXp(0), 1);
        equal(levelFromXp(99), 1);
        equal(levelFromXp(100), 2);
        equal(levelFromXp(249), 2);
        equal(levelFromXp(250), 3);
        equal(levelFromXp(9999999), MAX_LEVEL);
    });

    test("xpProgress a metà del livello 2", () => {
        const p = xpProgress(150);
        equal(p.level, 2);
        equal(p.xpInLevel, 50);
        equal(p.xpNeeded, 150);
    });

    test("coinsForQuiz", () => {
        equal(coinsForQuiz(3), 15);
        equal(coinsForQuiz(0), 0);
    });
}; 


function engineTests() {
    resetState();
    const perfect = Array(10).fill(100);


    test("tappa 1 perfetta: monete 50, 100 XP, livello 2, tappa 2 sbloccata", () => {
        const r = completeStage(1, perfect);
        equal(r.score, 1000);
        equal(r.passed, true);
        equal(r.coins, 50);
        equal(r.xpGained, 100);
        equal(r.level, 2);
        equal(r.leveledUp, true);
        equal(r.unlockedStage, 2);
        equal(getState().coins, 50);
    });


    test("tappa 2 fallita: 0 monete, XP sì, nessuno sblocco", () => {
        const r = completeStage(2, [10, 10, 10]);
    equal(r.passed, false);
    equal(r.coins, 0);
    equal(r.xpGained, 3);
    equal(r.unlockedStage, 2);
    });

    test("rifare la tappa 1 non fa tornare indietro lo sblocco", () => {
        equal(completeStage(1, []).unlockedStage, 2);
    });

    test("quiz: 4 risposte corrette = 20 monete", () => {
        equal(addQuizCoins(4), 20);
        equal(getState().coins, 70);
    });

    test("stato finale coerente", () => {
        equal(getState().xp, 103);
        equal(getState().level, 2);
    });
}


//Lancio: (await import("./tests/game.test.js")).run()
export function run() {
    const backup = { ...getState() }; //copia dei tuoi dati reali
    try {
        rulesTests();
        engineTests();
    } finally {
        resetState();
        updateState(backup); //ripristina i tuoi dati
    }
     console.log(`%cRisultato: ${ok} ok, ${ko} falliti`, `font-weight:bold; color:${ko ? "red" : "green"}`);
     ok = 0;
     ko = 0;
}