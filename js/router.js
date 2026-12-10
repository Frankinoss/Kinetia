const routes = {}; // nome schermata -> funzione che la costruisce
let leave = null;  // funzione di pulizia della schermata attuale (se la definisce)

export function registerScreen(name, renderFn) {
  routes[name] = renderFn;
}

export function navigate(path) {
  location.hash = "#" + path;
}

// Schermata di riserva in caso di errore.
function fallbackScreen() {
  const section = document.createElement("section");
  section.className = "screen";
  const title = document.createElement("h1");
  title.textContent = "Qualcosa è andato storto";
  const text = document.createElement("p");
  text.textContent = "Si è verificato un errore in questa schermata. Puoi tornare al percorso e riprovare.";
  const button = document.createElement("button");
  button.className = "btn";
  button.textContent = "Torna al percorso";
  button.addEventListener("click", () => navigate("home"));
  section.append(title, text, button);
  return section;
}

// guard(name) può restituire un'altra schermata (es. "disclaimer").
export function startRouter(container, guard) {
  function render() {
    const raw = location.hash.slice(1) || "home";
    const [requested, ...params] = raw.split("/");
    const name = guard ? guard(requested) : requested;

    if (name !== requested || !location.hash) {
      location.replace("#" + name);
      return;
    }

    if (leave) { leave(); leave = null; } // pulizia della schermata che si lascia

    const build = routes[name] || routes.home;
    let screen;
    try {
      screen = build(...params);
    } catch (error) {
      console.error("Errore nella schermata", name, error); // il dettaglio resta in console
      screen = fallbackScreen();
    }
    container.replaceChildren(screen);
    leave = typeof screen.onLeave === "function" ? screen.onLeave : null;
  }

  window.addEventListener("hashchange", render);
  render();
}