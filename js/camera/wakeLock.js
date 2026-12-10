// Mantiene lo schermo acceso (Screen Wake Lock API). Se il browser non la supporta non succede nulla.
export function createWakeLock() {
  let sentinel = null; // "gettone" restituito dal browser
  let wanted = false;

  async function acquire() {
    try {
      if ("wakeLock" in navigator) sentinel = await navigator.wakeLock.request("screen");
    } catch {
      sentinel = null; // permesso negato o batteria scarsa: si continua senza
    }
  }

  // Il browser rilascia il blocco quando la pagina va in background: lo si richiede al ritorno.
  function onVisibility() {
    if (wanted && document.visibilityState === "visible") acquire();
  }

  return {
    async enable() {
      wanted = true;
      document.addEventListener("visibilitychange", onVisibility);
      await acquire();
    },
    async disable() {
      wanted = false;
      document.removeEventListener("visibilitychange", onVisibility);
      try { await sentinel?.release(); } catch { /* già rilasciato */ }
      sentinel = null;
    },
  };
}