// ====== KİŞİYE ÖZEL AYARLAR ======
const PERSON_NAME = "Meryem Büyük";
const MESSAGE = "Benim Biriciğim Bir Tane Anneciğim";
const SECRET = "1977";

// Renk kontrolü (kırmızı/pembe tonu)
const HEART_COLOR = "#6b0012"; // iPhone kırmızısı gibi
// İstersen daha koyu kırmızı: "#e60026"
// İstersen pembe: "#ff3c78"
// ================================

const beat = document.getElementById("beat");


const lockContent = document.getElementById("lockContent");
const loveContent = document.getElementById("loveContent");


const lockCard = document.getElementById("lockCard");
const loveCard = document.getElementById("loveCard");
const pass = document.getElementById("pass");
const btn = document.getElementById("btn");
const err = document.getElementById("err");
const nameLine = document.getElementById("nameLine");
const msgLine = document.getElementById("msgLine");
const replay = document.getElementById("replay");

const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

let rafId = null;

// --- yardımcılar ---
function normalize(s) {
  return (s || "").trim();
}

function shake(el) {
  el.animate(
    [
      { transform: "translateX(0px)" },
      { transform: "translateX(-8px)" },
      { transform: "translateX(8px)" },
      { transform: "translateX(-6px)" },
      { transform: "translateX(6px)" },
      { transform: "translateX(0px)" }
    ],
    { duration: 380, iterations: 1 }
  );
}

function fitCanvas() {
  // Retina/telefonlarda bulanıklığı önler
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const rect = canvas.getBoundingClientRect();

  canvas.width = Math.floor(rect.width * dpr);
  canvas.height = Math.floor(rect.height * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", () => {
  if (!loveCard.classList.contains("hidden")) {
    fitCanvas();
  }
});

// --- giriş ---
function unlock() {
  const entered = normalize(pass.value);

  if (entered !== SECRET) {
    err.textContent = "Ayip Ya Bunuda Bil Bildirimi Geldi Bana Bittin Sen";
    shake(lockCard);
    return;
  }
  // Kalp sesi başlasın
beat.volume = 0.9;
beat.play();

// Nabız animasyonu ver
canvas.classList.add("pulse");


  err.textContent = "";
  lockCard.classList.add("hidden");
  loveCard.classList.remove("hidden");

  nameLine.textContent = `${PERSON_NAME}…`;
  msgLine.textContent = MESSAGE;
  
  // Animasyon sınıflarını sıfırla (tekrar basınca da çalışsın)
nameLine.className = "title fade-in-up fade-delay-1";
msgLine.className  = "sub fade-in-up fade-delay-2 breathe";

  fitCanvas();
  startHeartAnimation();
}

btn.addEventListener("click", unlock);
pass.addEventListener("keydown", (e) => {
  if (e.key === "Enter") unlock();
});

replay.addEventListener("click", () => {
  fitCanvas();
  startHeartAnimation(true);
  // Stagger animasyonunu yeniden başlatmak için class'ı resetle
loveContent.classList.remove("stagger");
void loveContent.offsetWidth; // reflow
loveContent.classList.add("stagger");
});

// --- KALP ÇİZİMİ: tam, simetrik ve kesilmez ---
// Parametrik kalp (klasik) -> sonra canvas'a ölçekleyip ortalarız
function heartPoint(t) {
  // x,y yaklaşık [-16..16], [-17..13] bandında
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);
  return { x, y };
}

function drawFullHeart(fillAlpha = 1) {
  const w = canvas.getBoundingClientRect().width;
  const h = canvas.getBoundingClientRect().height;

  // Kalbin canvas'a sığması için güvenli ölçek
  const margin = 24; // kenarlardan boşluk
  const availableW = Math.max(100, w - margin * 2);
  const availableH = Math.max(100, h - margin * 2);

  // Kalbin gerçek boyutları yaklaşık 32 genişlik, 30 yükseklik
  // (parametrik aralık içinde)
  const scale = Math.min(availableW / 34, availableH / 32);

  const cx = w / 2;
  const cy = h / 2 - 30; // hafif aşağı

  ctx.save();
  ctx.beginPath();

  // Kalp path'i
  const steps = 520;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const p = heartPoint(t);

    const px = cx + p.x * scale;
    const py = cy - p.y * scale; // y ekseni ters

    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }

  ctx.closePath();

  // Hafif parıltı + dolgu
  ctx.globalAlpha = fillAlpha;
  ctx.shadowColor = HEART_COLOR;
  ctx.shadowBlur = 18;

  ctx.fillStyle = HEART_COLOR;
  ctx.fill();
  ctx.restore();
}

// --- Basit, şık bir “pulse” animasyonu ---
// (Parçacık yok; temiz, romantik, stabil)
function startHeartAnimation(reset = false) {
  if (rafId) cancelAnimationFrame(rafId);

  let t = reset ? 0 : 0;

  function frame() {
    const w = canvas.getBoundingClientRect().width;
    const h = canvas.getBoundingClientRect().height;

    // arka planı temizle (tam temizlik)
    ctx.clearRect(0, 0, w, h);

    // Pulse (0.92 - 1.05 arası)
    t += 0.035;
    const pulse = 0.92 + 0.13 * (0.5 + 0.5 * Math.sin(t));

    // Hafif arka glow
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = HEART_COLOR;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // Kalbi ölçeklemek için canvas transform
    ctx.save();
    const cx = w / 2;
    const cy = h / 2 - 30;
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    ctx.translate(-cx, -cy);

    drawFullHeart(1);
    ctx.restore();

    rafId = requestAnimationFrame(frame);
  }

  frame();
}
