import { html } from "../utils/dom.js";
import { navigate } from "../router.js";
import { createSquatSession } from "../components/squatSession.js";
import {createQuizRound } from "../components/quizRound.js";
import { drawPrepared } from "../quiz/bank.js";
import { createBoss, damageForRep, damageForAnswer, bossNameForStage, bossHpFor } from "../boss/boss.js";
import { completeBossStage } from "../game/engine.js";
import { BOSS_CONFIG } from "../config/boss.js";
import { SESSION_CONFIG } from "../config/session.js";
import { PATH_LENGTH } from "../config/game.js";
import { DEV_MODE } from "../config/app.js";
import { squatRepsForStage } from "../game/stageReps.js";

export function renderBoss(stage) {
    const cfg = BOSS_CONFIG;
    const squatReps = squatRepsForStage(stage); // 15 o 20, in base al boss
    const boss = createBoss(bossHpFor(squatReps));
    let repScores = []; //punteggi degli squat
    let correct = 0;    //risposte corrette del quiz
    let ended = false;  //il riepilogo si assegna una sola volta
    let squat = null;

    const screen = html(`
    <section class="screen">
      <h1>Boss: ${bossNameForStage(stage)}</h1>

      <div class="boss-hp" id="hpBox" hidden>
        <p class="boss-hp-text" id="hpText"></p>
        <progress id="hp"></progress>
        <p class="boss-hit" id="hit" role="status"></p>
      </div>

      <div id="intro">
        <p>Per sconfiggerlo devi azzerare i suoi punti vita:</p>
        <ul>
          <li>Prima ${squatReps} squat: ognuno toglie fino a ${cfg.damagePer100Points} PV, in base alla qualità.</li>
          <li>Poi ${cfg.quizQuestions} domande sull'alimentazione: ogni risposta corretta toglie ${cfg.damagePerCorrect} PV.</li>
        </ul>
        <button class="btn" id="begin">Inizia la sfida</button>
      </div>

      <div id="slot"></div>
      ${DEV_MODE ? `<button class="btn btn-secondary" id="simulate" hidden>Simula fase squat (test)</button>` : ""}
      <div class="summary" id="summary" hidden></div>
      <button class="btn btn-secondary" id="back">Torna al percorso</button>
    </section>
  `);

  const $ = (id) => screen.querySelector(id);
  const hpBox = $("#hpBox"), hp =$("#hp"), hpText =$("#hpText"), hit = $("#hit");
  const slot = $("#slot"), summaryEl = $("#summary"), simulateBtn =$("#simulate");

  //Aggiorna barra e testo dei PV (e l'ultima frase sul danno).
  function updateHp(hitText) {
    hp.max = boss.getMaxHp();
    hp.value = boss.getHp();
    hpText.textContent = `PV ${boss.getHp()}/${boss.getMaxHp()}`;
    if (hitText) hit.textContent = hitText;
  }

  // Il danno di ogni ripetizione dipende dal suo punteggio di qualità.
  function applyRepDamage(score) {
    const dmg = damageForRep(score);
    boss.hit(dmg);
    updateHp(`Squat: -${dmg} PV`);
  }


  // -- Fase 1: squat --
  function startSquatPhase() {
    squat = createSquatSession({
        targetReps: squatReps, 
        countdownSeconds: SESSION_CONFIG.countdownSeconds,
        onRep: (rep) => { applayRepDamage(rep.score); return boss.isDefeated(); }, //finisce subito se il boss cade
        onFinish: (scores) => {
            repScores = scores;
            squat.hidden = true;
            if (simulateBtn) simulateBtn.hidden = true;
            if (boss.isDefeated()) endBattle(); else startQuizPhase();
        },
    });
    slot.append(squat);
    if (simulateBtn) simulateBtn.hidden = false;
  }

  // -- Fase 2: quiz --
  function startQuizPhase() {
    slot.replaceChildren(createQuizRound({
        questions: drawPrepared(cfg.quizQuestions),
        onAnswer(isCorrect) {
            const dmg = damageForAnswer(isCorrect);
            if (dmg === 0) return "";
            boss.hit(dmg);
            updateHp(`Risposta: -${dmg} PV`);
            return `Danno al boss: -${dmg}`;
        },
        isOver: () => boss.isDefeated(),
        onDone: ({ correct: c}) => { correct = c; endBattle(); },
    }));
  }

  // -- Fine: riepilogo e salvataggio --
  function endBattle() {
    if (ended) return;
    ended = true;
    slot.replaceChildren();

    const r = completeBossStage(stage, {defeated: boss.isDefeated(), repScores, correct }); 
    const next= r.unlockedStage > PATH_LENGTH
    ? "Hai completato tutto il percorso!"
    : `Hai sbloccato la tappa ${r.unlockedStage}.`;

    summaryEl.hidden = false;
    summaryEl.innerHTML = `
      <h2>${r.defeated ? "Boss sconfitto!" : "Il boss resiste…"}</h2>
      <ul>
        <li>PV del boss rimasti: ${boss.getHp()}/${boss.getMaxHp()}</li>
        <li>Squat eseguiti: ${repScores.length}</li>
        <li>Risposte corrette: ${correct}</li>
        <li>Monete guadagnate: ${r.coins}</li>
        <li>XP guadagnati: ${r.xpGained}</li>
      </ul>
      ${r.leveledUp ? `<p><strong>Livello su! Ora sei al livello ${r.level}.</strong></p>` : ""}
      <p>${r.defeated ? next : "Riprova: allenati ancora e rivedi le domande sull'alimentazione."}</p>
    `;
  }

  $("#begin").addEventListener("click", () => {
    $("#intro").hidden = true;
    hpBox.hidden = false;
    updateHp();
    startSquatPhase();
  });

  // Solo DEV_MODE: salta la fase squat con 6 ripetizioni da 80 (danno applicato come nel gioco vero).
  simulateBtn?.addEventListener("click", () => {
    const scores = Array(squatReps).fill(80);
    scores.forEach(applyRepDamage);
    squat.finishWith(scores);
  });

  $("#back").addEventListener("click", () => navigate("home"));

  // Uscendo a metà sfida si ferma tutto e non si assegna nulla.
  screen.onLeave = () => {
    ended = true;
    squat?.onLeave?.();
  };

  return screen;
}
