# parla-web

Web de **Parla · Pizza e Caffè** (Río Cuarto, Gruppo Marrero). Astro + GitHub + Netlify, Método Roaming.
Reemplaza a https://parla.framer.website/.

## Ver en local

```
npm install
npm run dev        # http://localhost:4321
npm run build      # genera dist/
```

## Dónde se edita cada cosa

| Archivo | Para qué |
|---|---|
| `src/data/carta.json` | Toda la carta: categorías, secciones, platos, precios, avisos y fotos. |
| `src/data/sitio.json` | Locales (dirección, horarios, teléfono, Maps), WhatsApp de reservas de cada local, novedades de la home, grupo, crédito de agencia. `null` = dato pendiente. |
| `src/pages/[categoria].astro` | Páginas de la carta: `/pizzas`, `/cocina`, `/cafeteria`, `/bebidas`, `/postres`, `/harinas-alternativas`. |
| `src/pages/locales/[local].astro` | `/locales/parla` y `/locales/parla-oeste`, con JSON-LD `Restaurant`. |
| `src/components/Foto.astro` | Muestra la foto local (`/img/...`) con su ancho y alto. Las fotos ilustran algunas secciones, no todas: sin foto no se muestra nada. `posicion` opcional (ej. `"50% 80%"`) elige qué parte se ve en escritorio, donde el recorte es más apaisado. |
| `src/scripts/origen.js` | WhatsApp con origen (página desde la que escriben) y eventos de medición. |
| `src/lib/ui.js` | Piezas de interfaz: logo, sellos, ilustraciones, ítems de carta. |
| `public/assets/*.svg` | Vectores originales del manual de marca (logo, PA, sombrero, caritas, gondolero). |
| `netlify.toml` | Build, headers y redirecciones 301 desde las URLs de Framer. |

### Ítems de la carta
`n` nombre · `d` descripción · `p` precio · `pp` precio porción · `unit` unidad · `b` etiquetas (`veggie`, `keto`, `alt`, `compartir`, `demora`) · `star` destacado con carita (`pizza` | `cafe`) · `x` adicional · `h` subtítulo · `v` precio como texto.

### Fotos
1. Convertir HEIC a JPG fuera del repo (`_herramientas/convertir.mjs`, con `heic-convert`).
2. Sumar la foto a `scripts/fotos-parla.json` (tipo `portada`, `cuadrada` u `og`; `foco` opcional).
3. `npm run fotos` → WebP sin metadatos ni GPS en `public/img/`.
4. Poner el `src`, `alt`, `ancho` y `alto` en `carta.json`.

Una sola foto: `node scripts/fotos.mjs foto.jpg nombre-descriptivo portada`.

## Variables de Netlify

| Variable | Valor |
|---|---|
| `SITE_URL` | Dirección del sitio (provisoria de Netlify hasta tener dominio). |
| `PUBLIC_INDEXAR` | **No cargarla hasta el lanzamiento.** Sin ella: `noindex`, robots.txt bloquea todo y los pendientes se ven en naranja. |
| `PUBLIC_GA4_ID` | ID de GA4 (`G-…`). |
| `PUBLIC_META_PIXEL_ID` | ID del Meta Pixel. |

Eventos: `click_whatsapp` (local, origen), `click_como_llegar`, `click_telefono`, `view_section`, `click_novedad`.

## Reglas
- No usar "sin TACC": "harinas alternativas" + "Si tenés celiaquía, avisanos antes de pedir".
- Sin WiFi en la web.
- Crédito de agencia apagado (`creditoAgencia.mostrar: false`) hasta el OK del cliente.
- Netlify Free: 300 créditos/mes, 15 por deploy. Juntar cambios y hacer un push por tanda.
