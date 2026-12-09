import { QUIZ_QUESTIONS, QUIZ_SOURCES } from "../config/quizQuestions.js";
import { DEV_MODE } from "../config/app.js";
import { createQuestionPicker, drawQuestions, prepareQuestion, validateQuestions } from "./logic.js";

// Un solo selettore per tutta la visita: quiz e boss lo condividono,
// quindi la stessa domanda non esce due volte di fila nemmeno tra schermate diverse.
const picker = createQuestionPicker(QUIZ_QUESTIONS);

// In modalità sviluppo avvisa in console se la banca dati ha errori.
if (DEV_MODE) {
    const problems = validateQuestions(QUIZ_QUESTIONS, QUIZ_SOURCES);
    if (problems.length) console.warn("Problemi nella banca dei quiz:", problems);
}

// Restituisce 'count' domande diverse, già con le risposte mescolate. 
export function drawPrepared(count) {
    return drawQuestions(picker, count, QUIZ_QUESTIONS.length).map((q) => prepareQuestion(q));
}
