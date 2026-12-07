//Fotogrammi al secondo, calcolati da un elenco di istanti (in millisecondi) degli ultimi fotogrammi.
export function computeFps(times) {
    if (times.length < 2) return 0;
    const elapsed = times [times.length - 1] - times [0];
    if (elapsed <= 0) return 0;
    return Math.round(((times.length -1) * 1000) / elapsed);
}
