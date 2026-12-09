// Estratto da quiz.js per poter avere una componente riutilizzabile
import { html } from "../utils/dom.js";
import { QUIZ_SOURCES } from "../config/quizQuestions.js";

/* Una serie di domande una dopo l'altra. Opzioni:
questions           domande già preparate (prepareQuestion)
onAnswer(ok)        chiamata a ogni risposta; può restituire un testo da mostrare dopo l'esito
isOver()            facoltativa: se restituisce true la serie finisce subito (boss sconfitto)
onDone({correct, total}) chiamata alla fine */
export function createQuizRound({ questions, onAnswer, isOver, onDone }) {
    let index = 0;
    let correct = 0;
    const root = html(`<div class="quiz-round"></div>`);

    function showQuestion() {
        const q = questions[index];
        const card = html(`
      <div class="quiz">
        <p class="quiz-progress">Domanda ${index + 1}/${questions.length}</p>
        <h2 class="quiz-question"></h2>
        <div class="quiz-options"></div>
        <div class="quiz-feedback" hidden></div>
      </div>
    `);
    card.querySelector(".quiz-question").textContent = q.text; //textContent: mai intepretato come HTML
    const optionsBox = card.querySelector(".quiz-options");
    const feedback = card.querySelector(".quiz-feedback");

    const buttons = q.options.map((opt) => {
        const b = document.createElement("button");
        b.className = "btn quiz-option";
        b.textContent = opt.text;
        optionsBox.append(b);
        return b;
    });

    buttons.forEach((b, i) => {
        b.addEventListener("click", () => {
            const chosen = q.options[i];
            buttons.forEach((x) => (x.disabled = true)); // una sola risposta per domanda

            // Evidenzia la risposta giusta e, se si è sbagliato, la scelta fatta (con simboli, non solo colori).
            buttons.forEach((x,k) => {
                if (q.options[k].isCorrect) { x.classList.add("quiz-correct"); x.textContent = "✔ " + q.options[k].text;}
            });
            if (!chosen.isCorrect) {b.classList.add("quiz-wrong"); b.textContent = "✘ " + chosen.text; }
            if (chosen.isCorrect) correct++;

            const extra = onAnswer?.(chosen.isCorrect) ?? "";   //l'effetto lo decide chi usa il componente (monete, danno)
            const finished = index + 1 >= questions.length || isOver?.() === true;

            //esito + spiegazione + fonte.
            feedback.hidden = false;
            feedback.innerHTML = `
          <p class="quiz-outcome"></p>
          <p class="quiz-explanation"></p>
          <p class="quiz-source"></p>
          <button class="btn" id="next"></button>`;
        feedback.querySelector(".quiz-outcome").textContent =
          `${chosen.isCorrect ? "Corretta!" : "Risposta sbagliata."} ${extra}`.trim();
        feedback.querySelector(".quiz-explanation").textContent = q.explanation;
        feedback.querySelector(".quiz-source").textContent = `Fonte: ${QUIZ_SOURCES[q.source].name}`;

        const next = feedback.querySelector("#next");
        next.textContent = finished ? "Vedi il risultato" : "Prossima domanda";
        next.addEventListener("click", () => {
            if (finished) onDone?.({ correct, total: questions.length });
            else { index++; showQuestion(); }
        });
        next.focus();
        });
    });

    root.replaceChildren(card);
    }

    showQuestion();
    return root;
}
