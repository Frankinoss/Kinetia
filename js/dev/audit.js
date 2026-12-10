// Si lancia in console sulla schermata aperta, con la finestra larga 360 px.

// Legge i numeri di un colore CSS: "rgb(26, 26, 46)" -> { rgb: [26, 26, 46], alpha: 1 }
function parseColor(str) {
  const n = str.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
  return { rgb: n.slice(0, 3), alpha: n.length > 3 ? n[3] : 1 };
}

// Luminosità relativa di un colore (formula WCAG).
function luminance([r, g, b]) {
  const f = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

// Rapporto di contrasto tra due colori: da 1 (identici) a 21 (bianco su nero).
export function contrastRatio(c1, c2) {
  const [lighter, darker] = [luminance(c1), luminance(c2)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

// Colore di sfondo "effettivo": il primo non trasparente salendo tra gli elementi genitori.
function backgroundOf(el) {
  for (let e = el; e; e = e.parentElement) {
    const { rgb, alpha } = parseColor(getComputedStyle(e).backgroundColor);
    if (alpha > 0.5) return rgb;
  }
  return [255, 255, 255];
}

function describe(el) {
  const cls = el.className ? "." + String(el.className).split(" ")[0] : "";
  return `<${el.tagName.toLowerCase()}${cls}> "${(el.textContent || "").trim().slice(0, 30)}"`;
}

export function auditPage() {
  const issues = [];
  const root = document.documentElement;

  if (root.scrollWidth > root.clientWidth) {
    issues.push(`RNF-07: scorrimento orizzontale (contenuto ${root.scrollWidth}px, finestra ${root.clientWidth}px)`);
  }

  for (const el of document.querySelectorAll("#app *")) {
    const hasOwnText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    if (!hasOwnText || el.offsetParent === null) continue; // niente testo proprio, oppure elemento nascosto

    const style = getComputedStyle(el);
    const size = parseFloat(style.fontSize);
    if (size < 16) issues.push(`RNF-09: testo da ${size}px (minimo 16): ${describe(el)}`);

    const ratio = contrastRatio(parseColor(style.color).rgb, backgroundOf(el));
    if (ratio < 4.5) issues.push(`RNF-09: contrasto ${ratio.toFixed(2)}:1 (minimo 4,5): ${describe(el)}`);
  }

  console.log(`Larghezza finestra: ${root.clientWidth}px · problemi trovati: ${issues.length}`);
  issues.forEach((i) => console.warn(i));
  return issues;
}