const routes = {}; //nome schermata -> funzinoe che la costruisce

export function registerScreen(name, renderFn) {
    routes[name] = renderFn;
}

export function navigate(path) {
    location.hash = "#" + path;
}

//guard(name) può restituire un'altra schermata (es. "disclaimer").
let leave = null; //funzione di pulizia della schermata attuale

export function startRouter(container, guard) {
    function render() {
        //"#stage/3" -> nome "stage", parametri ["3"]
        const raw = location.hash.slice(1) || "home";
        const [requested, ...params] = raw.split("/");
        const name = guard ? guard(requested) : requested;

        if (name !== requested || !location.hash) {
            location.replace("#" + name); //aggiorna l'indirizzo e fa riparitre render().
            return;
        }

        if (leave) { leave(); leave = null; } //pulizia della schermata che si lascia

        const build = routes[name] || routes.home;
        const screen = build(...params)
        container.replaceChildren(screen); //i parametri arrivano alla schermata
        leave = typeof screen.onLeave === "function" ? screen.onLeave : null;    
    }

    window.addEventListener("hashchange", render);
    render();
}
