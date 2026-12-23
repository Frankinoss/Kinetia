// Ripetizioni di squat per ogni tappa.
// Le tappe non elencate usano il valore di riserva (config/session.js per gli esercizi, config/boss.js per i boss).
export const EXERCISE_REPS = { 1: 5, 3: 10, 7: 12, 9: 15 };
export const BOSS_REPS = { 5: 15, 10: 20 };

// Quota del punteggio massimo (ripetizioni × 100) necessaria per superare una tappa di squat.
// 0.4 = media di 40/100 a ripetizione, come prima con 10 squat e soglia 400.
export const EXERCISE_PASS_RATIO = 0.4;