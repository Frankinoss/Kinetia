import {html} from "../utils/dom.js";
import {updateState} from "../storage.js";
import {navigate} from "../router.js";

export function renderDisclaimer () {
    const screen = html(`
    <section class="screen">
        <h1>Prima di iniziare</h1>
        <p>Kinetia non è un dispositivo medico e non sostituisce il parere di un medico o di un professionista dell'allenamento. </p>
        <p>Esegui gli esercizi in sicurezza e interrompi se avverti dolore.</p>
        <label class="check">
        <input type="checkbox" id="ok">
        Ho letto e compreso l'avvertenza
        </label>
        <button class ="btn" id ="go" disabled>Continua</button>
    </section>
    `);
    
    const checkbox = screen.querySelector("#ok");
    const button = screen.querySelector("#go");

    checkbox.addEventListener("change", () => {
        button.disabled = !checkbox.checked; //il pulsante si sblocca solo se spuntato
    });

    button.addEventListener("click", () => {
        updateState({ disclaimerAccepted: true });
        navigate("home");
    });

    return screen;
}
