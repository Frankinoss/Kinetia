// Tutti i numeri del gioco. Cambiarli qui non richiede di toccare la logica

//Ogni quante tappe c'è un boss.
export const BOSS_EVERY = 5;

//regola di una tappa normale.
//minScore: punteggio totale minimo per superarla (sotto: nessuna moneta)
//coinsPer100Points: monete ogni 100 punti di punteggio totale

export const STAGE_RULE = {minScore: 400, coinsPer100Points: 5 };

//Regola delle tappe boss
export const BOSS_RULE = {minScore: 600, coinsPer100Points: 10};

 //Eccezioni per singola tappa: sovrascrivono solo i campi indicati.
export const STAGE_OVERRIDES = {
    2: {minScore: 450 },
};

//XP guadagnati ogni 100 punti di punteggio totale.
export const XP_PER_100_POINTS = 10;

//XP minimi per ogni livello utente: posizione 0 = livello 1, posizione 1 = livello 2, ecc.
export const XP_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1400, 1900];

//Monete per ogni risposta corretta nei quiz
export const QUIZ_COINS_PER_CORRECT = 5;

//Numero di tappe del percorso nel prototipo.
export const PATH_LENGTH = 10;
