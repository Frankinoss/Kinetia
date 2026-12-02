const routes = {} //nome schermata -> funzione che la costruisce

export function registerScreen(name, renderFn) {
    routes[name] = renderFn;
}

export function navigate(name) {
    location.hash = "#" + name;
}

//guard(name) può restituire un'altra schermata da visualizzare al posto di name, oppure null per non fare nulla
export function startRouter(container, guard) {
    function render() {
        const requested = location.hash.slice(1) ||  "home";
        const name = guard ? guard(requested) : requested;

        if (name !== requested || !location.hash) {
            location.replace; //aggiorna l'indirizzo e fa ripartire render()
            return;
        }
        const build =routes[name] || routes..home;
        container.replaseChildren(build());
    }

    window.addEvenetListener("hashchange", render);
    render();
}
