import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const cfg = window.FIREBASE_CONFIG;
const $ = (id) => document.getElementById(id);

function terminalToEmail(terminal) {
  // email fake para usar o Firebase Auth
  return `${terminal}@terminal.demo`;
}

function assertConfigured() {
  if (!cfg || !cfg.projectId || cfg.projectId === "COLE_AQUI") {
    $("status").textContent = "⚠️ Configure o Firebase em /firebase-config.js";
    return false;
  }
  return true;
}

let app, auth, db;

function init() {
  if (!assertConfigured()) return;
  app = initializeApp(cfg);
  auth = getAuth(app);
  db = getFirestore(app);

  $("btnLogin")?.addEventListener("click", async () => {
    $("status").textContent = "Entrando...";
    try {
      const terminal = ($("terminal").value || "").trim();
      const password = $("password").value || "";
      if (!terminal || !password) throw new Error("Informe terminal e senha.");

      await signInWithEmailAndPassword(auth, terminalToEmail(terminal), password);

      // Optional: ensure user exists in Firestore (created by admin)
      const u = auth.currentUser;
      const snap = await getDoc(doc(db, "users", u.uid));
      if (!snap.exists()) {
        $("status").textContent = "Usuário não cadastrado no sistema. Fale com o admin.";
        await signOut(auth);
        return;
      }

      $("status").textContent = "OK. Abrindo o jogo...";
      window.location.href = "/index.html";
    } catch (e) {
      $("status").textContent = e?.message || "Erro ao entrar";
    }
  });

  $("btnLogout")?.addEventListener("click", async () => {
    try { await signOut(auth); } catch(e){}
  });

  onAuthStateChanged(auth, (user) => {
    if (user) {
      $("status").textContent = "Logado: " + (user.email || user.uid);
    }
  });
}
init();
