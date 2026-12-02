//i try/cathc servono per alcune modalità di navigazione dove localStorage può dare problemi,
//come la navigazione in incognito. In questo caso l'app continua a funzionare ma senza salvataggio.


import {STORAGE_KEY, DEFAULT_STATE} from "./app.js";

let state = lodad();

function load () {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        //"... DEFAULT_STATE" garantisce che i campi unovi abbiamo sempre un valore.
        return raw ? {...DEFAULT_STATE, ...JSON.parse(raw)} : {...DEFAULT_STATE};
    } catch {
        return {...DEFAULT_STATE}; //dati rovinati o storage bloccato: si riparte puliti.
    }    
}

function save () {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        //storage non disponibile: l'app continua a funzionare, senza salvataggio però.
    
    }
}

export function getState() {
    return state;
}

//Aggiorna solo i campi indicati e salva.
export function updateState(patch) {
    state = {...state, ...patch };
    save();
}

//Per cancellare tutti i dati salvati.
export function resetState() {
    state = {...DEFAULT_STATE};
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch {
        // Ignora gli errori di rimozione del localStorage
    }
}
