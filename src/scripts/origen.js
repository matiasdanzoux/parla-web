/* WhatsApp con origen + eventos de medición (GA4 y Meta Pixel, si están cargados).
   Eventos: click_whatsapp (con local y origen), click_como_llegar, click_telefono, view_section, click_novedad. */

export function track(evento, params = {}) {
  if (typeof window.gtag === "function") window.gtag("event", evento, params);
  if (typeof window.fbq === "function") window.fbq("trackCustom", evento, params);
  if (import.meta.env.DEV) console.debug("[track]", evento, params);
}

// Página desde la que se pidió la reserva (ej. "pizzas", "inicio", "locales/parla")
export function origen() {
  const p = location.pathname.replace(/^\/|\/$/g, "");
  return p || "inicio";
}

// Link de WhatsApp con el local y una marca de origen al final del mensaje.
// La marca permite saber, en el chat, desde qué página escribió el cliente.
export function linkWhatsapp(numero, plantilla, local) {
  const texto = plantilla.replace("{local}", local) + `\n\n(desde la web: ${origen()})`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

// Eventos para links que ya existen en el HTML (data-track="click_telefono", etc.)
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-track]");
  if (!t) return;
  track(t.dataset.track, { local: t.dataset.local, origen: origen() });
});
