/**
 * Logger opcional (DEMO). Só ativa se window.FIREBASE_CONFIG estiver preenchido.
 * Registra:
 * - stats/global totals
 * - users/<uid> totals (uid é um id local salvo em localStorage)
 * - events/<autoId> (spin)
 */
export async function initLogger() {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.projectId || cfg.projectId === "COLE_AQUI") return null;

  const [{ initializeApp }, { getFirestore, doc, getDoc, setDoc, updateDoc, increment }] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js"),
  ]);

  const app = initializeApp(cfg);
  const db = getFirestore(app);

  // Local demo UID
  const key = "demo_uid";
  let uid = localStorage.getItem(key);
  if (!uid) {
    uid = "u_" + Math.random().toString(16).slice(2) + Date.now().toString(16);
    localStorage.setItem(key, uid);
  }

  async function ensureGlobal() {
    const ref = doc(db, "stats", "global");
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, { totalBet: 0, totalWin: 0, totalDeposits: 0, totalWithdrawals: 0 });
    }
  }
  async function ensureUser() {
    const ref = doc(db, "users", uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, { email: "", balance: 0, totalBet: 0, totalWin: 0, createdAt: Date.now() });
    }
  }

  await ensureGlobal();
  await ensureUser();

  
async function getRtp() {
  try {
    const snap = await getDoc(doc(db, "config", "game"));
    const rtp = snap.exists() ? Number(snap.data()?.rtp) : 92;
    return Number.isFinite(rtp) ? rtp : 92;
  } catch (e) {
    return 92;
  }
}


  async function logSpin({ bet, win, symbols }) {
    const betN = Number(bet || 0);
    const winN = Number(win || 0);

    await Promise.all([
      updateDoc(doc(db, "stats", "global"), { totalBet: increment(betN), totalWin: increment(winN) }),
      updateDoc(doc(db, "users", uid), { totalBet: increment(betN), totalWin: increment(winN), balance: increment(-betN + winN) })
    ]);

    const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
    await setDoc(doc(db, "events", id), {
      type: "spin",
      uid,
      amount: betN,
      details: { win: winN, symbols },
      createdAt: Date.now()
    });
  }

  return { uid, logSpin, getRtp };
}
