import {html} from "../utils/dom.js";
import {getState, resetState} from "../storage.js";
import {navigate} from "../router.js";

export function renderSettings() {
    const screen = html(`
        <section class="screen">
            <h1>Impostazioni</h1>
            <button class="btn btn-danger" id="reset">Cancella tutti i dati</button>
            <button class="btn btn-secondary" id="back">Indietro</button>
        </section>
    `);

    screen.querySelector ("#reset").addEventListener("click", () => {
        if (confirm("Vuoi davvero cancellare monete, livello e progressi?")) {
            resetState();
            navigate("disclaimer"); //senza dati, l'avvertenza va riaccettata
        }
    });
    screen.querySelector("#back").addEventListener("click", () => navigate("home"));

    return screen;
}
