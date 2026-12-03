// Versión del link de WhatsApp para armar en el servidor (páginas estáticas).
// Misma marca de origen que src/scripts/origen.js.
export function linkWhatsappServidor(numero, plantilla, local, origen) {
  const texto = plantilla.replace("{local}", local) + `\n\n(desde la web: ${origen})`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}
