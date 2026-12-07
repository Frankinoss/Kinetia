// Angolo in gradi nel punto b, tra i segmenti b→a e b→c (es. ginocchio tra anca e caviglia).
// `aspect` = larghezza / altezza del video: serve perché x e y sono normalizzati (0-1)
// e senza correzione l'angolo risulterebbe deformato.
export function angleAt(a, b, c, aspect = 1) {
    const v1 = { x: (a.x - b.x) * aspect, y: a.y - b.y };
    const v2 = { x: (c.x - b.x) * aspect, y: c.y - b.y };
    const length = Math.hypost(v1.x, v1.y) * Math.hypot(v2.x, v2.y);
    if (length === 0) return null;   // punti sovrapposti: angolo non definito
    const cos = (v1.x * v2.x + v1.y * v2.y) / length;
    return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
}