/* Piezas de interfaz que se arman como HTML (se usan con set:html en los .astro).
   Las ilustraciones son los vectores originales del manual (public/assets/*.svg),
   pintados como máscara CSS para que tomen el color del texto. */
import carta from "../data/carta.json";

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const fmt = (n) => "$" + n.toLocaleString("es-AR", { maximumFractionDigits: 0 });

export const Art = (nombre, cls = "") =>
  `<span class="art ${cls}" style="--src:url('/assets/${nombre}.svg')" aria-hidden="true"></span>`;

export const Logo = (anios = true) =>
  `<span class="logo" role="img" aria-label="Parla">${anios ? '<span class="logo-yr">20</span>' : ""}${Art("logo-parla", "logo-wm")}${anios ? '<span class="logo-yr">21</span>' : ""}</span>`;

let uid = 0;
export function Sello(texto, centro, cls = "") {
  const id = "sp" + ++uid;
  return `<span class="sello ${cls}" aria-hidden="true">
    <svg class="sello-anillo" viewBox="0 0 200 200">
      <defs><path id="${id}" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0"/></defs>
      <text style="font-family:var(--f-label);font-weight:700;font-stretch:125%;font-size:14px;letter-spacing:3px" fill="currentColor">
        <textPath href="#${id}" textLength="486" lengthAdjust="spacing">${texto}</textPath>
      </text>
    </svg>
    ${centro}
  </span>`;
}
export const SelloGrande = (cls) => Sello("PIZZA E CAFFÈ · RÍO CUARTO · PIZZA E CAFFÈ · RÍO CUARTO · ", Art("sombrero", "sello-centro"), cls);
export const SelloPA = (cls = "seal-pa") => Sello("PARLA. PIZZA E CAFFÈ · RÍO CUARTO · DAL 2021 · ", Art("pa", "sello-centro sello-centro--pa"), cls);
export const Gondolero = () => Art("gondolero-copa", "gondolero sway");
export const Carita = (tipo = "pizza", cls = "carita") => Art(tipo === "cafe" ? "carita-cafe" : "carita-pizza", cls);

export const GRABADOS = {
  pizza: Art("carita-pizza", "grabado"),
  cucina: Art("sombrero", "grabado"),
  caffe: Art("carita-cafe", "grabado"),
  bere: Art("gondolero-copa", "grabado"),
  dolci: Art("carita-cafe", "grabado"),
  harinas: Art("carita-pizza", "grabado"),
};

const S = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
export const Corner = (pos) => `<svg class="corner corner--${pos}" viewBox="0 0 44 44" aria-hidden="true" ${S}>
  <path d="M3 40 V3 H40" stroke-width="1.4"/><path d="M8 40 V8 H40" stroke-width="1"/>
  <path d="M8 18 A10 10 0 0 0 18 8" stroke-width="1"/>
  ${[15, 30, 45, 60, 75].map((a) => { const r = (Math.PI * a) / 180; return `<path d="M${(8 + 12 * Math.cos(r)).toFixed(2)} ${(8 + 12 * Math.sin(r)).toFixed(2)} L${(8 + 22 * Math.cos(r)).toFixed(2)} ${(8 + 22 * Math.sin(r)).toFixed(2)}" stroke-width="1"/>`; }).join("")}
</svg>`;

export const ICO = {
  wa: `<svg class="btn-ico" viewBox="0 0 24 24" ${S} stroke-width="1.6" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z" stroke-width="1.2"/></svg>`,
  pin: `<svg class="btn-ico" viewBox="0 0 24 24" ${S} stroke-width="1.6" aria-hidden="true"><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>`,
};

export function Boton({ titulo, sub, href, action, variant = "", icono = "", attrs = "", extraClass = "" }) {
  const cls = "btn" + variant.split(" ").filter(Boolean).map((v) => " btn--" + v).join("") + (extraClass ? " " + extraClass : "");
  const inner = `${icono}<span class="btn-title">${titulo}</span>${sub ? `<span class="btn-sub">${sub}</span>` : ""}`;
  return href
    ? `<a class="${cls}" href="${href}" ${attrs}>${inner}</a>`
    : `<button class="${cls}" type="button" data-action="${action}" ${attrs}>${inner}</button>`;
}

const Badge = (k) => `<span class="badge${k === "casa" ? " badge--casa" : ""}">${carta.badges[k]}</span>`;
export const Aviso = (txt) => `<div class="aviso">${Carita("pizza")}<span>${esc(txt)}</span></div>`;
export const Chip = (g, i) =>
  `<a class="chip" href="#g-${g.id}" data-chip="${g.id}" ${i === 0 ? 'aria-current="true"' : ""}>${g.chip || g.titulo}</a>`;

/* Ítem de carta: simple, con doble precio, adicional (x) o subtítulo (h) */
export function Item(it) {
  if (it.h) return `<h3 class="subhead">${esc(it.h)}</h3>`;
  const dual = it.pp != null;
  const precio = dual
    ? `<span class="price price--dual"><span>Porción ${fmt(it.pp)}</span><span class="sep"> · </span><span>Entera ${fmt(it.p)}</span></span>`
    : it.v ? `<span class="price">${esc(it.v)}</span>`
    : `<span class="price">${fmt(it.p)}${it.unit ? ` <small>${it.unit}</small>` : ""}</span>`;
  const badges = [...(it.star ? ["casa"] : []), ...(it.b || [])];
  return `<article class="item${it.x ? " item--extra" : ""}${it.star ? " is-star" : ""}">
    <div class="item-row${dual ? " item-row--dual" : ""}">
      ${it.star ? Carita(it.star) : ""}<h4 class="item-name">${esc(it.n)}</h4><span class="leader" aria-hidden="true"></span>${precio}
    </div>
    ${it.d ? `<p class="item-desc">${esc(it.d)}</p>` : ""}
    ${badges.length ? `<div class="badges">${badges.map(Badge).join("")}</div>` : ""}
  </article>`;
}
