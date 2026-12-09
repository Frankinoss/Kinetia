// Mescola un elenco (algoritmo di Fisher-Yates) senza modificare l'originale.
// rng() restituisce un numero tra 0 (incluso) e 1 (escluso): nei test se ne passa uno "finto".
export function shuffle(items, rng = Math.random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Prepara una domanda per la schermata: opzioni mescolate, con il flag isCorrect.
// Nella banca dati la prima opzione è la corretta.
export function prepareQuestion(q, rng = Math.random) {
  const options = shuffle(
    q.options.map((text, i) => ({ text, isCorrect: i === 0 })),
    rng
  );
  return { id: q.id, text: q.text, explanation: q.explanation, source: q.source, options };
}

// Selettore "a sacchetto": pesca tutte le domande una volta prima di ricominciare,
// e non restituisce mai la stessa domanda due volte di fila, nemmeno al cambio di giro.
export function createQuestionPicker(questions, rng = Math.random) {
  let bag = [];
  let lastId = null;
  return {
    next() {
      if (bag.length === 0) {
        bag = shuffle(questions, rng);
        if (bag.length > 1 && bag[0].id === lastId) {
          // La prima del nuovo giro sarebbe uguale all'ultima uscita: la si scambia con l'ultima del sacchetto.
          [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
        }
      }
      const q = bag.shift();
      lastId = q.id;
      return q;
    },
  };
}

// Pesca `count` domande tutte diverse (al massimo `poolSize`, il totale disponibile).
export function drawQuestions(picker, count, poolSize) {
  const target = Math.min(count, poolSize);
  const chosen = [];
  const ids = new Set();
  while (chosen.length < target) {
    const q = picker.next();
    if (!ids.has(q.id)) { ids.add(q.id); chosen.push(q); }
  }
  return chosen;
}

// Controlla la banca dati: restituisce l'elenco dei problemi (vuoto = tutto a posto).
export function validateQuestions(questions, sources, minCount = 15) {
  const problems = [];
  if (questions.length < minCount) problems.push(`Servono almeno ${minCount} domande, ce ne sono ${questions.length}`);

  const seen = new Set();
  for (const q of questions) {
    const label = q.id ?? "(senza id)";
    if (seen.has(q.id)) problems.push(`${label}: id duplicato`);
    seen.add(q.id);
    if (!q.text?.trim()) problems.push(`${label}: testo mancante`);
    if (!Array.isArray(q.options) || q.options.length < 3) problems.push(`${label}: servono almeno 3 opzioni`);
    else {
      if (q.options.some((o) => !String(o).trim())) problems.push(`${label}: opzione vuota`);
      if (new Set(q.options).size !== q.options.length) problems.push(`${label}: opzioni duplicate`);
    }
    if (!q.explanation?.trim()) problems.push(`${label}: spiegazione mancante`);
    if (!sources[q.source]) problems.push(`${label}: fonte "${q.source}" non elencata`);
  }
  return problems;
}