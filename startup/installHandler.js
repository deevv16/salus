// startup/installHandler.js
// Installed on line 1 of index.js with zero other imports so even import-time
// JavaScript errors are captured before React mounts.

if (
  typeof global !== 'undefined' &&
  global.ErrorUtils &&
  typeof global.ErrorUtils.setGlobalHandler === 'function'
) {
  const prevHandler = global.ErrorUtils.getGlobalHandler
    ? global.ErrorUtils.getGlobalHandler()
    : null;

  global.ErrorUtils.setGlobalHandler((error, isFatal) => {
    const normalized = error instanceof Error ? error : new Error(String(error));
    global.__salusEarlyError = normalized;

    if (typeof global.__salusOnGlobalError === 'function') {
      global.__salusOnGlobalError(normalized);
      return;
    }

    if (prevHandler) {
      prevHandler(error, isFatal);
    }
  });
}
