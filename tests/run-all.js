// Lancia tutte le suite in sequenza e stampa una tabella riassuntiva.
// Uso: await (await import("./tests/run-all.js")).runAll()
const SUITES = [
  { name: "game", expected: 16 },
  { name: "path", expected: 5 },
  { name: "pose", expected: 5 },
  { name: "squat", expected: 9 },
  { name: "session", expected: 7 },
  { name: "quiz", expected: 9 },
  { name: "boss", expected: 9 },
  { name: "camera", expected: 3 },
  { name: "release", expected: 5 },
  { name: "stages", expected: 7 },
];

export async function runAll() {
  const rows = [];
  for (const { name, expected } of SUITES) {
    const row = { suite: name, ok: 0, ko: 0, attesi: expected, esito: "" };

    // Ogni suite stampa "Risultato: X ok, Y falliti": si intercetta quella riga per riempire la tabella.
    const originalLog = console.log;
    console.log = (...args) => {
      const m = String(args[0]).match(/Risultato: (\d+) ok, (\d+) falliti/);
      if (m) { row.ok = Number(m[1]); row.ko = Number(m[2]); }
      originalLog(...args);
    };

    try {
      const mod = await import(`./${name}.test.js`);
      await mod.run();
    } catch (error) {
      row.esito = "ERRORE: " + error.message; // es. file mancante o import sbagliato
    } finally {
      console.log = originalLog; // ripristina sempre il console.log vero
    }

    if (!row.esito) row.esito = row.ko === 0 && row.ok === expected ? "✔" : "✘";
    rows.push(row);
  }

  console.table(rows);
  const total = rows.reduce((sum, r) => sum + r.ok, 0);
  const bad = rows.filter((r) => r.esito !== "✔");
  if (bad.length === 0) console.log(`%cTUTTO OK: ${total} test superati`, "font-weight:bold; color:green");
  else console.error(`Da controllare: ${bad.map((r) => r.suite).join(", ")}`);
  return rows;
}