# Kinetia

Web app (HTML, CSS, JavaScript) che unisce controllo della postura con la fotocamera,
gioco (monete, livelli, boss) e quiz di educazione alimentare.
Progetto di Ingegneria del Software, gruppo 17.

## Avvio in locale
```bash
python3 -m http.server 8000
```
Apri `http://localhost:8000`. Con `?dev=1` si attivano i pulsanti di simulazione e le misure di collaudo.

## Test
Con l'app aperta, nella console del browser:
```js
await (await import("./tests/run-all.js")).runAll()
```

## Privacy
Il video è elaborato solo sul dispositivo: nessun fotogramma viene inviato o salvato.
Non c'è registrazione. Si salvano in locale solo monete, livello e progressi.

## Fonti dei quiz
- OMS, *Healthy diet* (scheda informativa) – https://www.who.int/news-room/fact-sheets/detail/healthy-diet
- CREA, *Linee guida per una sana alimentazione*, revisione 2018 – https://www.crea.gov.it/web/alimenti-e-nutrizione/-/linee-guida-per-una-sana-alimentazione-2018
- ISS Progetto Cuore, brochure sull'alimentazione – https://www.cuore.iss.it/prevenzione/pdf/brochure-alimentazione.pdf