// Riepilogo di una lista di punteggi.
export function summarize(scores) {
    const reps = scores.length;
    const average = reps === 0 ? 0 : Math.round(scores.reduce((sum, s) => sum + s, 0) / reps);
    return { reps, average };
}

//Raccoglie i punteggi delle ripetizioni fino al numero obiettivo.
export function createSession({ targetReps }) {
    const scores = [];
    return {
        //Aggiunge una ripetizione. Restituisce true quando l'obiettivo è raggiunto.
        addRep(score) {
            if (scores.length < targetReps) scores.push(score);
            return scores.length >= targetReps;
        },
        getScores: () => [...scores], //Copia: dall'esterno non si modifica l'elenco 
        getReps: () => scores.length,
    };
}
