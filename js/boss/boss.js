import { BOSS_CONFIG, BOSS_NAMES } from "../config/boss.js";
 import { BOSS_EVERY } from "../config/game.js";

 // Danno di una ripetizione, proporzionale al punteggio di qualità (0-100).
 export function damageForRep(score, cfg = BOSS_CONFIG) {
    const s = Math.max(0, Math.min(100, score));
    return Math.round((s * cfg.damagePer100Points) / 100);
 }

 // Danno di una risposta del quiz: solo se corretta.
 export function damageForAnswer(isCorrect, cfg = BOSS_CONFIG) {
    return isCorrect ? cfg.damagePerCorrect : 0;
 }

 // Il boss: punti vita che scendono fino a zero, mai sotto.
 export function createBoss(maxHp) {
    let hp = maxHp;
    return {
        hit(damage) {
            hp = Math.max(0, hp - Math.max(0, damage)); //Danni negativi ignorati
            return hp;
        },
        getHp: () => hp,
        getMaxHp: () => maxHp,
        isDefeated: () => hp <= 0, //sconfitto a 0 PV
    };
 }

 //Nome del boss in base alla tappa: tappa 5 = primo boss, tappa 10 = secondo ...
 export function bossNameForStage(stage) {
    const order = Math.max(1, Math.floor(stage / BOSS_EVERY)); // 1° boss, 2° boss...
    return BOSS_NAMES[(order - 1) % BOSS_NAMES.length];
 }
 