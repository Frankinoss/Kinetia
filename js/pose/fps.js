//Fotogrammi al secondo, calcolati da un elenco di istanti (in millisecondi) degli ultimi fotogrammi.
export function computeFps(times) {
    if (times.length < 2) return 0;
    const elapsed = times [times.length - 1] - times [0];
    if (elapsed <= 0) return 0;
    return Math.round(((times.length -1) * 1000) / elapsed);
}

// Statistiche sui FPS per il collaudo: minimo e media, ignorando i primi fotogrammi.
export function createFpsStats(warmupFrames = 30) {
  let frames = 0, sum = 0, count = 0, min = Infinity;

  function summary() {
    return { min: count ? min : null, average: count ? Math.round(sum / count) : null, samples: count };
  }

  return {
    add(fps) {
      frames++;
      if (frames > warmupFrames) { sum += fps; count++; min = Math.min(min, fps); }
      return summary();
    },
  };
}