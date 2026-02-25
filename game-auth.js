import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

const cfg = window.FIREBASE_CONFIG;

export function requireAuth() {
  if (!cfg || !cfg.projectId || cfg.projectId === "COLE_AQUI") return; // no firebase: allow demo

  const app = initializeApp(cfg);
  const auth = getAuth(app);

  onAuthStateChanged(auth, (user) => {
    if (!user) {
      window.location.href = "/login.html";
    }
  });
}
