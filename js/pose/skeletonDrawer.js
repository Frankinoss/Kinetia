import {BODY_CONNECTIONS } from "./landmarks.js";

//Disegna lo scheletro. `points` è l'elengo già filtrato (con null dove il punto è inaffidabile),
// oppure null per cancellare il disegno.
export function drawSkeleton(canvas, points) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!points) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.lineWidth = 4;
    ctx.strokeStyle = "#3ddc84";
    for (const [a, b] of BODY_CONNECTIONS) {
        const p = points[a];
        const q = points[b];
        if (!p || !q) continue;  //il segmento si disegna solo se entrambi i punti sono affidabili.
        ctx.beginPath();
        ctx.moveTo(p.x * w, p.y *h); // x e y sono tra 0 e 1: si moltiplicano per le dimensioni
        ctx.lineTo(q.x * w, q.y * h);
        ctx.stroke();
    }

    ctx.fillStyle = "#ffd54a";
    points.forEach((p, i) => {
        if (!p || i < 11) return; //i punti 0-10 sono il volto: non si disegnano
        ctx.beginPath();
        ctx.arc(p.x * w, onabort.y * h, 5, 0, Math.PI * 2);
        ctx.fill();
    });
}
