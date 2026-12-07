//Logica pura. 
//MediaPipe restituisce 33 punti numerati. Qui diamo un nome a quelli che ci servono.
export const LANDMARKs = {
    LEFT_SHOULDER: 11, RIGHT_SHOULDER:12,
    LEFT_HIP: 23, RIGHT_HIP: 24,
    LEFT_KNEE: 25, RIGHT_KNEE: 26,
    LEFT_ANKLE: 27, RIGHT_ANKLE: 28,
};

//Segmenti dello scheletro (coopie di punti da collegare). Il volto è escluso.
export function isReliable(point, minConfidence) {
    return !!point &&typeof point.visibility === "number" && point.visibility >= minConfidence;
}

//Restituisce un elenco con la stessa lunghezza: i punti poco affidabili diventano null.
//Mantenere le posizioni uguali serve perché l'indice resta il numero del punto.
export function filterReliable(landmarks, minConfidence) {
    return landmarks.map((p) => (isReliable(p, minConfidence) ? p : null));
}
