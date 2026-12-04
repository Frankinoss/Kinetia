import { CAMERA_CONSTRAINTS } from "../config/camera.js";

//Chiede il permesso, avvia il flusso e lo collega al tag <video>.
//Restituisce lo "stream" da conservare per poterlo fermare. Se fallisce lancia un errore.
export async function startCamera(videoEl) {
    //Senza HTTPS (o localhost) il browser non espone proprio la fotocamera.
    if (!navigator.mediaDevices?.getUserMedia) {
        const error = new Error("Fotocamera non supportata");
        error.name = "UnsupportedError";
        throw error;
    }

    const stream = await navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS);
    videoEl.srcObject = stream;
    try {
        await videoEl.play();
    } catch (error) {
        stopCamera(stream, videoEl); //non lasciare la fotocamera accesa se l'avvio fallisce
        throw error;
    }
    return stream;
}


//Spegne la fotocamera (la lucina del dispositivo si spegne).
export function stopCamera(stream, videoEl) {
    stream?.getTracks().forEach((track) => track.stop());
    if (videoEl) videoEl.srcObject = null;
}