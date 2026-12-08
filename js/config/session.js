// Parametri della sessione (separati dalla logica)
export const SESSION_CONFIG = {
    targetReps: 10, //ripetizioni per completare la tappa
    countdownSeconds: 3, //tempo per mettersi in posizione dopo "Avvia sessione" 
};

// Messaggi dopo ogni ripetizione: almeno tre, in ordine dal punteggio più alto. 
export const FEEDBACK_BANDS = [
    { min: 80, text: "Ottima esecuzione! Continua così." },
    {min: 50, text: "Buona, ma puoi scendere un po' di più." },
    {min: 0, text: "Scendi di più: porta le cosce quasi parallele al suolo." },
];

//Messaggio speciale se si scende troppo e il punteggio non è alto.
export const FEEDBACK_TOO_DEEP = "Sei sceso molto: fermati un po' prima e tieni la schiena dritta.";
