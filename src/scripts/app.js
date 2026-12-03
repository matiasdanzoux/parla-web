/* Interacción: menú, selector de local (reservar / cómo llegar), novedades y chips de la carta. */
import { track, linkWhatsapp } from "./origen.js";

const $ = (s, el = document) => el.querySelector(s);
const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const datos = JSON.parse($("#datos-parla").textContent);

const ICO_WA = `<svg class="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z" stroke-width="1.2"/></svg>`;
const ICO_PIN = `<svg class="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>`;

/* ---------- Capas: menú y bottom sheet ---------- */
const menu = $("#menu");
const sheet = $("#bsheet");
const scrim = $("#scrim");
const burger = $(".burger");
let lastFocus = null;

function openLayer(el) {
  lastFocus = document.activeElement;
  el.classList.add("is-open");
  scrim.classList.add("is-open");
  if (el === menu) burger.setAttribute("aria-expanded", "true");
  el.focus();
}
function closeLayers() {
  [menu, sheet].forEach((l) => l.classList.remove("is-open"));
  scrim.classList.remove("is-open");
  burger.setAttribute("aria-expanded", "false");
  if (lastFocus) lastFocus.focus({ preventScroll: true });
}

/* ---------- Selector de local ---------- */
function openLocales(modo) {
  const reservar = modo === "reservar";
  $("#bsheet-title").textContent = reservar ? "Reservá tu mesa" : "Dónde estamos";
  $("#bsheet-sub").textContent = reservar ? "¿A qué Parla venís? Te respondemos por WhatsApp." : "Elegí el local para ver dirección, horarios y cómo llegar.";
  $("#bsheet-note").textContent = "Pizza e Caffè · Río Cuarto, Córdoba";
  $("#sedes").innerHTML = datos.locales
    .map((l) => {
      if (reservar) {
        const href = linkWhatsapp(datos.wa, datos.mensaje, l.nombre);
        return `<a class="btn sede" href="${href}" target="_blank" rel="noopener" data-wa data-local="${l.slug}">${ICO_WA}<span class="btn-title">${l.nombre}</span><span class="btn-sub">Por WhatsApp</span></a>`;
      }
      return `<a class="btn sede" href="/locales/${l.slug}">${ICO_PIN}<span class="btn-title">${l.nombre}</span><span class="btn-sub">Ver dirección y horarios →</span></a>`;
    })
    .join("");
  openLayer(sheet);
}

/* ---------- Novedades (carrusel de la home) ---------- */
const slides = [...document.querySelectorAll(".novita-slide")];
const dots = [...document.querySelectorAll("[data-dot]")];
let novIdx = 0;
let novTimer = null;
function showNovita(i) {
  novIdx = (i + slides.length) % slides.length;
  slides.forEach((s, k) => {
    const on = k === novIdx;
    s.setAttribute("aria-hidden", on ? "false" : "true");
    on ? s.removeAttribute("tabindex") : s.setAttribute("tabindex", "-1");
  });
  dots.forEach((d, k) => d.setAttribute("aria-current", String(k === novIdx)));
}
if (slides.length > 1 && !reduceMotion()) novTimer = setInterval(() => showNovita(novIdx + 1), 5500);

/* ---------- Chips de la carta: marcan el grupo visible ---------- */
const chips = $(".chips");
if (chips) {
  const setActive = (gid) =>
    chips.querySelectorAll(".chip").forEach((c) => {
      const on = c.dataset.chip === gid;
      c.setAttribute("aria-current", on ? "true" : "false");
      if (on) chips.scrollTo({ left: c.offsetLeft - 16, behavior: reduceMotion() ? "auto" : "smooth" });
    });
  const spy = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.dataset.group)),
    { rootMargin: "-125px 0px -65% 0px" }
  );
  document.querySelectorAll("[data-group]").forEach((s) => spy.observe(s));
}

const seccion = document.body.querySelector("[data-seccion]");
if (seccion) track("view_section", { section: seccion.dataset.seccion });

/* ---------- Clicks ---------- */
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-action]");
  if (a) {
    const act = a.dataset.action;
    if (act === "reservar") { closeLayers(); openLocales("reservar"); }
    else if (act === "llegar") openLocales("llegar");
    else if (act === "cerrar") closeLayers();
    return;
  }
  const wa = e.target.closest("[data-wa]");
  if (wa) { track("click_whatsapp", { local: wa.dataset.local, tipo: "reserva" }); setTimeout(closeLayers, 150); }

  const nov = e.target.closest("[data-novita]");
  if (nov) track("click_novedad", { novedad: nov.dataset.novita });

  const dot = e.target.closest("[data-dot]");
  if (dot) { showNovita(+dot.dataset.dot); clearInterval(novTimer); }

  const chip = e.target.closest("[data-chip]");
  if (chip) {
    e.preventDefault();
    document.getElementById("g-" + chip.dataset.chip)?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth" });
    history.replaceState(null, "", "#g-" + chip.dataset.chip);
  }
});

burger.addEventListener("click", () => openLayer(menu));
scrim.addEventListener("click", closeLayers);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLayers(); });
