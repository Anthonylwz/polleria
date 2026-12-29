/* La Chacra · lógica de la web. Los datos se editan en datos.js */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia("(prefers-reduced-motion: reduce)");
const S = n => "S/ " + n.toFixed(2);
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plano = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

/* ---------- Iconos ---------- */
const TRAZOS = {
  bolsa: '<path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
  casa: '<path d="m4 11 8-7 8 7v9h-5v-6H9v6H4v-9Z"/>',
  carta: '<path d="M7 3v7a2.5 2.5 0 0 1-5 0V3M4.500 3v18M20 21V3c-3 1-4.500 4-4.500 8v3H20"/>',
  lugar: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
  luna: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500Z"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300 19 19M19 5l-1.700 1.700M6.700 17.300 5 19"/>',
  mas: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', cerrar: '<path d="m6 6 12 12M18 6 6 18"/>',
  izq: '<path d="m15 5-7 7 7 7"/>', der: '<path d="m9 5 7 7-7 7"/>', flecha: '<path d="M4 12h16M14 6l6 6-6 6"/>',
  lupa: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 5 5"/>',
  corazon: '<path d="M12 20S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11-8.500 11Z"/>',
  chat: '<path d="M3.500 20.500 5 16.200a8.500 8.500 0 1 1 3.200 3L3.500 20.500Z"/><path d="M9 8.500c-.6 3.500 3 7 6.500 6.500l.5-1.800-2-1-1 .8c-1-.4-1.600-1-2-2l.8-1-1-2L9 8.500Z"/>',
  tel: '<path d="M5 3h4l1.500 5L8 9.500a13 13 0 0 0 6.500 6.500L16 13.500l5 1.500v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
  basura: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', enviar: '<path d="M12 15V3M7.500 7 12 3l4.500 4M5 13v7h14v-7"/>',
  pausa: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M7 4.500v15L19.500 12 7 4.500Z"/>', dado: '<path d="M3 7h3.500c4.500 0 6.500 10 11 10H21M3 17h3.500c1.700 0 3-1.400 4.200-3.200M21 7h-3.500c-1.600 0-2.800 1.200-4 2.900M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  copiar: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V4H4v11h5"/>'
};
document.body.insertAdjacentHTML("afterbegin", `<svg hidden style="display:none">${Object.entries(TRAZOS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("")}</svg>`);
const ic = (n, c = "") => `<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

/* ---------- Datos ---------- */
const plato = id => PLATOS.find(p => p.id === (Object.hasOwn(ALIAS, id) ? ALIAS[id] : id));
const precio = (p, op = 0) => p.opciones ? p.opciones[op].precio : p.precio;
const desde = p => p.opciones ? Math.min(...p.opciones.map(o => o.precio)) : p.precio;
const img = (p, t = 400) => `imagenes/platos/${p.foto}-${t}.webp`;
const foto = (p, tam, alt = "") => `<img src="${img(p)}" ${p.grande ? `srcset="${img(p)} 400w, ${img(p, 800)} 800w" sizes="${tam}"` : ""} alt="${esc(alt)}" width="400" height="400"`;
const url = p => `detalle.html?id=${encodeURIComponent(p.id)}`;
const wa = t => `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(t)}`;

const guarda = {
  lee(k, d) { try { return JSON.parse(localStorage.getItem("chacra_" + k)) ?? d; } catch { return d; } },
  pon(k, v) { try { localStorage.setItem("chacra_" + k, JSON.stringify(v)); } catch { /* modo privado */ } }
};

/* ---------- Horario (hora de Perú) ---------- */
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const h12 = h => `${Math.floor(h) % 12 || 12}${h % 1 ? ":30" : ""} ${h < 12 || h >= 24 ? "a. m." : "p. m."}`;
function ahora() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: NEGOCIO.zona, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts().map(x => [x.type, x.value]));
  const fecha = `${p.year}-${p.month}-${p.day}`;
  return { fecha, dia: new Date(fecha + "T12:00:00Z").getUTCDay(), hora: +p.hour + p.minute / 60 };
}
function estado() {
  const { dia, hora } = ahora(), hoy = NEGOCIO.horario[dia], man = NEGOCIO.horario[(dia + 1) % 7];
  if (hora >= hoy.abre && hora < hoy.cierra) return { abierto: true, txt: "Abierto", mas: `cierra ${h12(hoy.cierra)}` };
  return { abierto: false, txt: "Cerrado", mas: hora < hoy.abre ? `abre hoy ${h12(hoy.abre)}` : `abre mañana ${h12(man.abre)}` };
}
const horasHTML = () => {
  const d = ahora().dia;
  return `<ul class="horas">${[1, 2, 3, 4, 5, 6, 0].map(i => `<li class="${i === d ? "hoy" : ""}"><span>${DIAS[i][0].toUpperCase() + DIAS[i].slice(1)}</span><span class="num">${h12(NEGOCIO.horario[i].abre)} – ${h12(NEGOCIO.horario[i].cierra)}</span></li>`).join("")}</ul>`;
};
function pintaEstado() {
  const e = estado();
  $$(".estado").forEach(b => { b.classList.toggle("abierto", e.abierto); b.innerHTML = `<span class="punto"></span><span>${e.txt}<span class="largo"> · ${e.mas}</span></span>`; });
}

/* ---------- Avisos ---------- */
const avisos = document.createElement("div");
avisos.className = "avisos"; avisos.setAttribute("role", "status"); avisos.popover = "manual";
document.body.append(avisos);
let tAviso;
function aviso(t, accion, fn) {
  clearTimeout(tAviso);
  avisos.innerHTML = `<div class="aviso"><span>${esc(t)}</span>${accion ? `<button type="button">${accion}</button>` : ""}</div>`;
  if (avisos.matches(":popover-open")) avisos.hidePopover();
  avisos.showPopover(); // por encima del pedido abierto
  const quita = () => { avisos.firstChild?.classList.add("fuera"); setTimeout(() => avisos.matches(":popover-open") && avisos.firstChild?.classList.contains("fuera") && avisos.hidePopover(), 260); };
  if (accion) $("button", avisos).onclick = () => { clearTimeout(tAviso); fn(); quita(); };
  tAviso = setTimeout(quita, accion ? 6000 : 2600);
}

/* ---------- Pedido ---------- */
const limpia = l => (Array.isArray(l) ? l : []).filter(x => { const p = x && plato(x.id); return p && Number.isInteger(x.n) && x.n > 0 && x.n < 100 && (p.opciones ? !!p.opciones[x.op] : x.op === 0); }).map(x => ({ id: x.id, op: x.op, n: x.n, nota: String(x.nota || "").slice(0, 140) }));
let pedido = limpia(guarda.lee("pedido", [])), enviado = false;
const clave = x => `${x.id}|${x.op}|${x.nota}`;
const total = () => pedido.reduce((s, x) => s + precio(plato(x.id), x.op) * x.n, 0);
const cuantos = () => pedido.reduce((s, x) => s + x.n, 0);
const cantidad = (id, op) => pedido.find(x => x.id === id && x.op === op && !x.nota)?.n || 0;
function cambio() { guarda.pon("pedido", pedido); pintaCuenta(); pintaPedido(); document.dispatchEvent(new Event("pedido")); }
function suma(id, op = 0, n = 1, nota = "") {
  const x = pedido.find(y => y.id === id && y.op === op && y.nota === nota);
  if (x) { x.n = Math.min(99, x.n + n); if (x.n < 1) pedido.splice(pedido.indexOf(x), 1); }
  else if (n > 0) pedido.push({ id, op, n, nota });
  enviado = false; cambio();
}
function pintaCuenta() {
  const n = cuantos();
  $$(".cuenta").forEach(c => {
    const antes = c.textContent; c.textContent = n; c.hidden = !n;
    if (antes !== "" && antes !== String(n) && n) { c.classList.remove("salta"); void c.offsetWidth; c.classList.add("salta"); }
  });
  $$("[data-pedido]").forEach(b => b.setAttribute("aria-label", `Ver pedido, ${plural(n, "producto", "productos")}`));
}
function vuela(desdeEl) {
  const meta = $$("[data-pedido]").find(b => b.offsetParent || b.getClientRects().length);
  if (calmo.matches || !desdeEl || !meta) return;
  const a = desdeEl.getBoundingClientRect(), b = meta.getBoundingClientRect(), t = Math.min(130, a.width);
  const c = new Image(); c.src = desdeEl.currentSrc || desdeEl.src; c.className = "vuela"; c.width = c.height = t; c.alt = "";
  c.style.cssText = `left:${a.left + a.width / 2 - t / 2}px;top:${a.top + a.height / 2 - t / 2}px;width:${t}px;height:${t}px`;
  document.body.append(c);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  c.animate([{ transform: "none" }, { transform: `translate(${dx * .45}px,${dy * .45 - 70}px) scale(.72) rotate(100deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.12) rotate(230deg)`, opacity: .5 }], { duration: 620, easing: "cubic-bezier(.45,.05,.5,1)" }).finished.finally(() => c.remove());
}

document.body.insertAdjacentHTML("beforeend", `
<dialog class="com" id="com" aria-labelledby="com-tit"><div class="com-i">
  <div class="com-c"><h2 id="com-tit">Tu pedido</h2><button class="redondo" type="button" data-cierra aria-label="Cerrar pedido">${ic("cerrar")}</button></div>
  <div class="com-s"><div id="com-l"></div>
    <form id="com-f" novalidate>
      <fieldset class="modo"><legend class="vh">Cómo lo quieres</legend>
        <label><input type="radio" name="modo" value="llevar"><span>Para llevar</span></label>
        <label><input type="radio" name="modo" value="delivery"><span>Delivery</span></label></fieldset>
      <label class="campo"><span>Tu nombre</span><input class="ent" name="nombre" autocomplete="name" maxlength="60" required></label>
      <div class="campo" id="com-d"><label><span style="font-weight:600;display:block;margin-bottom:7px">Dirección de entrega</span><input class="ent" name="dir" autocomplete="street-address" maxlength="140" placeholder="Calle, número y referencia"></label></div>
      <label class="campo"><span>Comentario <small>(opcional)</small></span><textarea class="ent" name="nota" rows="2" maxlength="240"></textarea></label>
    </form></div>
  <div class="com-p"><div class="com-t"><span>Total</span><span class="num" id="com-t"></span></div>
    <a class="btn pri ancho" id="com-e" target="_blank" rel="noopener">${ic("chat")}Enviar por WhatsApp</a><small id="com-n"></small></div>
</div></dialog>`);
const com = $("#com"), form = $("#com-f");
const cli = { modo: "llevar", nombre: "", dir: "", ...guarda.lee("cliente", {}) };
form.modo.value = cli.modo === "delivery" ? "delivery" : "llevar"; form.nombre.value = cli.nombre; form.dir.value = cli.dir;

function pintaPedido() {
  const hay = pedido.length > 0, l = $("#com-l"), foco = document.activeElement?.dataset?.k && [document.activeElement.dataset.k, document.activeElement.dataset.d];
  form.hidden = !hay; $(".com-p").hidden = !hay;
  if (!hay) {
    const u = limpia(guarda.lee("ultimo", []));
    l.innerHTML = `<div class="com-v"><img src="imagenes/fogata.webp" alt=""><h3>Todavía no hay nada en la brasa</h3><p>Agrega platos desde la carta y envía el pedido por WhatsApp.</p><a class="btn pri" href="menu.html">Ver la carta</a>${u.length ? `<button class="btn" type="button" id="repite">Repetir mi último pedido</button>` : ""}</div>`;
    if (u.length) $("#repite").onclick = () => { pedido = u; cambio(); };
    return;
  }
  const vivos = new Set($$(".item", l).map(e => e.dataset.k));
  l.innerHTML = (enviado ? `<div class="aviso-c">Se abrió WhatsApp con tu pedido. Envía el mensaje ahí para completarlo. <button class="enlace" type="button" id="vaciar">Ya lo envié, vaciar</button></div>` : "") +
    pedido.map(x => { const p = plato(x.id), k = esc(clave(x)); return `<div class="item" data-k="${k}" ${vivos.has(clave(x)) ? 'style="animation:none"' : ""}><img src="${img(p)}" alt="" width="62" height="62"><div><h3>${esc(p.nombre)}</h3>${p.opciones ? `<small>${esc(p.opciones[x.op].nombre)}</small>` : ""}${x.nota ? `<small>${esc(x.nota)}</small>` : ""}</div><div><div class="paso"><button type="button" data-k="${k}" data-d="-1" aria-label="Quitar uno de ${esc(p.nombre)}">${ic(x.n === 1 ? "basura" : "menos")}</button><output>${x.n}</output><button type="button" data-k="${k}" data-d="1" aria-label="Agregar uno de ${esc(p.nombre)}">${ic("mas")}</button></div><div class="num">${S(precio(p, x.op) * x.n)}</div></div></div>`; }).join("");
  if (enviado) $("#vaciar").onclick = () => { pedido = []; enviado = false; cambio(); };
  if (foco) { const b = $$("button[data-k]", l).find(b => b.dataset.k === foco[0] && b.dataset.d === foco[1]); (b || $("[data-cierra]", com)).focus(); }
  $("#com-t").textContent = S(total());
  pintaEnvio();
}
function pintaEnvio() {
  const dl = form.modo.value === "delivery", e = estado(); $("#com-d").hidden = !dl;
  $("#com-n").textContent = (dl ? "El costo de envío y el pedido mínimo se confirman por WhatsApp." : "Confirmarán tu pedido por WhatsApp.") + (e.abierto ? "" : ` Ahora el local está cerrado (${e.mas}).`);
  const L = pedido.map(x => { const p = plato(x.id); return `• ${p.nombre}${p.opciones ? ` (${p.opciones[x.op].nombre})` : ""} x${x.n} - ${S(precio(p, x.op) * x.n)}${x.nota ? `\n   Nota: ${x.nota}` : ""}`; });
  const m = `¡Hola! Me gustaría realizar el siguiente pedido:\n\n${L.join("\n")}\n\n*Total: ${S(total())}*\n\n${dl ? `Delivery a: ${form.dir.value.trim()}` : "Para llevar"}\nNombre: ${form.nombre.value.trim()}${form.nota.value.trim() ? `\nComentario: ${form.nota.value.trim()}` : ""}\n\nPor favor, confirmen mi pedido. ¡Gracias!`;
  $("#com-e").href = wa(m);
}
function falla(el, msg) {
  if (el.classList.contains("mal")) { el.focus(); return; }
  el.classList.add("mal"); el.setAttribute("aria-invalid", "true");
  const e = document.createElement("div"); e.className = "error"; e.id = "err-" + el.name; e.textContent = msg; el.setAttribute("aria-describedby", e.id); el.after(e); el.focus();
}
const sana = el => { if (el.classList?.contains("mal")) { el.classList.remove("mal"); el.removeAttribute("aria-invalid"); el.nextElementSibling?.remove(); } };
form.addEventListener("submit", e => e.preventDefault());
form.addEventListener("input", e => { sana(e.target); guarda.pon("cliente", { modo: form.modo.value, nombre: form.nombre.value, dir: form.dir.value }); pintaEnvio(); });
$("#com-e").addEventListener("click", e => {
  const dl = form.modo.value === "delivery"; let ok = true;
  if (dl && !form.dir.value.trim()) { falla(form.dir, "Escribe la dirección para el delivery."); ok = false; }
  if (!form.nombre.value.trim()) { falla(form.nombre, "Escribe tu nombre para identificar el pedido."); ok = false; }
  if (!ok) { e.preventDefault(); return; }
  pintaEnvio(); guarda.pon("ultimo", pedido); enviado = true; setTimeout(() => { pintaPedido(); $(".com-s").scrollTop = 0; }, 300);
});
$("#com-l").addEventListener("click", e => {
  const b = e.target.closest("[data-d]"); if (!b) return;
  const x = pedido.find(y => clave(y) === b.dataset.k); if (!x) return;
  if (b.dataset.d === "-1" && x.n === 1) { const copia = structuredClone(pedido); suma(x.id, x.op, -1, x.nota); aviso(`${plato(x.id).nombre} fuera del pedido`, "Deshacer", () => { pedido = copia; cambio(); }); }
  else suma(x.id, x.op, +b.dataset.d, x.nota);
});
function abre() { cierraPop(); pintaPedido(); com.showModal(); document.documentElement.style.overflow = "hidden"; requestAnimationFrame(() => requestAnimationFrame(() => com.classList.add("ver"))); }
function cierra() { com.classList.remove("ver"); setTimeout(() => com.close(), calmo.matches ? 0 : 380); }
com.addEventListener("close", () => { com.classList.remove("ver"); document.documentElement.style.overflow = ""; });
com.addEventListener("cancel", e => { e.preventDefault(); cierra(); });
com.addEventListener("click", e => { if (e.target === com || e.target.closest("[data-cierra]")) cierra(); });
$$("[data-pedido]").forEach(b => b.addEventListener("click", abre));

/* ---------- Cabecera ---------- */
let pop;
function cierraPop() { if (!pop) return; pop.remove(); pop = null; $$(".estado").forEach(b => b.setAttribute("aria-expanded", "false")); }
$$(".estado").forEach(b => b.addEventListener("click", e => {
  e.stopPropagation(); if (pop) return cierraPop();
  const r = b.getBoundingClientRect(), es = estado(); pop = document.createElement("div"); pop.className = "pop";
  pop.innerHTML = `<p>${es.txt} · ${es.mas}</p>${horasHTML()}<a class="btn pri ancho" target="_blank" rel="noopener" href="${wa("Hola, me interesa realizar un pedido")}">${ic("chat")}Escribir por WhatsApp</a><a class="btn ancho" href="tel:+${NEGOCIO.whatsapp}">${ic("tel")}Llamar</a>`;
  b.after(pop); pop.style.top = r.bottom + 8 + "px"; pop.style.left = Math.max(12, Math.min(r.left, innerWidth - pop.offsetWidth - 12)) + "px"; b.setAttribute("aria-expanded", "true");
}));
document.addEventListener("click", e => { if (pop && !pop.contains(e.target)) cierraPop(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && pop) { cierraPop(); $(".estado").focus(); } });
$$("[data-tema-b]").forEach(b => b.addEventListener("click", () => {
  const r = document.documentElement, t = r.dataset.tema === "oscuro" ? "claro" : "oscuro";
  const pon = () => { r.dataset.tema = t; $('meta[name="theme-color"]').content = t === "oscuro" ? "#161514" : "#fafaf9"; };
  try { localStorage.setItem("chacra_tema", t); } catch { /* */ }
  if (document.startViewTransition && !calmo.matches) document.startViewTransition(pon); else pon();
}));
const cab = $(".cab"), baja = () => cab.classList.toggle("baja", scrollY > 8);
addEventListener("scroll", () => { baja(); cierraPop(); }, { passive: true }); baja();
pintaEstado(); setInterval(pintaEstado, 30000); pintaCuenta();
addEventListener("storage", e => { if (e.key === "chacra_pedido") { pedido = limpia(guarda.lee("pedido", [])); pintaCuenta(); pintaPedido(); document.dispatchEvent(new Event("pedido")); } });
addEventListener("pageshow", e => { if (e.persisted) { pedido = limpia(guarda.lee("pedido", [])); pintaCuenta(); document.dispatchEvent(new Event("pedido")); } });

/* ---------- Favoritos y tarjetas ---------- */
let favs = (f => Array.isArray(f) ? f.filter(plato) : [])(guarda.lee("favoritos", []));
const elegido = new Map();
const poner = (p, op) => { const n = cantidad(p.id, op); return n ? `<div class="paso"><button type="button" data-q="-1" aria-label="Quitar uno de ${esc(p.nombre)}">${ic("menos")}</button><output>${n}</output><button type="button" data-q="1" aria-label="Agregar uno de ${esc(p.nombre)}">${ic("mas")}</button></div>` : `<button class="b" type="button" data-q="1" aria-label="Agregar ${esc(p.nombre)}">${ic("mas")}Agregar</button>`; };
function tarjeta(p, zona, simple) {
  const op = elegido.get(p.id) || 0;
  return `<article class="carta-p" data-id="${esc(p.id)}"><a class="carta-f" href="${url(p)}" tabindex="-1" aria-hidden="true">${foto(p, "(max-width:560px) 112px, 320px")} loading="lazy"></a>
  <button class="fav" type="button" aria-pressed="${favs.includes(p.id)}" aria-label="Guardar ${esc(p.nombre)} en favoritos">${ic("corazon")}</button>
  <div class="carta-t"><h3><a href="${url(p)}">${esc(p.nombre)}</a></h3>${!simple && p.texto ? `<p>${esc(p.texto)}</p>` : ""}
  ${p.opciones && !simple ? `<div class="tam" role="radiogroup" aria-label="Tamaño">${p.opciones.map((o, i) => `<label><input type="radio" name="${zona}-${esc(p.id)}" value="${i}" ${i === op ? "checked" : ""}><span>${esc(o.nombre)}</span></label>`).join("")}</div>` : ""}
  <div class="carta-pie"><span class="precio num">${S(precio(p, op))}</span><div class="poner">${poner(p, op)}</div></div></div></article>`;
}
function vive(caja) {
  const op = c => +($(".tam input:checked", c)?.value ?? elegido.get(c.dataset.id) ?? 0);
  const refresca = c => { const p = plato(c.dataset.id), o = op(c), z = $(".poner", c), f = document.activeElement?.closest?.(".poner") === z && document.activeElement.dataset.q; $(".precio", c).textContent = S(precio(p, o)); const viejo = $("output", z), n = cantidad(p.id, o); if (viejo && n) viejo.textContent = n; else { z.innerHTML = poner(p, o); if (f) ($(`[data-q="${f}"]`, z) || $("button", z)).focus(); } };
  caja.addEventListener("click", e => {
    const c = e.target.closest(".carta-p"); if (!c) return; const p = plato(c.dataset.id);
    const q = e.target.closest("[data-q]"), f = e.target.closest(".fav"), a = e.target.closest("a");
    if (q) { if (q.classList.contains("b")) vuela($(".carta-f img", c)); suma(p.id, op(c), +q.dataset.q); }
    else if (f) { const si = !favs.includes(p.id); favs = si ? [...favs, p.id] : favs.filter(x => x !== p.id); guarda.pon("favoritos", favs); f.setAttribute("aria-pressed", si); aviso(si ? `${p.nombre} guardado en favoritos` : `${p.nombre} fuera de favoritos`); document.dispatchEvent(new Event("favoritos")); }
    else if (a) $(".carta-f", c).style.viewTransitionName = "plato"; // la foto viaja hasta la página del plato
  });
  caja.addEventListener("change", e => { if (e.target.closest(".tam")) { const c = e.target.closest(".carta-p"); elegido.set(c.dataset.id, +e.target.value); refresca(c); } });
  document.addEventListener("pedido", () => $$(".carta-p", caja).forEach(refresca));
}
addEventListener("pageshow", () => $$(".carta-f").forEach(f => f.style.viewTransitionName = ""));

/* ---------- Portada: giratorio ---------- */
const rueda = $("#rueda");
if (rueda) {
  const L = GIRO.map(plato).filter(Boolean), N = L.length, paso = 2 * Math.PI / N, movil = matchMedia("(max-width:820px)");
  rueda.innerHTML = `<div class="aro"></div>` + L.map((p, i) => `<div class="plato"><img src="${img(p, "giro")}" alt="" width="560" height="560" ${i ? "" : 'fetchpriority="high"'} draggable="false"></div>`).join("") + `<button class="redondo" type="button" id="pausa"></button>`;
  const P = $$(".plato", rueda), aro = $(".aro", rueda);
  let pos = 0, meta = 0, vel = 0, raf = 0, ult = 0, act = -1, g = {}, sobre = false, visible = true, arr = null, auto = !calmo.matches;
  const mod = n => ((n % N) + N) % N;
  function mide() {
    const w = rueda.clientWidth, h = rueda.clientHeight, m = movil.matches;
    const D = m ? Math.min(w * .64, h * .82) : Math.min(w * .7, h * .66, 500), R = m ? Math.max(w * .56, D * .95) : Math.max(D * 1.02, h * .62);
    g = { m, D, R, cx: m ? w / 2 : D / 2 + 12 + R, cy: m ? D / 2 + 8 + R : h / 2 };
    P.forEach(e => e.style.width = e.style.height = D + "px");
    aro.style.cssText = `width:${2 * R}px;height:${2 * R}px;transform:translate(${g.cx - R}px,${g.cy - R}px)`; dibuja();
  }
  function dibuja() {
    P.forEach((e, i) => {
      let a = (mod(i - pos + N / 2) - N / 2) * paso; const k = Math.min(1, Math.abs(a) / paso), s = 1 - .4 * k * (2 - k);
      const x = g.m ? g.cx + g.R * Math.sin(a) : g.cx - g.R * Math.cos(a), y = g.m ? g.cy - g.R * Math.cos(a) : g.cy + g.R * Math.sin(a);
      e.style.transform = `translate(${x - g.D / 2}px,${y - g.D / 2}px) scale(${s}) rotate(${a * (g.m ? 38 : -38)}deg)`; e.style.zIndex = Math.round(5 - 4 * k); e.style.opacity = g.m ? Math.max(0, Math.min(1, 2.4 - 1.4 * Math.abs(a) / paso)) : 1;
    });
    const n = mod(Math.round(pos)); if (n !== act) { act = n; rotula(); }
  }
  function rotula() {
    const p = L[act], d = $("#ahora-d");
    d.innerHTML = `<div class="cambia"><a href="${url(p)}">${esc(p.nombre)}</a><span class="num">${S(p.precio)}</span></div>`;
    $("#ahora-mas").setAttribute("aria-label", `Agregar ${p.nombre}`);
  }
  function anda(t) {
    const dt = Math.min(.032, (t - ult) / 1000 || .016); ult = t;
    vel += ((meta - pos) * 62 - vel * 12.5) * dt; pos += vel * dt; dibuja();
    if (Math.abs(meta - pos) < .0008 && Math.abs(vel) < .004) { pos = meta; vel = 0; raf = 0; dibuja(); } else raf = requestAnimationFrame(anda);
  }
  function ve(n) { meta = n; if (calmo.matches) { pos = n; dibuja(); return; } if (!raf) { ult = performance.now(); raf = requestAnimationFrame(anda); } }
  let reloj; const programa = () => { clearInterval(reloj); if (auto) reloj = setInterval(() => { if (!sobre && !arr && visible && !document.hidden && !com.open) ve(Math.round(meta) + 1); }, 4200); };
  const pausa = $("#pausa"), pintaP = () => { pausa.innerHTML = ic(auto ? "pausa" : "play"); pausa.setAttribute("aria-label", auto ? "Detener el giro" : "Reanudar el giro"); };
  pausa.onclick = () => { auto = !auto; pintaP(); programa(); if (auto) ve(Math.round(meta) + 1); };
  const mano = d => { ve(Math.round(meta) + d); programa(); $("#ahora-v").textContent = `${L[mod(Math.round(meta))].nombre}, ${S(L[mod(Math.round(meta))].precio)}`; };
  $("#ahora-a").onclick = () => mano(-1); $("#ahora-s").onclick = () => mano(1);
  $("#ahora-mas").onclick = () => { const p = L[act]; vuela($("img", P[act])); suma(p.id); aviso(`${p.nombre} en tu pedido`, "Ver pedido", abre); };
  const zona = $(".giro-txt"); [rueda, zona].forEach(z => { z.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") sobre = true; }); z.addEventListener("pointerleave", () => sobre = false); });
  zona.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) sobre = true; }); zona.addEventListener("focusout", () => sobre = false);
  const eje = e => g.m ? e.clientX : -e.clientY;
  rueda.addEventListener("pointerdown", e => { if (e.button || e.target.closest("button")) return; arr = { p0: eje(e), pos, u: eje(e), t: e.timeStamp, v: 0, mov: 0, x: e.clientX, y: e.clientY }; cancelAnimationFrame(raf); raf = 0; vel = 0; rueda.setPointerCapture(e.pointerId); rueda.classList.add("arrastra"); });
  rueda.addEventListener("pointermove", e => { if (!arr) return; const u = eje(e), d = u - arr.p0, dt = Math.max(1, e.timeStamp - arr.t); arr.v = .7 * arr.v + .3 * (u - arr.u) / dt; arr.u = u; arr.t = e.timeStamp; arr.mov = Math.max(arr.mov, Math.hypot(e.clientX - arr.x, e.clientY - arr.y)); pos = arr.pos + (g.m ? -1 : 1) * d / (g.R * paso); dibuja(); });
  const suelta = e => { if (!arr) return; const a = arr, sg = g.m ? -1 : 1, v = sg * a.v * 1000 / (g.R * paso); arr = null; rueda.classList.remove("arrastra");
    if (a.mov < 6 && e.type === "pointerup") { const r = rueda.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const i = P.map((_, k) => k).sort((p, q) => P[q].style.zIndex - P[p].style.zIndex).find(k => { const b = P[k].getBoundingClientRect(); return Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) < b.width / 2; }); if (i === undefined) return ve(Math.round(pos)); if (i === act) { location.href = url(L[i]); return; } let d = mod(i - pos + N / 2) - N / 2; ve(Math.round(pos + d)); programa(); return; }
    vel = Math.max(-7, Math.min(7, v)); ve(Math.round(pos + Math.max(-1.4, Math.min(1.4, v * .22)))); programa(); };
  rueda.addEventListener("pointerup", suelta); rueda.addEventListener("pointercancel", suelta);
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(rueda);
  new ResizeObserver(mide).observe(rueda); mide(); pintaP(); programa();
  if (!calmo.matches) { pos = -1.6; ve(0); }
}

/* ---------- Portada: índice y rodillos ---------- */
const indice = $("#indice");
if (indice) indice.innerHTML = CATEGORIAS.map((c, i) => {
  const l = PLATOS.filter(p => p.cat === c.id), fotos = [...new Map(l.map(p => [p.foto, p])).values()].slice(0, 3);
  return `<li class="entra" style="--n:${i}"><a href="menu.html#${c.id}"><b>${c.nombre}</b><span class="fotos">${fotos.map((p, n) => `<img src="${img(p)}" style="--n:${fotos.length - 1 - n}" alt="" width="66" height="66" loading="lazy">`).join("")}</span><span class="num">desde ${S(Math.min(...l.map(desde)))}</span>${ic("der")}</a></li>`;
}).join("");
const mesa = $("#mesa");
if (mesa) {
  const nada = { nombre: "Sin elegir", nada: true };
  const R = [["Plato", PLATOS.filter(p => !["bebidas", "calientes"].includes(p.cat))], ["Bebida", [...PLATOS.filter(p => p.cat === "bebidas"), nada]], ["Algo caliente", [nada, ...PLATOS.filter(p => p.cat === "calientes")]]].map(([t, l]) => ({ t, l, i: 0 }));
  mesa.innerHTML = R.map((r, k) => `<div class="rodillo" role="group" aria-label="${r.t}"><h3>${r.t}</h3><div class="ventana"></div><div class="rod-pie"><button class="redondo" type="button" data-k="${k}" data-g="-1" aria-label="${r.t} anterior">${ic("izq")}</button><div aria-live="polite"></div><button class="redondo" type="button" data-k="${k}" data-g="1" aria-label="${r.t} siguiente">${ic("der")}</button></div></div>`).join("");
  const E = $$(".rodillo", mesa), sel = () => R.map(r => r.l[r.i]).filter(p => !p.nada);
  const cuadro = p => { const d = document.createElement(p.nada ? "div" : "img"); if (p.nada) { d.className = "sin"; d.textContent = "Nada por ahora"; } else { d.src = img(p, p.grande ? 800 : 400); d.alt = p.nombre; } return d; };
  function pinta(k, d = 0, ms = 420) {
    const r = R[k], p = r.l[r.i], v = $(".ventana", E[k]), nuevo = cuadro(p), viejos = [...v.children];
    v.append(nuevo); $("[aria-live]", E[k]).innerHTML = `<strong>${esc(p.nombre)}</strong><span class="num">${p.nada ? "&nbsp;" : `${p.opciones ? esc(p.opciones[0].nombre) + " · " : ""}${S(precio(p))}`}</span>`;
    if (d && !calmo.matches) { const o = { duration: ms, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" }; nuevo.animate([{ transform: `translateY(${d * 100}%)` }, { transform: "none" }], o); viejos.forEach(x => x.animate([{ transform: "none" }, { transform: `translateY(${-d * 100}%)` }], o).finished.finally(() => x.remove())); }
    else viejos.forEach(x => x.remove());
    $("#mesa-t").textContent = S(sel().reduce((s, p) => s + precio(p), 0));
  }
  const gira = (k, d, ms) => { R[k].i = (R[k].i + d + R[k].l.length) % R[k].l.length; pinta(k, d, ms); };
  R.forEach((_, k) => pinta(k));
  let ocupado = false;
  mesa.addEventListener("click", e => { const b = e.target.closest("[data-g]"); if (b && !ocupado) gira(+b.dataset.k, +b.dataset.g); });
  $("#mesa-r").onclick = async () => {
    if (ocupado) return; ocupado = true; const espera = ms => new Promise(r => setTimeout(r, ms));
    await Promise.all(R.map(async (r, k) => { const v = calmo.matches ? 1 : 5 + k * 3 + Math.floor(Math.random() * r.l.length); if (calmo.matches) { r.i = Math.floor(Math.random() * r.l.length); pinta(k); return; } for (let n = 0; n < v; n++) { const ms = 85 + 170 * (n / v) ** 2; gira(k, 1, ms); await espera(ms); } }));
    ocupado = false;
  };
  $("#mesa-a").onclick = () => { if (ocupado) return; const l = sel(); vuela($("img", E[0])); l.forEach(p => suma(p.id)); aviso(`${plural(l.length, "producto agregado", "productos agregados")}`, "Ver pedido", abre); };
}

/* ---------- Carta ---------- */
const lista = $("#lista");
if (lista) {
  const chips = $("#chips"), q = $("#q"), orden = $("#orden"); let cat = CATEGORIAS.some(c => c.id === location.hash.slice(1)) ? location.hash.slice(1) : "todo";
  chips.innerHTML = `<span class="pastilla"></span>` + [{ id: "todo", nombre: "Toda la carta" }, ...CATEGORIAS, { id: "favoritos", nombre: "Favoritos" }].map(c => `<button type="button" data-c="${c.id}">${c.id === "favoritos" ? ic("corazon") + " " : ""}${c.nombre}</button>`).join("");
  function pastilla(mueve) { const b = $(`[data-c="${cat}"]`, chips), s = $(".pastilla", chips); s.style.width = b.offsetWidth + "px"; s.style.transform = `translateX(${b.offsetLeft}px)`; $$("button", chips).forEach(x => x.setAttribute("aria-pressed", x === b)); if (mueve !== false) chips.scrollTo({ left: b.offsetLeft - 60, behavior: calmo.matches ? "auto" : "smooth" }); }
  function pinta() {
    const t = plano(q.value.trim()).split(/\s+/).filter(Boolean);
    let l = PLATOS.filter(p => (cat === "todo" || (cat === "favoritos" ? favs.includes(p.id) : p.cat === cat)) && t.every(w => plano(`${p.nombre} ${p.texto} ${CATEGORIAS.find(c => c.id === p.cat).nombre}`).includes(w)));
    const o = orden.value; if (o !== "carta") l = [...l].sort((a, b) => (o === "menor" ? 1 : -1) * (precio(a, elegido.get(a.id)) - precio(b, elegido.get(b.id))));
    $("#cuantos").textContent = plural(l.length, "plato", "platos");
    if (!l.length) {
      const f = cat === "favoritos" && !t.length;
      lista.innerHTML = `<div class="vacio"><h2>${f ? "Aún no guardas favoritos" : "No encontramos ese plato"}</h2><p>${f ? "Toca el corazón de un plato para tenerlo siempre a mano." : "Prueba con otra palabra o mira toda la carta."}</p><button class="btn" type="button" id="limpia">Ver toda la carta</button></div>`;
      $("#limpia").onclick = () => { q.value = ""; elige("todo"); }; return;
    }
    const caja = l => `<div class="rejilla">${l.map(p => tarjeta(p, "c")).join("")}</div>`;
    lista.innerHTML = o === "carta" && cat !== "favoritos" ? CATEGORIAS.map(c => [c, l.filter(p => p.cat === c.id)]).filter(x => x[1].length).map(([c, l]) => `<section class="grupo"><h2>${c.nombre}</h2>${caja(l)}</section>`).join("") : `<section class="grupo"><h2>${cat === "todo" ? "Toda la carta" : cat === "favoritos" ? "Tus favoritos" : CATEGORIAS.find(c => c.id === cat).nombre}</h2>${caja(l)}</section>`;
  }
  function anima() { pinta(); if (!calmo.matches) $$(".carta-p", lista).slice(0, 12).forEach((c, i) => c.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: i * 28, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" })); }
  function elige(c, sube = true) { cat = c; history.replaceState(null, "", c === "todo" ? location.pathname + location.search : "#" + c); pastilla(); anima(); if (sube) { const y = $(".tit").offsetTop + $(".tit").offsetHeight - 62; if (scrollY > y) scrollTo({ top: y, behavior: "instant" }); } }
  chips.addEventListener("click", e => { const b = e.target.closest("button"); if (b) elige(b.dataset.c); });
  addEventListener("hashchange", () => { const h = location.hash.slice(1); if (CATEGORIAS.some(c => c.id === h)) elige(h); });
  q.addEventListener("input", () => { if (cat !== "todo" && q.value) { cat = "todo"; history.replaceState(null, "", location.pathname); pastilla(); } pinta(); });
  orden.addEventListener("change", anima);
  document.addEventListener("favoritos", () => { if (cat === "favoritos") anima(); });
  document.addEventListener("keydown", e => { if (e.key === "/" && !e.ctrlKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !com.open) { e.preventDefault(); q.focus(); } });
  vive(lista); pinta(); pastilla(cat !== "todo");
  document.fonts?.ready.then(() => pastilla(false)); addEventListener("resize", () => pastilla(false));
}

/* ---------- Detalle ---------- */
const det = $("#det");
if (det) {
  const p = plato(new URLSearchParams(location.search).get("id") || "pollo_entero");
  if (!p) { det.className = "vacio"; det.innerHTML = `<h2>No encontramos ese plato</h2><p>Puede que haya cambiado de nombre en la carta.</p><a class="btn pri" href="menu.html">Ver la carta</a>`; }
  else {
    const c = CATEGORIAS.find(c => c.id === p.cat); let op = 0, n = 1;
    document.title = `${p.nombre} | La Chacra`; if (p.texto) $('meta[name="description"]').content = p.texto;
    det.innerHTML = `<div class="det-f">${foto(p, "(max-width:820px) 100vw, 680px", p.nombre)}></div><div><a class="det-cat" href="menu.html#${c.id}">${c.nombre}</a><h1>${esc(p.nombre)}</h1><div class="det-p num"></div>${p.texto ? `<p class="det-x">${esc(p.texto)}</p>` : ""}
      ${p.opciones ? `<fieldset class="campo"><legend>Tamaño</legend><div class="tam">${p.opciones.map((o, i) => `<label><input type="radio" name="op" value="${i}" ${i ? "" : "checked"}><span><span style="all:unset">${esc(o.nombre)}<small class="num">${S(o.precio)}</small></span></span></label>`).join("")}</div></fieldset>` : ""}
      <label class="campo"><span>Indicaciones <small>(opcional)</small></span><input class="ent" id="nota" maxlength="140" placeholder="Por ejemplo: ${["bebidas", "calientes"].includes(p.cat) ? "sin azúcar" : "cremas aparte"}"></label>
      <div class="det-b"><div class="paso"><button type="button" data-m="-1" aria-label="Menos">${ic("menos")}</button><output aria-live="polite">1</output><button type="button" data-m="1" aria-label="Más">${ic("mas")}</button></div><button class="btn pri" type="button" id="agrega"></button></div>
      <div class="det-s"><a id="solo" target="_blank" rel="noopener">${ic("chat")}Pedir solo esto por WhatsApp</a><button type="button" id="comparte">${ic("enviar")}Compartir</button></div></div>`;
    const pinta = () => { const t = precio(p, op) * n, nota = $("#nota").value.trim(); $(".det-p").textContent = S(precio(p, op)); $("output", det).textContent = n; $("#agrega").innerHTML = `Agregar <span class="num">${S(t)}</span>`; $("#solo").href = wa(`¡Hola! Quisiera comprar el siguiente producto:\n\n• *${p.nombre}${p.opciones ? ` (${p.opciones[op].nombre})` : ""}* x${n}${nota ? `\n   Nota: ${nota}` : ""}\nTotal: *${S(t)}*\n\n¡Gracias!`); };
    pinta(); $("#nota").addEventListener("input", pinta);
    det.addEventListener("change", e => { if (e.target.name === "op") { op = +e.target.value; pinta(); } });
    $(".paso", det).addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (b) { n = Math.max(1, Math.min(99, n + +b.dataset.m)); pinta(); } });
    $("#agrega").onclick = () => { vuela($(".det-f img")); suma(p.id, op, n, $("#nota").value.trim()); aviso(`${n > 1 ? n + " × " : ""}${p.nombre} en tu pedido`, "Ver pedido", abre); n = 1; $("#nota").value = ""; pinta(); };
    $("#comparte").onclick = async () => { try { if (navigator.share) await navigator.share({ title: `${p.nombre} · La Chacra`, url: location.href }); else { await navigator.clipboard.writeText(location.href); aviso("Enlace copiado"); } } catch (e) { if (e.name !== "AbortError") aviso("No se pudo compartir el enlace"); } };
    if (matchMedia("(hover:hover)").matches && !calmo.matches) { const f = $(".det-f"), im = $("img", f); f.addEventListener("pointermove", e => { const r = f.getBoundingClientRect(); im.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; im.style.transform = "scale(1.5)"; }); f.addEventListener("pointerleave", () => im.style.transform = ""); }
  }
  // Platos de otras categorías para acompañar; una pasada por categoría
  const otros = CATEGORIAS.filter(c => c.id !== p?.cat).flatMap(c => PLATOS.filter(x => x.cat === c.id).slice(0, 2)), t = $("#tira");
  t.innerHTML = otros.map(x => tarjeta(x, "t", true)).join(""); vive(t);
  const mueve = d => t.scrollBy({ left: d * t.clientWidth * .7, behavior: calmo.matches ? "auto" : "smooth" }); $("#t-a").onclick = () => mueve(-1); $("#t-s").onclick = () => mueve(1);
}

/* ---------- Ubicación y reservas ---------- */
$$("[data-horas]").forEach(e => e.innerHTML = horasHTML());
$$("[data-copia]").forEach(b => b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(b.dataset.copia); aviso("Coordenadas copiadas"); } catch { aviso("No se pudo copiar"); } }));
const res = $("#reserva");
if (res) {
  const hoy = ahora(); res.fecha.min = hoy.fecha;
  const horas = () => {
    const f = res.fecha.value, s = res.hora, antes = s.value;
    if (!f) { s.innerHTML = `<option value="">Elige primero la fecha</option>`; s.disabled = true; return; }
    const d = new Date(f + "T12:00:00Z").getUTCDay(), h = NEGOCIO.horario[d], n = ahora(), l = [];
    for (let x = h.abre; x <= h.cierra - 1; x += .5) if (f > n.fecha || (f === n.fecha && x > n.hora)) l.push(x);
    s.disabled = !l.length; s.innerHTML = l.length ? `<option value="">Elige la hora</option>` + l.map(x => `<option>${h12(x)}</option>`).join("") : `<option value="">No quedan horas ese día</option>`;
    if ([...s.options].some(o => o.value === antes)) s.value = antes;
  };
  horas(); res.fecha.addEventListener("change", () => { sana(res.hora); horas(); });
  res.nombre.value = cli.nombre || "";
  let gente = 4; const pg = () => $("output", res).textContent = gente; pg();
  $(".paso", res).addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (b) { gente = Math.max(1, Math.min(60, gente + +b.dataset.m)); pg(); } });
  res.addEventListener("input", e => sana(e.target));
  res.addEventListener("submit", e => {
    e.preventDefault(); let ok = true; const mal = (c, m) => { falla(c, m); ok = false; };
    if (!res.nombre.value.trim()) mal(res.nombre, "Escribe a nombre de quién va la reserva.");
    if (!res.hora.disabled && !res.hora.value) mal(res.hora, "Elige una hora."); 
    if (!res.fecha.value || res.fecha.value < ahora().fecha) mal(res.fecha, "Elige una fecha desde hoy."); else if (res.hora.disabled) mal(res.fecha, "Ese día ya no quedan horas. Elige otro.");
    if (!ok) return;
    const [a, m, d] = res.fecha.value.split("-"), nd = DIAS[new Date(res.fecha.value + "T12:00:00Z").getUTCDay()];
    window.open(wa(`Hola, me gustaría hacer una reserva:\n\nNombre: ${res.nombre.value.trim()}\nFecha: ${nd} ${d}/${m}/${a}\nHora: ${res.hora.value}\nPersonas: ${gente}${res.nota.value.trim() ? `\nComentario: ${res.nota.value.trim()}` : ""}\n\n¿Me confirman, por favor?`), "_blank", "noopener");
    aviso("Se abrió WhatsApp. Envía el mensaje para pedir la reserva.");
  });
}

/* ---------- Aparición al bajar ---------- */
const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add("ya"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
$$(".entra").forEach(e => io.observe(e));
})();
