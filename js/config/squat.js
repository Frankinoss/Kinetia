// Parametri dello squat
export const SQUAT_CONFIG = {
     // Angolo del ginocchio: ~175° in piedi, ~90° con coscia parallela al suolo.
     repStartAngle: 150, // sotto questo angolo la discesa è iniziata
     repEndAngle: 160,   // sopra questo la risalita è completata (diverso da 150: isteresi) 
     minRepDepth: 140,   // sotto questa profondità minima non è una ripetizione (solo un'oscillazione)

     targetMin: 70,      // intervallo di angoli target per l'angolo minimo raggiunto
     targetMax: 100,     
     tolerance: 50,      // gradi di distanza dal target a cui il punteggio arriva a 0

     smoothing: 0.4,     // 0-1: più basso = più stabile ma più lento (1 = nessun filtro)
     lostFramesReset: 15,   // fotogrammi senza punti visibili dopo cui si annulla la ripetizione in corso
};
