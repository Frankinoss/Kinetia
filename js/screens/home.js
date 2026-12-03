import {html} from "../utils/dom.js";
import {getState} from "../storage.js";
import {navigate} from "../router.js";

export function renderHome() {
    const {coins, level, xp } = getState();

    const screen = html(`
    <section class="screen">
        <h1>Kinetia</h1>
        <p class="stats"> Livello ${level} - XP ${xp} - Monete ${coins}</p>
        <button class="btn" id ="start" disabled>Inizia sessione (presto)</button>
        <button class="btn btn.secondary" id="settings">Impostazioni</button>
    </section>
    `);

    screen.querySelector("#settings").addEventListener("click", () => navigate("settings"));
        return screen;
    }
