import { classifyCameraError, CAMERA_ERRORS } from "../js/camera/errors.js";
import { startCamera } from "../js/camera/camera.js";

let ok = 0, ko = 0;
function test(name, fn) {
    return Promise.resolve() 
    .then(fn)
    .then(() => { console.log("%c✔ " + name, "color: green"); ok++;})
    .catch((e) => { console.error("✘ " + name + " → " + e.message); ko++;});
}
function equal(a, b) {if (a !== b) throw new Error(`atteso ${b}, ottenuto ${a}`); }


// Lancio: await (await import("./tests/camera.test.js")).run()
export async function run() {
    await test("classifyCameraError traduce i nomi degli errori", () => {
        equal(classifyCameraError({ name: "NotAllowedError" }), "denied");
        equal(classifyCameraError({ name: "NotFoundError"}), "notFound");
        equal(classifyCameraError({name: "NotReadableError" }), "busy");
        equal(classifyCameraError({ name: "UnsupportedError" }), "unsupported");
        equal(classifyCameraError(new Error("boh")), "unknown");
        equal(classifyCameraError(undefined), "unknown");
    });

    await test("ogni codice ha un messaggio in italiano non vuoto", () => {
        for (const code of ["unsupported", "denied", "notFound", "busy", "unknown"]) {
            equal(typeof CAMERA_ERRORS[code], "string");
            equal(CAMERA_ERRORS[code].length > 20, true);
        }
    });

    await test ("senza fotocamera disponibile startCamera segnala 'unsupported' ", async () => {
        //simuliamo un broswer senza mediaDevices (come su http:// non sicuro).
        Object.defineProperties(navigator, "mediaDevices", { value: undefined, configurable: true });
        let name = null;
        try { await startCamera({}); } catch (e) { name = e.name; }
        finally { delete navigator.mediaDevices; } //ripristina il comportamento normale 
        equal(classifyCameraError({ name}), "unsupported");
    });

    console.log (`%cRisultato: ${ok} ok, ${ko} falliti`, `font-weight:bold; color:${ko ? "red" : "green"}`);
    ok = 0; ko = 0;
}
