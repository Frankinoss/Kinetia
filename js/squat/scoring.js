// Punteggio 0-100 in base alla distanza tra l'angolo minimo raggiunto
// e l'intervallo target. Dentro l'intervallo = 100; a `tolerance` gradi di distanza = 0.
export function scoreRep(minAngle, { targetMin, targetMax, tolerance }) {
    let distance = 0;
    if (minAngle > targetMin) distance = minAngle - targetMax;  // discesa insufficiente
    else if (minAngle < targetMin) distance = targetMin - minAngle; // discesa troppo profonda
    return Math.round(Math.max(0, 100 * (1 - distance / tolerance)));
}