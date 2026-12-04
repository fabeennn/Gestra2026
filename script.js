const CONFIG = {
  apiUrl: "https://script.google.com/macros/s/AKfycbxraxvABabjWsS8S_T4dFribMAXrMZgVq-6xwsteAHA20NKkjrA9cLfQTFtFHlP0ATY/exec",
  eventName: "Pagelaran Sastra 2026",
  location: "Auditorium Driyarkara, Sanata Dharma",
  contactWa: "089620331891",
  contactName: "Susji",
  dateText: "Sabtu, 5 Desember 2026",
  maxPerOrder: 10,
  testMode: false,
  sendTimeoutMs: 45000,
  slowHintMs: 12000,
  bank: {
    name: "Mandiri",
    number: "1360034685690",
    holder: "a.n. Theresia Dian Anggara Kasih"
  },
  qrisImage: "qris.jpg",
  demoCodes: {
    TINGANG2026: { type: "bundle", label: "Bundling - Couple" },
    "26TINGANG": { type: "bundle", label: "Bundling - Tripple" },
    "2026TINGANG": { type: "bundle", label: "Bundling - Squad" },
    FLASH26: { type: "flash" }
  },
  tickets: [
    { id: "eb", group: "earlybird", label: "Early Bird", name: "Early Bird", price: 30000, quota: 50, size: 1, enabled: false, ended: true, start: "2026-10-05T15:00:00+07:00", end: "2026-10-12T15:00:00+07:00" },
    { id: "rg-hudoq", group: "reguler", tier: "Reguler", label: "Reguler - Hudoq", name: "Hudoq", price: 30000, quota: 350, size: 1, enabled: true, start: "2026-10-12T15:00:00+07:00", end: "2026-12-10T23:59:00+07:00" },
    { id: "rg-pelajar", group: "pelajar", tier: "Reguler Pelajar", label: "Reguler Pelajar - Hudoq", name: "Hudoq", price: 25000, quota: 350, shareWith: "Reguler - Hudoq", size: 1, enabled: true, start: "2026-10-12T15:00:00+07:00", end: "2026-12-10T23:59:00+07:00" },
    { id: "rg-majau", group: "reguler", tier: "VIP", label: "VIP - Majau", name: "Majau", price: 41500, quota: 100, size: 1, enabled: true, start: "2026-10-12T15:00:00+07:00", end: "2026-12-10T23:59:00+07:00" },
    { id: "rg-datun", group: "reguler", tier: "VVIP", label: "VVIP - Datun Julud", name: "Datun Julud", price: 61500, quota: 100, size: 1, enabled: true, start: "2026-10-12T15:00:00+07:00", end: "2026-12-10T23:59:00+07:00" },
    { id: "bd-couple", group: "bundling", label: "Bundling - Couple", name: "Couple", price: 65000, quota: 50, size: 2, enabled: true, start: "2026-11-01T15:00:00+07:00", end: "2026-12-10T23:59:00+07:00" },
    { id: "bd-tripple", group: "bundling", label: "Bundling - Tripple", name: "Tripple", price: 100000, quota: 45, size: 3, enabled: true, start: "2026-11-01T15:00:00+07:00", end: "2026-12-10T23:59:00+07:00" },
    { id: "bd-squad", group: "bundling", label: "Bundling - Squad", name: "Squad", price: 170000, quota: 45, size: 5, enabled: true, start: "2026-11-01T15:00:00+07:00", end: "2026-12-10T23:59:00+07:00" },
    { id: "fs-hudoq", group: "flash", label: "Flash Sale - Hudoq", name: "Hudoq", price: 31500, quota: 50, size: 1, enabled: false, start: "2026-11-20T15:00:00+07:00", end: "2026-11-21T15:00:00+07:00" },
    { id: "fs-majau", group: "flash", label: "Flash Sale - Majau", name: "Majau", price: 41500, quota: 50, size: 1, enabled: false, start: "2026-11-20T15:00:00+07:00", end: "2026-11-21T15:00:00+07:00" },
    { id: "fs-datun", group: "flash", label: "Flash Sale - Datun Julud", name: "Datun Julud", price: 61500, quota: 50, size: 1, enabled: false, start: "2026-11-20T15:00:00+07:00", end: "2026-11-21T15:00:00+07:00" }
  ]
};

const $ = (s) => document.querySelector(s);
const rp = (n) => "Rp " + Number(n).toLocaleString("id-ID");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const state = {
  selected: null,
  qty: 1,
  promo: null,
  people: [],
  idx: 0,
  proof: null,
  cards: []
};
let stock = {};
let pollTimer = null;

// ---- Animasi pembuka halaman pilih tiket (1 frame = 1/30 detik) ----
let introToken = 0;
let introPending = false;
function playTicketIntro() {
  const token = ++introToken;
  // Catatan: sengaja tidak mengikuti "kurangi animasi" milik HP (sering aktif otomatis lewat hemat baterai).
  const grid = document.querySelector("#ticketGrid .grid");
  if (!grid || !grid.animate) return;
  const F = 1000 / 30;
  const cards = [...grid.children];
  const modern = window.CSS && CSS.supports && CSS.supports("translate", "1px"); // HP lama: pakai transform

  // 1. Kartu muncul berurutan dari bawah (selisih 4 frame): Y +150 -> -10 -> 0, ease out.
  cards.forEach((c, i) => {
    c.animate(
      modern
        ? [
            { translate: "0 150px", opacity: 0, offset: 0 },
            { translate: "0 -10px", opacity: 1, offset: 8 / 12 },
            { translate: "0 0", opacity: 1, offset: 1 }
          ]
        : [
            { transform: "translateY(150px)", opacity: 0, offset: 0 },
            { transform: "translateY(-10px)", opacity: 1, offset: 8 / 12 },
            { transform: "translateY(0)", opacity: 1, offset: 1 }
          ],
      { duration: 12 * F, delay: i * 4 * F, easing: "ease-out", fill: "backwards" }
    );
  });
  let t = (Math.max(cards.length - 1, 0) * 4 + 12) * F;

  // 2. Sorotan kartu GESTRA BANTING HARGA: zoom 100% -> 112% (miring -2 derajat) -> 110%.
  const hot = grid.querySelector(".tcard.banting.open");
  if (hot && modern) {
    hot.animate(
      [
        { scale: 1, rotate: "0deg", offset: 0 },
        { scale: 1.12, rotate: "-2deg", offset: 0.6 },
        { scale: 1.1, rotate: "0deg", offset: 1 }
      ],
      { duration: 500, delay: t, easing: "ease-out", fill: "backwards" }
    );
    t += 500;
  }

  // 2b. Sorotan kolom kode promo: kotak membesar sebentar, placeholder diketik (typewriter).
  const box = document.querySelector("#view-tickets .promo");
  const input = $("#promoInput");
  if (box) box.animate([{ scale: 1 }, { scale: 1.03 }, { scale: 1 }], { duration: 600, delay: t, easing: "ease-out" });
  if (input && !input.value) {
    const full = input.getAttribute("data-ph") || input.placeholder;
    input.setAttribute("data-ph", full);
    input.placeholder = "";
    let n = 0;
    const typer = setInterval(() => {
      if (token !== introToken || document.activeElement === input || input.value) {
        clearInterval(typer);
        input.placeholder = full;
        return;
      }
      n++;
      input.placeholder = full.slice(0, n);
      if (n >= full.length) clearInterval(typer);
    }, 30);
    // pastikan placeholder tidak kosong sebelum mengetik dimulai
    setTimeout(() => { if (token !== introToken) input.placeholder = full; }, 0);
    t += full.length * 30 + 400;
  }

  // 4. Penutup: geser horizontal pelan untuk memperlihatkan tiket lain (batal jika pengguna menyentuh).
  setTimeout(() => {
    if (token !== introToken) return;
    const max = grid.scrollWidth - grid.clientWidth;
    if (max < 20) return;
    let cancelled = false;
    const stop = () => { cancelled = true; grid.style.scrollSnapType = ""; };
    ["pointerdown", "wheel", "touchstart", "keydown"].forEach((ev) => grid.addEventListener(ev, stop, { once: true, passive: true }));
    grid.style.scrollSnapType = "none";
    const start = performance.now();
    const down = 1500, up = 900;
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const step = (now) => {
      if (cancelled || token !== introToken) { grid.style.scrollSnapType = ""; return; }
      const e = now - start;
      if (e < down) grid.scrollLeft = max * ease(e / down);
      else if (e < down + 400) grid.scrollLeft = max;
      else if (e < down + 400 + up) grid.scrollLeft = max * (1 - ease((e - down - 400) / up));
      else { grid.scrollLeft = 0; grid.style.scrollSnapType = ""; return; }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, t);
}

function showView(id) {
  const views = [...document.querySelectorAll(".view")];
  const cur = views.find((v) => !v.hidden);
  const next = document.getElementById(id);
  if (cur === next) return;
  clearInterval(pollTimer);
  const token = (showView.token = (showView.token || 0) + 1);
  const swap = () => {
    if (token !== showView.token) return;
    views.forEach((v) => {
      v.hidden = v !== next;
      v.classList.remove("leaving", "enter");
    });
    window.scrollTo({ top: 0 });
    next.classList.add("enter");
    if (id === "view-tickets") {
      introPending = true;
      if (document.querySelector("#ticketGrid .grid .tcard")) {
        introPending = false;
        playTicketIntro();
      }
      pollTimer = setInterval(async () => {
        await loadStock();
        renderTickets();
      }, 30000);
    }
  };
  if (cur) {
    cur.classList.add("leaving");
    setTimeout(swap, 250);
  } else {
    swap();
  }
}

function showLoader(msg, sub) {
  $("#loaderText").textContent = msg;
  $("#loaderSub").textContent = sub || "Mohon tunggu sebentar";
