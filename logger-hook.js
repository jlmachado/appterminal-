import { initLogger } from "./firebase-logger.js";

// Expose a global hook the game can call without breaking when logger disabled.
window.__fortuneLogger = null;
initLogger().then((logger) => {
  window.__fortuneLogger = logger;
}).catch(() => {
  window.__fortuneLogger = null;
});
