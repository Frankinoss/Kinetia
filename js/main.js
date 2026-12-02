import {registerScreen, startRouter } from "./router.js";
import {renderDisclaimer} from "./screens/disclaimer.js";
import {renderHome} from "./screens/home.js";
import {renderSettings} from "./screens/settings.js";
import {getState} from "./screens/settings.js";

registerScreen("disclaimer", renderDisclaimer);
registerScreen("home", renderHome);
registerScreen("settings", renderSettings);

//Finché l'avvertenza non è accettata, l'unica schermata raggiungibile è "disclaimer"

function guard(name) {
    if (!getState().disclaimerAccepted && name !== "disclaimer") return "disclaimer";
    return name;
}

startRouter(document.getElementById("app"), guard);
