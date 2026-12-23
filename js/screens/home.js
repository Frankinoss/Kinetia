import { html } from "../utils/dom.js";
import { getState } from "../storage.js";
import { navigate } from "../router.js";
import { buildPath } from "../game/path.js";
import { xpProgress } from "../game/rules.js";

const ICONS = { exercise: "🏋️", quiz: "🥗", boss: "🏰" };
const LABELS = { exercise: "Esercizio", quiz: "Quiz", boss: "Boss" };
const STATUS_LABELS = { completed: "completata", current: "da fare", locked: "bloccata" };

// Spostamento orizzontale dei nodi (zig-zag): centro, destra, centro, sinistra...
const SHIFTS = [0, 1, 0, -1];

export function renderHome() {
  const { coins, level, xp, unlockedStage } = getState();
  const prog = xpProgress(xp);

  const nodes = buildPath(unlockedStage)
    .map(({ stage, type, status }, i) => {
      const icon = status === "locked" ? "🔒" : ICONS[type];
      const caption = type === "boss" ? "Boss" : stage;
      return `
        <div class="node-row node-row-${status}" style="--shift:${SHIFTS[i % SHIFTS.length]}">
          <button class="node node-${status} node-${type}"
                  data-stage="${stage}"
                  ${status === "locked" ? "disabled" : ""}
                  aria-label="Tappa ${stage}, ${LABELS[type]}, ${STATUS_LABELS[status]}">
            ${icon}
          </button>
          <span class="node-caption">${caption}</span>
        </div>`;
    })
    .join("");

  const xpBar = prog.xpNeeded
    ? `<progress value="${prog.xpInLevel}" max="${prog.xpNeeded}"></progress>`
    : `<p>Livello massimo!</p>`;

  const screen = html(`
    <section class="screen">
      <h1>Kinetia</h1>
      <header class="topbar">
        <p class="stats">Livello ${level} · Monete ${coins}</p>
        ${xpBar}
      </header>
      <div class="path">${nodes}</div>
      <button class="btn btn-secondary" id="settings">Impostazioni</button>
    </section>
  `);

  // Un solo ascoltatore per tutti i nodi (delegazione degli eventi).
  screen.querySelector(".path").addEventListener("click", (e) => {
    const node = e.target.closest(".node");
    if (node && !node.disabled) navigate("stage/" + node.dataset.stage);
  });
  screen.querySelector("#settings").addEventListener("click", () => navigate("settings"));

  return screen;
}