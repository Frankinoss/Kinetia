// Parametri dell'app. Non è presente logica, ma solo valori da poter cambiare.
export const STORAGE_KEY = "kinetia:v1.0.0";

// Stato iniziale di un nuovo utente.
export const DEFAULT_STATE = {
    disclaimerAccepted: false,
    coins : 0,
    level: 1,
    xp: 0,
    unlockedStage: 1,
};

// Modalità sviluppo: si attiva aprendo l'app con ?dev=1 (es. http://localhost:8000/?dev=1).
// Mostra i pulsanti di simulazione e le misure di collaudo. Senza il parametro
export const DEV_MODE = new URLSearchParams(location.search).has("dev");

