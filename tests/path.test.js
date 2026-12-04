
import { stageType, stageStatus, buildPath } from "../js/game/path.js";
import { PATH_LENGTH, BOSS_EVERY } from "../js/config/game.js";


let ok = 0, ko = 0;
function test(name, fn) {
    try { fn(); console.log("%c✔ " + name, "color: green"); ok++; }
        catch(e) { console.error( "✘ " + name + " → " + e.message); ko++; }
    }
    function equal(a,b) { if (a !== b) throw new Error(`atteso ${b}, ottenuto ${a}`); }
    export function run() {
        test("tipi: esercizio, quiz e boss", () => {
            equal(stageType(1), "exercise");
            equal(stageType(2), "quiz");
            equal(stageType(BOSS_EVERY), "boss");
        });
        test("stati rispetto alla tappa sbloccata", () => {
            equal(stageStatus(1, 3), "completed");
            equal(stageStatus(3, 3), "current");
            equal(stageStatus(4, 3), "locked");
        });
        test("percorso iniziale: 1 corrente, le altre bloccate", () => {
            const p = buildPath(1);
            equal(p.length, PATH_LENGTH);
            equal(p[0].status, "current");
            equal(p.slice(1).every((n) => n.status === "locked"), true);
        });
        test("percorso alla tappa 4: 3 completate, 1 corrente", () => {
            const p = buildPath(4);
            equal(p.filter((n) => n.status === "completed").length, 3);
            equal(p[3].status, "current");
        });
        test("percorso finito: tutte completate", () => {
            equal(buildPath(PATH_LENGTH + 1).every((n) => n.status === "completed"), true);
        });
        console.log(`%cRisultato: ${ok} ok, ${ko} falliti`, `font-weight: bold; color: ${ko ? "red" : "green"}`);
        ok = 0; ko = 0;
    }