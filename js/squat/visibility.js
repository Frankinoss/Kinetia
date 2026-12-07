import { LANDMARK } from "../pose/landmarks.js";

const SIDES = {
    left: {hip: LANDMARK.LEFT_HIP, knee: LANDMARK.LEFT_KNEE, ankle: LANDMARK.LEFT_ANKLE},
    right: {hip: LANDMARK.RIGHT_HIP, knee: LANDMARK.RIGHT_KNEE, ankle: LANDMARK.RIGHT_ANKLE},
};
const NAMES = {hip: "anca", knee: "ginocchio", ankle: "caviglia"};

// Valuta un lato del corpo: quali dei tre punti mancano
function evaluate(points, side) {
    const parts = {};
    const missing = [];
    let score = 0;
    for (const [part, index] of Object.entries(SIDES[side])) {
        const p = points?.[index] ?? null;
        parts[part] = p;
        if (p) score += p.visibility; else missing.push(NAMES[part]);
    }
    return { ok: missing.length === 0, side,missing, parts, score };
}

// Sceglie il lato da usare. In ripresa laterale spesso se ne vede uno solo.
// Se il lato "preferito" è ancora completo si resta su quello, per evitare salti.
export function checkSquatVisibility(points, preferredSide = null) {
    const candidates = Object.keys(SIDES).map((side) => evaluate(points, side));

    const preferred = candidates.find((c) => c.side === preferredSide && c.ok);
    if (preferred) return preferred;

    // Altrimenti: il lato completo, o quello con più punti visibili.
  return candidates.reduce((best, c) => {
    if (c.ok !== best.ok) return c.ok ? c : best;
    return c.score > best.score ? c : best;
    });
}