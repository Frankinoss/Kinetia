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

       location.replace("#" + name); //per evitare che l'utente possa tornare indietro con il pulsante del browser
        const build =routes[name] || routes.home;
        container.replaceChildren(build());
    }

    window.addEventListener("hashchange", render);
    render();
}
