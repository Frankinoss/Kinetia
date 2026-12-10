// Esito delle prove di accuratezza, da usare in console con i numeri letti durante il collaudo.

// Su `performed` squat completi in ripresa laterale, il sistema deve contarne almeno `min`.
// Contare più ripetizioni di quelle eseguite significa avere dei falsi positivi: non è un esito valido.
export function checkCounting(counted, performed = 10, min = 8) {
  return {
    counted, performed, required: min,
    extra: Math.max(0, counted - performed),
    passed: counted >= min && counted <= performed,
  };
}

// Su 10 squat completi almeno 8 devono avere punteggio >= 70,
// su 10 squat a discesa parziale almeno 8 devono avere punteggio < 50.
export function checkScoring(fullScores, partialScores, { goodMin = 70, badMax = 50, needed = 8 } = {}) {
  const fullOk = fullScores.filter((s) => s >= goodMin).length;
  const partialOk = partialScores.filter((s) => s < badMax).length;
  return { fullOk, partialOk, needed, passed: fullOk >= needed && partialOk >= needed };
}