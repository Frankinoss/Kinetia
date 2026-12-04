//Messaggi che spiegano come risolvere il problema.

export const CAMERA_ERRORS = {
    unsupported:
        "Questo browser non permette l'accesso alla fotocamera. Apri Kinetia con Chrome (Android) o Safari (iOS) e controlla che l'indirizzo inizi con https://.",
    denied:
        "Hai negato il permesso alla fotocamera. Tocca l'icona del lucchetto accanto all'indirizzo, consenti la fotocamera per questo sito e premi Riprova.",
     notFound:
    "Non trovo nessuna fotocamera su questo dispositivo. Controlla che sia presente e non disattivata, poi premi Riprova.",
  busy:
    "La fotocamera è usata da un'altra app. Chiudi le altre app che la usano (videochiamate, fotocamera) e premi Riprova.",
  unknown:
    "Non sono riuscito ad avviare la fotocamera. Ricarica la pagina e riprova.",
};


//Trasforma l'errore del browser in uno dei codici sopra.
export function classifyCameraError(error) {
    switch(error?.name) {
         case "UnsupportedError":                         // lo lanciamo noi in camera.js
      return "unsupported";
    case "NotAllowedError":
    case "SecurityError":
      return "denied";
    case "NotFoundError":
    case "OverconstrainedError":
      return "notFound";
    case "NotReadableError":
    case "AbortError":
      return "busy";
    default:
      return "unknown";
    }
}