// Batas akhir penjualan Reguler, VIP, VVIP, Promo Pelajar dan Bundling. Untuk memperpanjang, cukup ubah tanggal ini.
const SALE_END = "2026-12-10T23:59:00+07:00";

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
    { id: "rg-hudoq", group: "reguler", tier: "Reguler", label: "Reguler - Hudoq", name: "Hudoq", price: 30000, quota: 350, size: 1, enabled: true, start: "2026-10-12T15:00:00+07:00", end: SALE_END },
    { id: "rg-pelajar", group: "pelajar", tier: "Reguler Pelajar", label: "Reguler Pelajar - Hudoq", name: "Hudoq", price: 25000, quota: 350, shareWith: "Reguler - Hudoq", size: 1, enabled: true, start: "2026-10-12T15:00:00+07:00", end: SALE_END },
    { id: "rg-majau", group: "reguler", tier: "VIP", label: "VIP - Majau", name: "Majau", price: 41500, quota: 100, size: 1, enabled: true, start: "2026-10-12T15:00:00+07:00", end: SALE_END },
    { id: "rg-datun", group: "reguler", tier: "VVIP", label: "VVIP - Datun Julud", name: "Datun Julud", price: 61500, quota: 100, size: 1, enabled: true, start: "2026-10-12T15:00:00+07:00", end: SALE_END },
    { id: "bd-couple", group: "bundling", label: "Bundling - Couple", name: "Couple", price: 65000, quota: 50, size: 2, enabled: true, start: "2026-11-01T15:00:00+07:00", end: SALE_END },
    { id: "bd-tripple", group: "bundling", label: "Bundling - Tripple", name: "Tripple", price: 100000, quota: 45, size: 3, enabled: true, start: "2026-11-01T15:00:00+07:00", end: SALE_END },
    { id: "bd-squad", group: "bundling", label: "Bundling - Squad", name: "Squad", price: 170000, quota: 45, size: 5, enabled: true, start: "2026-11-01T15:00:00+07:00", end: SALE_END },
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
  $("#loader").hidden = false;
}

function hideLoader() {
  $("#loader").hidden = true;
}

const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 2600);
}

async function loadStock() {
  if (!CONFIG.apiUrl) {
    stock = {};
    return;
  }
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    const r = await fetch(CONFIG.apiUrl + "?action=stock", { signal: ctrl.signal });
    clearTimeout(timer);
    const d = await r.json();
    if (d.ok) stock = d.sold || {};
  } catch (e) {
    toast("Gagal memuat sisa kursi. Coba muat ulang halaman.");
  }
}

function getTicket(id) {
  return CONFIG.tickets.find((t) => t.id === id);
}
function getTicketByLabel(label) {
  return CONFIG.tickets.find((t) => t.label === label);
}
function leftOf(t) {
  // Promo pelajar memakai kuota Reguler (Hudoq) yang sama.
  return Math.max(0, t.quota - (stock[t.shareWith || t.label] || 0));
}
function isStudent(t) {
  return !!t && t.group === "pelajar";
}
function ticketState(t) {
  if (t.ended) return "ended";
  if (!t.enabled) return "soon";
  if (!CONFIG.testMode) {
    const now = Date.now();
    if (now < Date.parse(t.start)) return "soon";
    if (now > Date.parse(t.end)) return "ended";
  }
  if (leftOf(t) <= 0) return "soldout";
  return "open";
}
function tagOf(t) {
  if (t.group === "earlybird") return "Terbatas";
  if (t.group === "reguler") return t.tier || "Reguler";
  if (t.group === "bundling") return "Bundling";
  if (t.group === "pelajar") return "Promo Pelajar";
  return "Flash sale";
}
function priceHidden(t) {
  return t.group !== "earlybird" && ticketState(t) === "soon";
}
function isBundle(t) {
  return t.group === "bundling";
}
function totalOf(t, qty) {
  return isBundle(t) ? t.price : t.price * qty;
}

function visibleGroups() {
  const groups = [
    { title: "Early Bird", cls: "", list: CONFIG.tickets.filter((t) => t.group === "earlybird") },
    { title: "Reguler", cls: "", list: CONFIG.tickets.filter((t) => t.group === "pelajar").concat(CONFIG.tickets.filter((t) => t.group === "reguler")) }
  ];
  if (state.promo && state.promo.type === "flash") {
    groups.unshift({ title: "Flash sale", cls: "flash", list: CONFIG.tickets.filter((t) => t.group === "flash") });
  }
  return groups;
}

// Judul & label kartu hanya untuk halaman pemilihan tiket. Email dan bagian lain tetap memakai nama Reguler.
function cardTag(t) {
  return t.id === "rg-hudoq" ? "GESTRA BANTING HARGA" : tagOf(t);
}
function cardName(t) {
  return isStudent(t) ? "Pelajar" : t.name;
}

function cardHtml(t) {
  const st = ticketState(t);
  const left = leftOf(t);
  const pct = Math.round((left / t.quota) * 100);
  const btnText = { open: "Pilih tiket", soon: "Segera hadir", ended: "Periode berakhir", soldout: "Habis terjual" }[st];
  const unit = isBundle(t) ? "/ paket " + t.size + " orang" : "/ orang";
  const stockLabel = isBundle(t) ? "Sisa paket" : "Sisa kursi";
  const hide = priceHidden(t);
  return `
    <article class="tcard ${st}${t.id === "rg-hudoq" ? " banting" : ""}">
      <div class="top">
        <span class="tag">${t.id === "rg-hudoq" ? "&#9733; " : ""}${esc(cardTag(t))}${t.id === "rg-hudoq" ? " &#9733;" : ""}</span>
        <h3 class="${cardName(t).length > 9 ? "long" : ""}">${esc(cardName(t))}</h3>
        ${hide ? '<p class="price hidden-price">Harga segera diumumkan</p>' : `<p class="price">${t.group === "earlybird" && st === "ended" ? "Rp 00.000" : rp(t.price)} <small>${unit}</small></p>`}
        ${isStudent(t) ? '<p class="tnote">Wajib upload foto Kartu pelajar</p>' : ""}
      </div>
      ${hide || st === "ended" ? "" : `<div class="stock">
        <div><span>${stockLabel}</span><span>${st === "soon" ? "-" : left + " / " + t.quota}</span></div>
        <div class="bar"><i class="${pct <= 20 ? "low" : ""}" style="width:${st === "soon" ? 0 : pct}%"></i></div>
      </div>`}
      <button class="btn" data-id="${t.id}" ${st === "open" ? "" : "disabled"}>${btnText}</button>
    </article>`;
}

// Tiket yang masih berjalan tampil lebih dulu, yang sudah berakhir di paling belakang.
function orderedTickets() {
  const all = visibleGroups().flatMap((g) => g.list);
  return all.filter((t) => ticketState(t) !== "ended").concat(all.filter((t) => ticketState(t) === "ended"));
}

function renderTickets() {
  const sel = state.selected && getTicket(state.selected);
  if (sel && ticketState(sel) !== "open") {
    state.selected = null;
    closeModal("modalQty");
    closeModal("modalConfirm");
    toast("Tiket " + sel.name + " sudah tidak tersedia.");
  }
  const oldGrid = document.querySelector("#ticketGrid .grid");
  const keepScroll = oldGrid ? oldGrid.scrollLeft : 0;
  $("#ticketGrid").innerHTML = `<div class="grid">${orderedTickets().map(cardHtml).join("")}</div>`;
  $("#ticketGrid").querySelectorAll("button[data-id]").forEach((b) => b.addEventListener("click", () => selectTicket(b.dataset.id)));
  const newGrid = document.querySelector("#ticketGrid .grid");
  if (newGrid) newGrid.scrollLeft = keepScroll;
  if (introPending && newGrid && !$("#view-tickets").hidden) {
    introPending = false;
    playTicketIntro();
  }
}

function openModal(id) {
  const m = $("#" + id);
  m.hidden = false;
  const ok = m.querySelector(".btn-red");
  if (ok) ok.focus();
}

function closeModal(id) {
  $("#" + id).hidden = true;
}

function selectTicket(id) {
  const t = getTicket(id);
  state.selected = id;
  state.qty = isBundle(t) ? t.size : 1;
  renderQtyModal();
  openModal("modalQty");
}

// Keluar dari mode bundling: kode dilepas, tampilan kembali normal.
function leaveBundle() {
  if (!(state.promo && state.promo.type === "bundle")) return;
  state.promo = null;
  state.selected = null;
  $("#promoInput").value = "";
  $("#promoMsg").textContent = "";
  $("#promoMsg").className = "promo-msg";
  renderTickets();
}

function renderQtyModal() {
  const t = currentTicket();
  const bundle = isBundle(t);
  $("#mqCancel").textContent = bundle ? "Kembali" : "Batal";
  $("#mqOk").textContent = bundle ? "Pilih paket ini" : "Lanjut";
  const max = maxQty(t);
  $("#mqTag").textContent = tagOf(t);
  $("#mqTitle").textContent = t.name;
  $("#mqPrice").textContent = rp(t.price) + (bundle ? " / paket " + t.size + " orang" : " / orang");
  $("#mqCtrl").hidden = bundle;
  const stu = isStudent(t);
  $("#mqInfo").hidden = !(bundle || stu);
  $("#mqInfo").innerHTML = stu
    ? "<b>Promo pelajar khusus tiket Reguler (Hudoq).</b> Wajib upload foto kartu pelajar untuk setiap pemesan."
    : "<b>Paket bundling ini hanya untuk tiket kategori Reguler (Hudoq).</b>";
  $("#mqVal").textContent = state.qty;
  $("#mqMinus").disabled = state.qty <= 1;
  $("#mqPlus").disabled = state.qty >= max;
  $("#mqNote").textContent = bundle ? "Paket untuk " + t.size + " orang" : state.qty >= max ? "Batas pembelian tercapai" : "Pilih jumlah tiket";
  $("#mqTotal").textContent = rp(totalOf(t, state.qty));
}

function categoryName(t) {
  if (t.group === "bundling") return "Bundling " + t.name;
  if (t.group === "flash") return "Flash sale " + t.name;
  if (t.group === "pelajar") return "Reguler Pelajar " + t.name;
  if (t.group === "reguler") return (t.tier || "Reguler") + " " + t.name;
  return t.name;
}

function renderConfirm() {
  const t = currentTicket();
  const n = state.qty;
  $("#cfText").innerHTML = isBundle(t)
    ? `Kamu akan memesan paket <b>${esc(categoryName(t))}</b> untuk <b>${n} orang</b>.<br><small>Paket bundling hanya berlaku untuk tiket kategori Reguler.</small>`
    : `Kamu akan memesan tiket kategori <b>${esc(categoryName(t))}</b> sebanyak <b>${n} tiket</b>.` +
      (isStudent(t) ? "<br><small>Selanjutnya kamu perlu mengunggah foto kartu pelajar di setiap data pemesan.</small>" : "");
  $("#cfTotal").textContent = rp(totalOf(t, n));
}

function maxQty(t) {
  return Math.max(1, Math.min(CONFIG.maxPerOrder, leftOf(t)));
}

async function applyPromo() {
  const code = $("#promoInput").value.toUpperCase().replace(/\s+/g, "");
  const msg = $("#promoMsg");
  if (!code) {
    msg.className = "promo-msg bad";
    msg.textContent = "Masukkan kode promo dulu.";
    return;
  }
  msg.className = "promo-msg";
  msg.textContent = "Memeriksa kode...";
  let res;
  try {
    if (CONFIG.apiUrl) {
      const r = await fetch(CONFIG.apiUrl + "?action=code&code=" + encodeURIComponent(code));
      res = await r.json();
    } else {
      const d = CONFIG.demoCodes[code];
      res = d ? Object.assign({ ok: true }, d) : { ok: false, message: "Kode tidak ditemukan." };
    }
  } catch (e) {
    msg.className = "promo-msg bad";
    msg.textContent = "Tidak bisa terhubung ke server. Coba lagi.";
    return;
  }
  if (!res.ok) {
    msg.className = "promo-msg bad";
    msg.textContent = res.message || "Kode tidak valid.";
    return;
  }
  state.promo = { code, type: res.type, label: res.label || null };
  state.selected = null;
  await loadStock();
  if (res.type === "bundle") {
    const t = getTicketByLabel(res.label);
    const st = t ? ticketState(t) : "soon";
    if (st === "open") {
      msg.className = "promo-msg ok";
      msg.textContent = "Kode diterima. Paket " + t.name + " untuk " + t.size + " orang.";
      renderTickets();
      selectTicket(t.id); // tampilkan paket bundling dalam popup
      return;
    }
    msg.className = "promo-msg bad";
    msg.textContent = st === "soldout" ? "Kode valid, tetapi paket ini sudah habis." : "Kode valid, tetapi paket ini belum dibuka atau sudah berakhir.";
  } else {
    msg.className = "promo-msg ok";
    msg.textContent = "Kode flash sale diterima. Harga spesial tampil di bawah.";
  }
  renderTickets();
}

function currentTicket() {
  return getTicket(state.selected);
}

function goData() {
  const t = currentTicket();
  const n = state.qty;
  const old = state.people;
  state.people = Array.from({ length: n }, (_, i) => old[i] || { email: "", nama: "", hp: "", instansi: "", info: "" });
  state.idx = 0;
  state.cards = isStudent(t) ? (state.cards || []).slice(0, n) : [];
  renderPerson();
  showView("view-data");
}

function renderPerson() {
  const t = currentTicket();
  const n = state.people.length;
  const i = state.idx;
  const p = state.people[i];
  $("#dataStepLabel").textContent = "Langkah 2 dari 3" + (n > 1 ? " - Pemesan " + (i + 1) + " dari " + n : "");
  $("#dataTitle").textContent = n > 1 ? "Data pemesan ke-" + (i + 1) : "Data pemesan";
  $("#dataDots").innerHTML = n > 1 ? Array.from({ length: n }, (_, k) => `<i class="${k < i ? "done" : k === i ? "on" : ""}"></i>`).join("") : "";
  $("#sumKategori").textContent = categoryName(t);
  $("#sumKe").textContent = i + 1 + " dari " + n;
  $("#sumTotal").textContent = rp(totalOf(t, n));
  $("#fEmail").value = p.email;
  $("#fNama").value = p.nama;
  $("#fHp").value = p.hp;
  $("#fInstansi").value = p.instansi;
  $("#fInfo").value = p.info;
  const stuMode = isStudent(t);
  $("#studentField").hidden = !stuMode;
  showCard(stuMode ? state.cards[i] : null);
  $("#btnDataNext").textContent = i < n - 1 ? "Simpan dan lanjut ke orang ke-" + (i + 2) : "Simpan dan lanjut ke pembayaran";
  document.querySelectorAll("#personForm input").forEach((el) => el.classList.remove("invalid"));
  document.querySelectorAll("[data-err]").forEach((el) => (el.textContent = ""));
}

function validatePerson() {
  const v = {
    email: $("#fEmail").value.trim(),
    nama: $("#fNama").value.trim(),
    hp: $("#fHp").value.trim(),
    instansi: $("#fInstansi").value.trim(),
    info: $("#fInfo").value.trim()
  };
  const digits = v.hp.replace(/\D/g, "");
  const errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.email = "Masukkan alamat email yang valid.";
  if (v.nama.length < 3) errors.nama = "Isi nama lengkap sesuai identitas.";
  if (digits.length < 9 || digits.length > 15) errors.hp = "Isi nomor HP dengan 9 sampai 15 angka.";
  if (!v.instansi) errors.instansi = "Isi asal institusi.";
  if (!v.info) errors.info = "Isi dari mana kamu tahu acara ini.";
  if (isStudent(currentTicket()) && !state.cards[state.idx]) errors.card = "Upload foto kartu pelajar dulu.";
  document.querySelector('[data-err="card"]').textContent = errors.card || "";
  const map = { email: "#fEmail", nama: "#fNama", hp: "#fHp", instansi: "#fInstansi", info: "#fInfo" };
  Object.keys(map).forEach((k) => {
    $(map[k]).classList.toggle("invalid", !!errors[k]);
    document.querySelector(`[data-err="${k}"]`).textContent = errors[k] || "";
  });
  return Object.keys(errors).length ? null : v;
}

function goPay() {
  const t = currentTicket();
  const n = state.people.length;
  const kategori = categoryName(t);
  $("#paySummary").innerHTML =
    state.people.map((p) => `<div class="person"><b>${esc(p.nama)}</b><small>${esc(kategori)} - ${esc(p.instansi)}</small></div>`).join("") +
    `<div class="sum-total"><span>Total bayar</span><b>${rp(totalOf(t, n))}</b></div>`;
  $("#bankName").textContent = CONFIG.bank.name;
  $("#bankHolder").textContent = CONFIG.bank.holder;
  $("#bankNumber").textContent = CONFIG.bank.number;
  $("#qrisImg").src = CONFIG.qrisImage;
  $("#proofErr").textContent = "";
  $("#submitErr").textContent = "";
  showView("view-pay");
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error("Gagal membaca file"));
    r.readAsDataURL(file);
  });
}

function showCard(c) {
  $("#cardPreview").hidden = !c;
  if (c) $("#cardPreview").src = c.dataUrl;
  $("#cardText").textContent = c ? "Foto terpilih. Klik foto ini untuk menggantinya." : "Klik untuk upload foto kartu pelajar";
  $("#cardDrop").classList.toggle("has", !!c);
}

async function handleCard(file) {
  const err = document.querySelector('[data-err="card"]');
  err.textContent = "";
  if (!file) return;
  if (!/^image\//.test(file.type) && !/\.(heic|heif)$/i.test(file.name)) {
    err.textContent = "File harus berupa foto (JPG, PNG, HEIC).";
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    err.textContent = "Ukuran foto maksimal 8 MB.";
    return;
  }
  state.cards[state.idx] = await compressImage(file, 1100, 0.78);
  showCard(state.cards[state.idx]);
}

function compressImage(file, maxSide, quality) {
  return new Promise(async (resolve) => {
    const raw = await readAsDataUrl(file);
    const img = new Image();
    img.onload = () => {
      const max = maxSide || 1400;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      resolve({ dataUrl: c.toDataURL("image/jpeg", quality || 0.82), mime: "image/jpeg", name: file.name.replace(/\.[^.]+$/, "") + ".jpg" });
    };
    img.onerror = () => resolve({ dataUrl: raw, mime: file.type || "image/jpeg", name: file.name });
    img.src = raw;
  });
}

async function handleFile(file) {
  const err = $("#proofErr");
  err.textContent = "";
  if (!file) return;
  if (!/^image\//.test(file.type) && !/\.(heic|heif)$/i.test(file.name)) {
    err.textContent = "File harus berupa foto (JPG, PNG, HEIC).";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    err.textContent = "Ukuran foto maksimal 5 MB.";
    return;
  }
  state.proof = await compressImage(file);
  $("#proofPreview").src = state.proof.dataUrl;
  $("#proofPreview").hidden = false;
  $("#dropText").textContent = "Foto terpilih. Klik foto ini untuk menggantinya.";
  $("#dropzone").classList.add("has");
}

let sending = false;

function netFailure() {
  const err = new Error("net");
  err.net = true;
  return err;
}

// Satu kali kirim dengan batas waktu. Balasan bukan JSON, jaringan putus, atau timeout
// semuanya dianggap gagal jaringan (aman diulang karena requestId sama dikenali server).
async function postOrder(payload) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), CONFIG.sendTimeoutMs || 45000);
  try {
    const r = await fetch(CONFIG.apiUrl, { method: "POST", body: JSON.stringify(payload), signal: ctrl.signal });
    const text = await r.text();
    try {
      return JSON.parse(text);
    } catch (e) {
      throw netFailure();
    }
  } catch (e) {
    throw e && e.net ? e : netFailure();
  } finally {
    clearTimeout(timer);
  }
}

// requestId tetap sama selama isi pesanan sama, jadi pengiriman ulang tidak tercatat dua kali.
function requestIdFor(t) {
  const sig = [t.label, JSON.stringify(state.people), state.proof.dataUrl.length, state.proof.dataUrl.slice(-48), state.cards.map((c) => (c ? c.dataUrl.length : 0)).join(",")].join("|");
  if (!state.requestId || state.reqSig !== sig) {
    state.requestId = "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    state.reqSig = sig;
  }
  return state.requestId;
}

async function submitOrder() {
  if (sending) return;
  const t = currentTicket();
  if (!state.proof) {
    $("#proofErr").textContent = "Upload bukti pembayaran dulu.";
    return;
  }
  sending = true;
  $("#submitErr").textContent = "";
  $("#btnSubmit").disabled = true;
  showLoader("Mengirim pemesanan...", "Jangan tutup halaman ini");
  const slowTimer = setTimeout(() => {
    $("#loaderSub").textContent = "Koneksi terasa lambat. Mohon tunggu, jangan tutup halaman ini.";
  }, CONFIG.slowHintMs || 12000);
  const payload = {
    ticketLabel: t.label,
    qty: state.people.length,
    promoCode: state.promo ? state.promo.code : "",
    people: state.people.map((p, i) => {
      const c = state.cards[i];
      return isStudent(t) && c ? Object.assign({}, p, { card: { name: c.name, mime: c.mime, data: c.dataUrl.split(",")[1] } }) : p;
    }),
    requestId: requestIdFor(t),
    proof: { name: state.proof.name, mime: state.proof.mime, data: state.proof.dataUrl.split(",")[1] }
  };
  try {
    let res;
    if (CONFIG.apiUrl) {
      res = await postOrder(payload);
    } else {
      await new Promise((ok) => setTimeout(ok, 900));
      res = { ok: true, orderCode: "PBSI-DEMO-0000", total: totalOf(t, payload.qty) };
    }
    if (!res.ok) throw new Error(res.message || "Pemesanan gagal diproses.");
    finish(res, t);
  } catch (e) {
    if (e && e.net) {
      openModal("modalNet");
    } else {
      $("#submitErr").textContent = (e && e.message) || "Terjadi kesalahan. Coba lagi.";
      await loadStock();
    }
  } finally {
    clearTimeout(slowTimer);
    hideLoader();
    $("#btnSubmit").disabled = false;
    sending = false;
  }
}

function finish(res, t) {
  state.requestId = null;
  state.reqSig = null;
  const n = state.people.length;
  $("#doneCode").textContent = res.orderCode;
  $("#doneKategori").textContent = categoryName(t);
  $("#doneQty").textContent = isBundle(t) ? "1 paket (" + n + " orang)" : n + " tiket";
  $("#doneName").textContent = state.people[0].nama + (n > 1 ? " +" + (n - 1) + " lainnya" : "");
  $("#doneDate").textContent = CONFIG.dateText;
  $("#doneLoc").textContent = CONFIG.location;
  $("#doneEvent").textContent = CONFIG.eventName;
  $("#doneTotal").textContent = rp(res.total);
  const emails = [...new Set(state.people.map((p) => p.email))];
  $("#doneMail").textContent = "Bukti pemesanan dikirim ke " + emails.join(", ") + ". Cek juga folder spam.";
  showView("view-done");
}

function resetAll() {
  state.selected = null;
  state.qty = 1;
  state.promo = null;
  state.people = [];
  state.idx = 0;
  state.proof = null;
  state.cards = [];
  $("#promoInput").value = "";
  $("#promoMsg").textContent = "";
  $("#proofPreview").hidden = true;
  $("#proofInput").value = "";
  $("#dropText").textContent = "Klik atau seret foto bukti transfer ke sini";
  $("#dropzone").classList.remove("has");
  showView("view-home");
}

// wa.me butuh kode negara: 08xxx / 8xxx / +62xxx semuanya jadi 62xxx.
function waNumber(raw) {
  let d = String(raw || "").replace(/\D/g, "");
  if (d.indexOf("00") === 0) d = d.slice(2);
  if (d.indexOf("0") === 0) d = "62" + d.slice(1);
  else if (d.indexOf("8") === 0) d = "62" + d;
  return d;
}

function initHome() {
  document.title = CONFIG.eventName + " - Tiket";
  $("#eventName").textContent = CONFIG.eventName;
  $("#metaDate").textContent = CONFIG.dateText;
  $("#metaLocation").textContent = CONFIG.location;
  const btn = $("#btnContact");
  btn.href = "https://wa.me/" + waNumber(CONFIG.contactWa) + "?text=" + encodeURIComponent("Halo panitia " + CONFIG.eventName + ", saya ingin bertanya.");
  btn.title = "Hubungi " + CONFIG.contactName + " via WhatsApp";
  btn.setAttribute("aria-label", "Hubungi " + CONFIG.contactName + " via WhatsApp");
}

document.querySelectorAll(".js-buy").forEach((b) => b.addEventListener("click", async () => {
  showView("view-tickets");
  $("#ticketGrid").innerHTML = "";
  showLoader("Memuat tiket...", "Mohon tunggu sebentar");
  await Promise.all([loadStock(), sleep(600)]);
  hideLoader();
  renderTickets();
}));
$("#btnBackHome").addEventListener("click", () => showView("view-home"));
$("#btnPromo").addEventListener("click", applyPromo);
$("#promoInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") applyPromo();
});
$("#mqMinus").addEventListener("click", () => {
  if (state.qty > 1) state.qty--;
  renderQtyModal();
});
$("#mqPlus").addEventListener("click", () => {
  const t = currentTicket();
  if (t && state.qty < maxQty(t)) state.qty++;
  renderQtyModal();
});
$("#mqCancel").addEventListener("click", () => {
  state.selected = null;
  closeModal("modalQty");
  leaveBundle();
});
$("#mqOk").addEventListener("click", () => {
  renderConfirm();
  closeModal("modalQty");
  openModal("modalConfirm");
});
$("#cfBack").addEventListener("click", () => {
  closeModal("modalConfirm");
  renderQtyModal();
  openModal("modalQty");
});
$("#cfOk").addEventListener("click", async () => {
  if ($("#cfOk").disabled) return;
  $("#cfOk").disabled = true;
  closeModal("modalConfirm");
  showLoader("Menyiapkan formulir...", "Mohon tunggu sebentar");
  try {
    await Promise.all([loadStock(), sleep(600)]);
  } finally {
    hideLoader();
    $("#cfOk").disabled = false;
  }
  const t = currentTicket();
  if (!t || ticketState(t) !== "open") {
    state.selected = null;
    renderTickets();
    toast("Tiket sudah tidak tersedia.");
    return;
  }
  if (!isBundle(t) && state.qty > leftOf(t)) state.qty = leftOf(t);
  goData();
});
document.querySelectorAll(".modal").forEach((m) =>
  m.addEventListener("click", (e) => {
    if (e.target === m) {
      if (m.id !== "modalNet") state.selected = null;
      m.hidden = true;
      if (m.id === "modalQty") leaveBundle();
    }
  })
);
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  document.querySelectorAll(".modal").forEach((m) => {
    if (!m.hidden) {
      if (m.id !== "modalNet") state.selected = null;
      m.hidden = true;
      if (m.id === "modalQty") leaveBundle();
    }
  });
});
let savingPerson = false;
$("#personForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (savingPerson) return;
  const v = validatePerson();
  if (!v) return;
  savingPerson = true;
  state.people[state.idx] = v;
  const last = state.idx >= state.people.length - 1;
  showLoader(last ? "Menyiapkan pembayaran..." : "Menyimpan data...", "Mohon tunggu sebentar");
  await sleep(600);
  hideLoader();
  savingPerson = false;
  if (!last) {
    state.idx++;
    renderPerson();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    goPay();
  }
});
$("#btnDataBack").addEventListener("click", () => {
  if (state.idx > 0) {
    state.idx--;
    renderPerson();
  } else {
    showView("view-tickets");
    renderTickets();
  }
});
$("#btnPayBack").addEventListener("click", () => {
  state.idx = state.people.length - 1;
  renderPerson();
  showView("view-data");
});
$("#btnCopy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(CONFIG.bank.number);
    toast("Nomor rekening disalin");
  } catch (e) {
    toast("Salin manual: " + CONFIG.bank.number);
  }
});

const dz = $("#dropzone");
dz.addEventListener("click", () => $("#proofInput").click());
dz.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    $("#proofInput").click();
  }
});
dz.addEventListener("dragover", (e) => {
  e.preventDefault();
  dz.classList.add("over");
});
dz.addEventListener("dragleave", () => dz.classList.remove("over"));
dz.addEventListener("drop", (e) => {
  e.preventDefault();
  dz.classList.remove("over");
  handleFile(e.dataTransfer.files[0]);
});
$("#proofInput").addEventListener("change", (e) => handleFile(e.target.files[0]));
$("#btnSubmit").addEventListener("click", submitOrder);
$("#cardDrop").addEventListener("click", () => $("#cardInput").click());
$("#cardDrop").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    $("#cardInput").click();
  }
});
$("#cardInput").addEventListener("click", (e) => e.stopPropagation());
$("#cardInput").addEventListener("change", async (e) => {
  await handleCard(e.target.files[0]);
  e.target.value = "";
});
$("#netClose").addEventListener("click", () => closeModal("modalNet"));
$("#netRetry").addEventListener("click", () => {
  closeModal("modalNet");
  submitOrder();
});
$("#btnAgain").addEventListener("click", resetAll);
$("#btnCopyCode").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("#doneCode").textContent);
    toast("Kode tiket disalin");
  } catch (e) {
    toast("Salin manual: " + $("#doneCode").textContent);
  }
});

initHome();
