// Parametri del boss (separati dalla logica)
export const BOSS_CONFIG = {
    hpRatio: 0.7,               // i PV sono il 70% del danno massimo possibile (squat + quiz)
    squatReps: 6,               // ripetizioni della fase squat
    damagePer100Points: 10,     // danno per squat: punteggio 100 = 10 PV, punteggio 50 = 5 PV...
    quizQuestions: 5,           // domande della fase quiz
    damagePerCorrect: 8,        // danno per risposta corretta
    victoryCoins: 50,           // bonus monete se il boss è sconfitto
    victoryXp: 50,              // bonus XP se il boss è sconfitto
};

// Danno massimo = squat × 10 + 5 domande × 8; i PV sono il 70% di quel totale (vedi bossHpFor).

// Un nome per ogni boss incontrato 
export const BOSS_NAMES = ["Re Zucchero", "Baron Sale", "Lord Grasso"];