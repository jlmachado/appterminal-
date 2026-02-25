let bgSound = document.querySelector("#bgSound");
let clickSound = document.querySelector("#clickSound");
let spinSound = document.querySelector("#spinSound");
let spinSound2 = document.querySelector("#spinSound2");
let coinsSound = document.querySelector("#coinsSound");
let win1 = document.querySelector("#win1");
let bigWinSound = document.querySelector("#bigWinSound");
let fogosSound = document.querySelector("#fogosSound");
let levelupSound = document.querySelector("#levelupSound");
let levelupSound2 = document.querySelector("#levelupSound2");

bgSound.volume = 0;
document.querySelector(".start-button").addEventListener("click", () => {
  document.querySelector(".stage1").style.display = "none";
  document.querySelector(".stage2").style.maxHeight = "unset";
  document.querySelector(".stage2").style.maxWidth = "unset";
  document.querySelector(".stage2").style.opacity = "1";
  startVolumeIncrease();
});

function startVolumeIncrease() {
  bgSound.volume = 0.3;
  bgSound.play();

  const targetVolume = 0.6;
  const interval = 100;
  const step = 0.01;

  const intervalId = setInterval(() => {
    if (bgSound.volume < targetVolume) {
      bgSound.volume = Math.min(bgSound.volume + step, targetVolume);
    } else {
      clearInterval(intervalId);
    }
  }, interval);
}

const marquees = document.querySelectorAll(".marquee .marqueeSpace");
let currentIndex = 0;
function updateMarquee() {
  marquees.forEach((marquee) => marquee.classList.add("hidden"));
  marquees[currentIndex].classList.remove("hidden");
  currentIndex = (currentIndex + 1) % marquees.length;
}
updateMarquee();
setInterval(updateMarquee, 8000);


// =======================
// 3x1 RNG Slot (demo)
// =======================
// Each reel has 3 valid stop positions (taken from the original scripted demo).
// We randomly pick a stop for each reel every spin.
const REELS = [
  // reel 1 (col1)
  { stops: ["-41.4%", "-7.8%", "-15%"],  weights: [2, 6, 10] },
  // reel 2 (col2)
  { stops: ["-30%", "0%", "-7.4%"],      weights: [2, 6, 10] },
  // reel 3 (col3)
  { stops: ["-81.8%", "-14.8%", "-26.05%"], weights: [2, 6, 10] },
];

// Paytable for 3-of-a-kind on the single payline (3x1).
// index 0 = rarer / higher payout, index 2 = more common / lower payout
const PAYTABLE_3K = [50, 10, 3];

let isSpinning = false;

function parseMoney(text) {
  // Accepts formats like "R$20.00" or "20.00"
  const cleaned = (text || "").replace(/[^0-9.,]/g, "").replace(",", ".");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function formatMoneyBRL(value) {
  // Simple fixed format (keeps the project lightweight)
  return "R$" + (Number(value) || 0).toFixed(2);
}

function setBet(value){
  const betEl = document.querySelector("#aposta");
  const n = Number(value);
  if (!betEl || !Number.isFinite(n) || n <= 0) return;
  betEl.textContent = formatMoneyBRL(n);
  try { localStorage.setItem("demo_bet", String(n)); } catch(e){}
  document.querySelectorAll(".betBtn").forEach((b) => {
    const v = Number(b.getAttribute("data-bet"));
    b.classList.toggle("active", v === n);
  });
}

function initBetControls(){
  const saved = Number(localStorage.getItem("demo_bet"));
  if (Number.isFinite(saved) && saved > 0) setBet(saved);

  document.querySelectorAll(".betBtn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const v = Number(btn.getAttribute("data-bet"));
      setBet(v);
    });
  });

  // default highlight if none saved
  const betEl = document.querySelector("#aposta");
  const cur = parseMoney(betEl?.textContent) || 2;
  setBet(cur);
}
document.addEventListener("DOMContentLoaded", initBetControls);

function weightedIndex(weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

function stopSpin(column, reelIndex, stopIndex) {
  column.style.animation = "none";
  column.style.transform = "translateY(" + REELS[reelIndex].stops[stopIndex] + ")";
}

document.getElementById("spinButton").addEventListener("click", function (e) {
  if (isSpinning) return;

  const walletEl = document.querySelector("#carteira");
  const totalEl = document.querySelector("#total");
  const betEl = document.querySelector("#aposta");

  const bet = parseMoney(betEl?.textContent) || 2;
  let wallet = parseMoney(walletEl?.textContent);

  if (wallet < bet) {
    // Not enough balance: quick feedback (no alert spam)
    document.querySelector(".allmarquee").style.opacity = "1";
    document.querySelector(".speedlight").style.opacity = "0";
    totalEl.textContent = formatMoneyBRL(0);
    return;
  }

  // Deduct bet up-front (classic slots behavior)
  wallet -= bet;
  walletEl.textContent = formatMoneyBRL(wallet);
  totalEl.textContent = formatMoneyBRL(0);

  isSpinning = true;

  // SFX + visual reset
  clickSound.play();
  spinSound.play();
  document.querySelector(".allmarquee").style.opacity = "1";
  document.querySelector(".speedlight").style.opacity = "0";
  document.querySelector("#ganhoCols1").style.opacity = "0";
  document.querySelector("#ganhoCols2").style.opacity = "0";
  document.querySelector(".ganho").classList.remove("show");

  e.target.classList.add("rotateFaster");
  e.target.blur();
  document.querySelector("body").focus();

  let stars = document.querySelector(".stars");
  stars.classList.add("anim");

  const columns = [
    document.getElementById("col1"),
    document.getElementById("col2"),
    document.getElementById("col3"),
  ];

  // Pick random stop for each reel
// RTP (DEMO): ajusta pesos para pagar menos/mais conforme config no Firestore.
// Default: 92%. Intervalo esperado no admin: 60–120.
let rtp = 92;
try {
  if (
  }
} catch (e) {}

// fator: 60% => 0.7 (paga menos), 92% => 1.0, 120% => 1.25 (paga mais)
const rtpFactor = Math.max(0.7, Math.min(1.25, (Number(rtp) || 92) / 92));

// aplica fator nos pesos: símbolos de payout alto ficam mais prováveis com RTP maior, e vice-versa.
// (indices 0=alto, 1=médio, 2=baixo) — ajuste simples para demo.
const adjustedReels = REELS.map((r) => {
  const w = r.weights.slice();
  if (w.length >= 3) {
    w[0] = w[0] * rtpFactor;               // símbolo melhor
    w[1] = w[1] * Math.sqrt(rtpFactor);    // médio
    w[2] = w[2] * (1 / rtpFactor);         // comum pior
  }
  return { ...r, weights: w };
});

  const stops = adjustedReels.map(r => weightedIndex(r.weights));

  // Start spinning animation
  columns.forEach((col) => {
    col.style.animation = `spin ${0.7}s linear infinite`;
  });

  const cols = document.querySelectorAll(".col");
  cols.forEach((col) => col.classList.add("shinecol"));

  // Stop reels with stagger
  setTimeout(() => stopSpin(columns[0], 0, stops[0]), 2000);
  setTimeout(() => stopSpin(columns[1], 1, stops[1]), 2500);
  setTimeout(() => {
    stopSpin(columns[2], 2, stops[2]);

    // End visuals
    e.target.classList.remove("rotateFaster");
    stars.classList.remove("anim");
    cols.forEach((col) => col.classList.remove("shinecol"));

    // 3x1 payline: win only if all 3 match (same stopIndex)
    let win = 0;
    const is3K = (stops[0] === stops[1] && stops[1] === stops[2]);

    if (is3K) {
      const mult = PAYTABLE_3K[stops[0]] || 0;
      win = bet * mult;
    }

    if (win > 0) {
      win1.play();
      wallet += win;
      walletEl.textContent = formatMoneyBRL(wallet);
      totalEl.textContent = formatMoneyBRL(win);

      // Small win UI
      document.querySelector(".allmarquee").style.opacity = "0";
      document.querySelector(".speedlight").style.opacity = "0.2";
      document.querySelector(".ganho").classList.add("show");
      document.querySelector("#ganhoCols1").style.opacity = "1";

      // Big win overlay for bigger prizes
      if (win >= bet * 50) {
        setTimeout(() => {
          coinsSound.play();
          bgSound.volume = 0.3;
          document.querySelector("#ganhoCols1").style.opacity = "0";
          document.querySelector(".grandeGanho").style.display = "block";
          document.querySelector(".grandeGanho").style.opacity = "1";
          // animate up to the integer part (keeps original effect)
          count(0, Math.round(win), "cont1");
        }, 800);
      }
    } else {
      // No win: keep total at 0, restore subtle speedlight
      totalEl.textContent = formatMoneyBRL(0);
      document.querySelector(".allmarquee").style.opacity = "1";
      document.querySelector(".speedlight").style.opacity = "0.1";
    }

// (Opcional) Log de métricas no Firestore (DEMO)
// Só funciona se você preencher /firebase-config.js
try {
  const betAmount = bet;
  const winAmount = win;
  const resultSymbols = stops.slice(); // índices finais de cada rolo
  if (
  }
} catch (err) {}

    isSpinning = false;
  }, 3000);
});



function count(start, finish, div) {
  let count = parseInt(start);
  let moreCount = parseInt(start);
  const interval = 40; // 0.5 segundos

  const counterElement = document.getElementById(div);

  const intervalId = setInterval(() => {
    count++;
    counterElement.textContent =
      "R$ " + count + "." + moreCount.toString().padStart(2, "0");

    if (count == 1) {
      document.querySelector(".grandeGanho").classList.add("explode");
      coinsSound.play();
      levelupSound.play();
    }
    if (count == 10) {
      document.querySelector(".grandeGanho").classList.remove("explode");
    }

    if (count >= parseInt(finish)) {
      clearInterval(intervalId);
    }
    if (count == 45) {
      document.querySelector("#grandeGanhoImg").style.display = "none";
      document.querySelector("#megaGanhoImg").style.display = "block";
      document.querySelector(".grandeGanho").classList.add("explode");
      document.querySelector(".grandeGanho").style.backgroundColor =
        "rgba(0,0,0,0.9)";
      document.querySelector(".bgGanho").classList.add("mixed");
      spinSound2.play();
      levelupSound2.play();
    }
    if (count == 70) {
      document.querySelector(".grandeGanho").classList.remove("explode");
      document.querySelector(".btnFim").style.display = "block";
    }
    if (count == 99) {
      document
        .querySelector(".grandeGanho")
        .classList.add("explode", "pinkBright");
      document.querySelector("#megaGanhoImg").style.display = "none";
      document.querySelector("#superMegaGanhoImg").style.display = "block";
      fogosSound.play();
      bigWinSound.play();
      document.querySelector(".btnFim").style.opacity = "1";
      document.querySelector(".circle").classList.add("lastCircle");
    }
    if (count == 100) {
      counterElement.innerText = "R$ 100.00";
      counterElement.style.top = "130px";
      counterElement.style.fontSize = "90px";
      document.querySelector("#cont2").style.display = "flex";
      document.querySelector("#cont2").style.top = "270px";
    }
  }, interval);

  const intervalId2 = setInterval(() => {
    moreCount++;
    if (moreCount >= 99) {
      moreCount = 0;
    }
  }, interval / 20);
}
