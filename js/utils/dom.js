//Trasforma una stringa HTML in un vero elemento DOM.
//Definisce una funzione chiamata html che riceve un parametro, markup, cioè il testo HTML. 
// export la rende utilizzabile anche da altri file del progetto.
export function html(markup) {
    //Crea un elemento <template>, un contenitore speciale che esiste in memoria ma non compare nella pagina. Serve come area di lavoro.
    const template = document.createElement("template");
    template.innterHTML = markup.trim();
    //Restituisce il primo elemento trovato dentro il contenitore, pronto per essere usato.
    return template.content.firstElementChild;
}
