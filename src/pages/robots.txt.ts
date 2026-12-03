import type { APIRoute } from "astro";

// Sin PUBLIC_INDEXAR=true el sitio no se indexa (borrador en la dirección provisoria de Netlify).
export const GET: APIRoute = ({ site }) => {
  const indexar = import.meta.env.PUBLIC_INDEXAR === "true";
  const cuerpo = indexar
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap-index.xml", site)}\n`
    : `User-agent: *\nDisallow: /\n`;
  return new Response(cuerpo, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
