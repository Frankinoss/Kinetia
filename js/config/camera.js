//Impostazioni della fotocamera (separate dalla logica)
export const CAMERA_CONSTRAINTS = {
    video: {
        facingMode: "user",         //fotocamera frontale: l'utente vede lo schermo mentre si allena.
        width: { ideal: 640},       //risoluzione bassa = più fotogrammi al secondo.
        height: { ideal: 480 },
    },
    audio: false,                   //non serve il microfono
};