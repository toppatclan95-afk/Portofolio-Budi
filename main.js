"use strict";
const $ = (s, r = document) => r.querySelector(s), D = DATA;
const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* [route, name, designation, accent] */
const M = [
  ["crew", "Crew File", "Personnel record", "#c9a44c"],
  ["tech", "Technology Bay", "Instrument systems", "#8fb8d6"],
  ["archive", "Mission Archive", "Projects", "#b9c2cf"],
  ["sim", "Simulation Lab", "Games", "#8fb8d6"],
  ["log", "Flight Log", "Experience", "#e0a030"],
  ["academy", "Academy", "Education", "#c9a44c"],
  ["gallery", "Deep Space Gallery", "Observation archive", "#b9c2cf"],
  ["comms", "Communications", "Contact", "#8fb8d6"]
];

/* ---------- intro (once per session, skippable) ---------- */
(function () {
  const el = $("#intro"); let seen = false;
  try { seen = sessionStorage.getItem("intro") === "1"; sessionStorage.setItem("intro", "1"); } catch (e) {}
  if (reduce || seen) return el.remove();
  const end = () => { el.classList.add("off"); setTimeout(() => el.remove(), 800); };
  $("#skip").onclick = end; setTimeout(end, 4600);
})();

/* ---------- home: orbit markers + plain list ---------- */
$("#tag").textContent = D.tagline;
M.forEach((m, i) => {
  const a = (i / 8) * 2 * Math.PI - Math.PI / 2, n = "0" + (i + 1);
  const mk = document.createElement("a");
  mk.className = "mk"; mk.dataset.k = m[0]; mk.href = "#" + m[0]; mk.textContent = n;
  mk.style.left = 50 + 42 * Math.cos(a) + "%"; mk.style.top = 50 + 42 * Math.sin(a) + "%";
  mk.setAttribute("aria-label", n + " " + m[1]); $("#orbit").append(mk);
  const l = document.createElement("a");
  l.href = "#" + m[0]; l.innerHTML = `<span class="mono">${n}</span>${m[1]}<small>${m[2]}</small>`; $("#list").append(l);
});

/* ---------- module renderers ---------- */
const meters = a => a.map(([n, v]) => `<div class="m" role="meter" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(n)}"><span>${esc(n)}</span><i style="--v:${v}%"></i><b>${v}</b></div>`).join("");
const tags = a => a.map(t => `<span class="tag">${esc(t)}</span>`).join("");
const ph = o => o.placeholder ? ` <span class="st">· placeholder</span>` : "";

const R = {
  crew: () => `<div class="crew"><figure class="id"><img src="${esc(D.photo)}" alt="Portrait of ${esc(D.name)}" width="600" height="900"><figcaption><b>${esc(D.name)}</b><span class="mono">${esc(D.role)}</span></figcaption><dl><div><dt>School</dt><dd>${esc(D.school)}</dd></div><div><dt>Program</dt><dd>PPLG</dd></div><div><dt>Status</dt><dd>Active student</dd></div></dl></figure><div><p class="big">${esc(D.intro)}</p><h3>Career goals</h3><p>${esc(D.goals)}</p></div></div>`,
  tech: () => `<p class="mono">Self-rated levels. Edit them in js/data.js.</p><h3>Technical</h3>${meters(D.skills.tech)}<h3>Soft skills</h3>${meters(D.skills.soft)}`,
  archive: () => `<div class="tools"><input id="q" type="search" placeholder="Search projects" aria-label="Search projects"><div class="chips" id="chips"></div></div><div id="plist" aria-live="polite"></div>`,
  sim: () => D.games.length ? D.games.map(g => `<article class="row" style="cursor:default"><span class="th">▶</span><b>${esc(g.name)}${ph(g)}</b><span class="mono">${esc(g.genre)} · <span class="st">${esc(g.status)}</span> · ${esc(g.tech)}</span><p style="grid-column:1/-1;margin:.75rem 0 .25rem">${esc(g.desc)}</p><div style="grid-column:1/-1;display:flex;gap:.5rem;flex-wrap:wrap;padding-bottom:.75rem">${g.play ? `<a class="btn" href="${esc(g.play)}" target="_blank" rel="noopener">Play</a>` : `<button class="btn" disabled>No playable build yet</button>`}${g.src ? `<a class="btn" href="${esc(g.src)}" target="_blank" rel="noopener">Source</a>` : ""}</div></article>`).join("") : `<p class="mono">No games added yet.</p>`,
  log: () => `<ol class="tl">${D.log.map(e => `<li><span class="mono">${esc(e.when)}</span><b>${esc(e.title)}</b><p>${esc(e.text)}</p></li>`).join("")}</ol>`,
  academy: () => { const e = D.education; return `<p class="big">${esc(e.school)}</p><p class="mono">${esc(e.program)} · ${esc(e.period)}</p><h3>Certificates</h3>${e.certificates.length ? `<div class="gal">${e.certificates.map((c, i) => `<button data-cert="${i}"><img src="${esc(c.image)}" alt="${esc(c.title)}" loading="lazy"></button>`).join("")}</div>` : `<p class="mono">No certificates added yet. Add them in js/data.js.</p>`}`; },
  gallery: () => D.gallery.length ? `<div class="gal">${D.gallery.map((g, i) => `<button data-g="${i}"><img src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy"></button>`).join("")}</div>` : `<p class="mono">Gallery is empty. Add files to assets/images/gallery/ and list them in js/data.js.</p><div class="gal" style="margin-top:1rem">${"<button disabled>empty slot</button>".repeat(6)}</div>`,
  comms: () => `<div class="cl"><a href="mailto:${esc(D.contact.email)}">${esc(D.contact.email)}</a>${D.contact.links.map(l => `<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join("")}</div><h3>Send a message</h3><p class="mono">No server is configured. This opens your own email app.</p><form id="cf"><input name="n" placeholder="Your name" aria-label="Your name" required><textarea name="m" rows="4" placeholder="Message" aria-label="Message" required></textarea><button class="btn" type="submit">Open email</button></form>`
};

/* ---------- module behaviours ---------- */
const dlg = $("#dlg");
function modal(html) { dlg.innerHTML = `<button class="btn dx" type="button" onclick="this.closest('dialog').close()">Close</button>${html}`; dlg.showModal(); }
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

function bind(k) {
  if (k === "archive") {
    let q = "", cat = "All"; const cats = ["All", "Web Development", "Mobile Development", "Game Development", "UI/UX Design", "Other Experiments"];
    const draw = () => {
      const r = D.projects.filter(p => (cat === "All" || p.cat === cat) && (p.name + p.desc + p.tech.join(" ")).toLowerCase().includes(q));
      $("#plist").innerHTML = r.length ? r.map(p => `<button class="row" data-id="${p.id}"><span class="th">${esc(p.cat[0])}</span><b>${esc(p.name)}${ph(p)}</b><span class="mono">${esc(p.cat)}</span></button>`).join("") : `<p class="mono">No matching missions.</p>`;
      $("#chips").innerHTML = cats.map(c => `<button class="btn chip" aria-pressed="${c === cat}" data-c="${c}">${c}</button>`).join("");
    };
    $("#q").oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };
    $("#chips").onclick = e => { const c = e.target.closest("[data-c]"); if (c) { cat = c.dataset.c; draw(); } };
    $("#plist").onclick = e => {
      const b = e.target.closest("[data-id]"); if (!b) return; const p = D.projects.find(x => x.id === b.dataset.id);
      modal(`<h2 style="font-weight:300;font-size:2rem">${esc(p.name)}</h2><p class="mono">${esc(p.cat)}${ph(p)}</p><p style="margin:1rem 0">${esc(p.desc)}</p><div>${tags(p.tech)}</div><div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem">${p.demo ? `<a class="btn" href="${esc(p.demo)}" target="_blank" rel="noopener">Live demo</a>` : `<button class="btn" disabled>No live demo yet</button>`}${p.src ? `<a class="btn" href="${esc(p.src)}" target="_blank" rel="noopener">Source code</a>` : `<button class="btn" disabled>No source link yet</button>`}</div>`);
    };
    draw();
  }
  if (k === "gallery" || k === "academy") $("#pbody").onclick = e => {
    const b = e.target.closest("[data-g],[data-cert]"); if (!b) return;
    const o = b.dataset.g != null ? D.gallery[b.dataset.g] : { src: D.education.certificates[b.dataset.cert].image, alt: D.education.certificates[b.dataset.cert].title };
    modal(`<img class="full" src="${esc(o.src)}" alt="${esc(o.alt)}"><p class="mono">${esc(o.alt)}</p>`);
  };
  if (k === "comms") $("#cf").onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target);
    location.href = `mailto:${D.contact.email}?subject=${encodeURIComponent("Portfolio message from " + f.get("n"))}&body=${encodeURIComponent(f.get("m"))}`;
  };
}

/* ---------- hash router: back button, links and Esc all work ---------- */
function route() {
  const k = location.hash.slice(1), i = M.findIndex(m => m[0] === k), p = $("#panel");
  document.querySelectorAll(".mk").forEach(e => e.classList.toggle("on", e.dataset.k === k));
  if (i < 0) { p.hidden = true; document.body.classList.remove("lock"); return; }
  p.style.setProperty("--ac", M[i][3]);
  $("#ptitle").textContent = M[i][1]; $("#pdes").textContent = "0" + (i + 1) + " · " + M[i][2];
  $("#pbody").innerHTML = R[k](); p.hidden = false; p.scrollTop = 0;
  document.body.classList.add("lock"); bind(k); $("#ptitle").focus({ preventScroll: true });
}
addEventListener("hashchange", route);
addEventListener("keydown", e => { if (e.key === "Escape" && !$("#panel").hidden && !dlg.open && !$("#rec").open) location.hash = ""; });
route();

/* ---------- Voyager Golden Record ---------- */
const FACTS = [
  ["Pulsar map", "The lower-left diagram is the pulsar map, also used on the Pioneer plaques. It is meant to show where the Sun is relative to a set of pulsars."],
  ["Hydrogen clock", "Two lowest states of the hydrogen atom serve as a fundamental unit of time, so a finder could work out the playback speed."],
  ["Playing instructions", "Symbolic diagrams explain how to play the record. Images are stored by turning each pixel's brightness into a signal, a code the cover explains."],
  ["Uranium-238", "A tiny, ultra-pure sample of uranium-238 is electroplated on the cover. Its radioactive decay works as a clock for how long the record has been travelling."]
];
const HS = [[22, 76], [64, 26], [26, 26], [78, 76]];
const rec = $("#rec"); let view = "disc", ang = 0;
function drawRec() {
  const etch = `<svg viewBox="-100 -100 200 200" id="etch" style="rotate:${ang}deg"><g fill="none" stroke="rgba(0,0,0,.38)" stroke-width=".35">${[88, 80, 72, 64, 56, 48, 40, 34].map(r => `<circle r="${r}"/>`).join("")}</g><circle r="27" fill="#cfc6ae" stroke="#2a2314" stroke-width=".6"/><circle r="2.4" fill="#0b0a08"/></svg>`;
  const cover = `<svg viewBox="0 0 100 100" fill="none" stroke="#3a2e12" stroke-width=".8" stroke-linecap="round"><circle cx="26" cy="26" r="11"/><path d="M26 26l9 -5"/><circle cx="64" cy="26" r="3"/><circle cx="72" cy="26" r="3"/><circle cx="78" cy="76" r="8"/><path d="M22 76l14 -9M22 76l16 3M22 76l9 12M22 76l-8 -12M22 76l-12 3M22 76l4 -16"/></svg>` + HS.map((h, i) => `<button class="hs" style="left:${h[0]}%;top:${h[1]}%" data-i="${i}" aria-pressed="false" aria-label="${FACTS[i][0]}">${i + 1}</button>`).join("");
  rec.innerHTML = `<button class="btn dx" type="button" id="rx">Close</button><h2 style="font-weight:300;font-size:2rem">Voyager Golden Record</h2><p class="mono">A message from Earth, launched in 1977 aboard both Voyager probes.</p>
  <div style="display:flex;gap:.5rem;margin-top:1rem"><button class="btn chip" data-v="disc" aria-pressed="${view === "disc"}">Record</button><button class="btn chip" data-v="cover" aria-pressed="${view === "cover"}">Cover diagrams</button></div>
  <div class="rw">${view === "disc" ? `<div class="disc" id="disc" tabindex="0" role="img" aria-label="Gold-plated record. Drag or use arrow keys to rotate.">${etch}</div>` : `<div class="cover" role="group" aria-label="Schematic of the cover diagrams">${cover}</div>`}</div>
  <div id="fact" aria-live="polite"><p>${view === "disc" ? "Drag or use the arrow keys to turn the disc. The original is a 12-inch gold-plated copper record inside a protective aluminum cover." : "Select a numbered point. This is a simplified redraw, not to scale; positions are approximate."}</p></div>
  <p class="mono" style="margin-top:1rem">This is a symbol of sending a message into space. The real record does not contain anything about this portfolio.</p>`;
  $("#rx").onclick = () => rec.close();
  rec.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { view = b.dataset.v; drawRec(); });
  rec.querySelectorAll(".hs").forEach(b => b.onclick = () => {
    rec.querySelectorAll(".hs").forEach(x => x.setAttribute("aria-pressed", x === b));
    const f = FACTS[b.dataset.i]; $("#fact").innerHTML = `<h3 style="margin-top:0">${f[0]}</h3><p>${f[1]}</p>`;
  });
  const d = $("#disc"); if (d) {
    const turn = v => { ang = v; $("#etch").style.rotate = ang + "deg"; };
    let last = null; const at = e => { const r = d.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    d.onpointerdown = e => { last = at(e); d.setPointerCapture(e.pointerId); };
    d.onpointermove = e => { if (last === null) return; const a = at(e); turn(ang + a - last); last = a; };
    d.onpointerup = d.onpointercancel = () => last = null;
    d.onkeydown = e => { if (e.key === "ArrowRight") turn(ang + 8); if (e.key === "ArrowLeft") turn(ang - 8); };
  }
}
$("#recBtn").onclick = () => { drawRec(); rec.showModal(); };
rec.addEventListener("click", e => { if (e.target === rec) rec.close(); });
