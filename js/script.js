/* ==========================================================================
   VOYAGER ARCHIVE — script.js
   Content lives in js/config.js. This file only builds and animates the page.
   Modules: Utils · Theme · I18n · Loader · Stars · Scroll · Render · Projects
            · Modal · Recon (image reconstruction) · Pulsar · Contact · Boot
   ========================================================================== */
(() => {
  "use strict";
  const P = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 700px)").matches;

  /* ---------- Utils ---------- */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
  };
  let lang = store.get("lang") || ((navigator.language || "").toLowerCase().startsWith("id") ? "id" : "en");
  const t = (x) => (Array.isArray(x) ? x[lang === "id" ? 0 : 1] : x);
  const U = (k) => t(P.ui[k]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icons = () => { if (window.lucide) window.lucide.createIcons(); };
  const initials = P.owner.name.split(/\s+/).map((w) => w[0]).join("").toUpperCase();
  const catLabel = (id) => { const c = P.categories.find((x) => x.id === id); return c ? t(c.label) : id; };
  const isReal = (u) => u && u !== "#";

  /* ---------- Theme ---------- */
  function setTheme(th, animate) {
    if (animate && !reduce) { root.classList.add("theming"); setTimeout(() => root.classList.remove("theming"), 650); }
    root.dataset.theme = th; store.set("theme", th);
    $('meta[name="theme-color"]').content = th === "light" ? "#f5edd9" : "#05070f";
    Stars.refresh();
  }

  /* ---------- Language ---------- */
  function setLang(l) {
    lang = l; store.set("lang", l); root.lang = l;
    $$("[data-i18n]").forEach((el) => { el.textContent = U(el.dataset.i18n); });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = U(el.dataset.i18nPh); });
    $$("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", U(el.dataset.i18nAria)); });
    $("#langBtn").textContent = l.toUpperCase();
    renderAll();
  }

  /* ---------- Loader: Golden Record transmission ---------- */
  const Loader = (() => {
    const el = $("#loader"), txt = $("#ldText"); let done = false;
    const steps = [[0, "INITIALIZING PERSONAL ARCHIVE..."], [900, "DECODING EARTH TRANSMISSION..."], [1900, "ESTABLISHING CONNECTION..."], [2800, "TRANSMISSION RECEIVED."]];
    function finish() {
      if (done) return; done = true;
      el.classList.add("done"); document.body.classList.remove("is-loading");
      setTimeout(() => el.remove(), 900);
    }
    function start() {
      if (reduce) { txt.textContent = "TRANSMISSION RECEIVED."; setTimeout(finish, 500); return; }
      steps.forEach(([ms, s]) => setTimeout(() => { if (!done) txt.textContent = s; }, ms));
      setTimeout(finish, 3500);
      $("#ldSkip").addEventListener("click", finish);
    }
    return { start };
  })();

  /* ---------- Starfield (canvas, light on mobile) ---------- */
  const Stars = (() => {
    const c = $("#stars"), x = c.getContext("2d");
    const N = small ? 55 : 130;
    const list = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), z: 0.2 + Math.random() * 0.8, tw: Math.random() * 6.28, gold: Math.random() < 0.15 }));
    let W = 0, H = 0, raf = 0, last = 0, rgb = "239,232,214", gold = "214,178,106";
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, small ? 1 : 1.5);
      W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) draw(0);
    }
    function refresh() {
      const light = root.dataset.theme === "light";
      rgb = light ? "20,33,61" : "239,232,214"; gold = light ? "138,100,25" : "214,178,106";
      if (reduce) draw(0);
    }
    function draw(ts) {
      x.clearRect(0, 0, W, H);
      const off = window.scrollY, base = root.dataset.theme === "light" ? 0.55 : 1;
      for (const s of list) {
        const px = (((s.x * W - ts * 0.006 * s.z) % W) + W) % W;      // slow drift
        const py = (((s.y * H - off * 0.08 * s.z) % H) + H) % H;      // scroll parallax
        const a = (0.3 + 0.5 * Math.abs(Math.sin(s.tw + ts * 0.0006))) * base * s.z;
        x.fillStyle = `rgba(${s.gold ? gold : rgb},${a.toFixed(3)})`;
        x.beginPath(); x.arc(px, py, 0.5 + s.z * 1.1, 0, 6.283); x.fill();
      }
    }
    function loop(ts) {
      raf = requestAnimationFrame(loop);
      if (small && ts - last < 33) return;      // ~30fps on phones
      last = ts; draw(ts);
    }
    function init() {
      resize(); addEventListener("resize", resize);
      if (reduce) return;
      raf = requestAnimationFrame(loop);
      document.addEventListener("visibilitychange", () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(loop); });
    }
    return { init, refresh };
  })();

  /* ---------- Scroll: voyager recedes, header, back-to-top, reveal, active nav ---------- */
  function initScroll() {
    const v = $("#voyager"), bar = $("#topbar"), top = $("#toTop"); let tick = false;
    const update = () => {
      const max = root.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0;
      v.style.setProperty("--p", p.toFixed(4));
      bar.classList.toggle("scrolled", scrollY > 24);
      top.classList.toggle("show", scrollY > 600);
      tick = false;
    };
    addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    update();
    top.addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

    const links = $$(".nav a");
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach((s) => spy.observe(s));

    const burger = $("#burger"), nav = $("#nav");
    const setMenu = (open) => { nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); };
    burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
    links.forEach((a) => a.addEventListener("click", () => setMenu(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  }

  const revealIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); revealIO.unobserve(e.target);
    if (e.target.id === "stats") countUp();
  }), { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
  const observeReveals = () => $$(".reveal:not(.in), #stats:not(.in)").forEach((el) => (reduce ? el.classList.add("in") : revealIO.observe(el)));

  let statsDone = false;
  function countUp() {
    statsDone = true;
    $$("#stats b").forEach((b) => {
      const end = +b.dataset.n; if (reduce || !end) { b.textContent = end; return; }
      const t0 = performance.now();
      const step = (now) => { const k = Math.min(1, (now - t0) / 1200); b.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* ---------- Render (all text comes from config.js) ---------- */
  const ico = (n) => `<i data-lucide="${n}"></i>`;
  function level(n) { return n < 35 ? U("lv_beginner") : n < 60 ? U("lv_basic") : U("lv_inter"); }
  function bars(list) {
    return list.map((s) => `<li class="bar-row"><span>${esc(t(s.name))}</span><small>${s.level}% · ${level(s.level)}</small><span class="meter" style="--v:${s.level}" role="img" aria-label="${s.level}%"><i></i></span></li>`).join("");
  }
  function linkBtn(url, label, icon, cls = "btn small") {
    return isReal(url)
      ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${ico(icon)}${esc(label)}</a>`
      : `<span class="${cls} off" aria-disabled="true" title="${esc(U("soon"))}">${ico(icon)}${esc(label)}</span>`;
  }

  function renderAll() {
    const o = P.owner;
    $$("[data-owner=name]").forEach((e) => { e.textContent = o.name; });
    $$("[data-owner=initials]").forEach((e) => { e.textContent = initials; });
    const img = $("#portraitImg"); img.src = o.photo; img.alt = `${o.name} — portrait`;

    $("#heroFacts").innerHTML = [["f_interest", t(o.interest)], ["f_location", t(o.location)], ["f_education", `${t(o.major)} · ${o.school}`]]
      .map(([k, v]) => `<li><span>${esc(U(k))}</span><span>${esc(v)}</span></li>`).join("");

    $("#aboutList").innerHTML = [["about_field_l", t(o.major)], ["about_school_l", o.school], ["edu_period", o.period], ["about_goal_l", U("about_goal")]]
      .map(([k, v]) => `<dt>${esc(U(k))}</dt><dd>${esc(v)}</dd>`).join("");
    let slot = $("#cvSlot"); if (!slot) { slot = document.createElement("div"); slot.id = "cvSlot"; $("#aboutList").after(slot); }
    slot.innerHTML = `<a class="btn small" href="${esc(o.cv)}" download>${ico("download")}${esc(U("cv"))}</a>`;

    $("#techBars").innerHTML = bars(P.skills.technical);
    $("#softBars").innerHTML = bars(P.skills.soft);

    const stats = [[P.projects.length, "stat_projects"], [P.skills.technical.length, "stat_skills"], [P.certificates.length, "stat_certs"], [P.timeline.length, "stat_acts"]];
    $("#stats").innerHTML = stats.map(([n, k]) => `<li><b data-n="${n}">${statsDone || reduce ? n : 0}</b><span>${esc(U(k))}</span></li>`).join("");

    renderChips(); renderProjects();

    $("#timeline").innerHTML = P.timeline.map((e) => `<li class="tl-item reveal"><span class="mono">${esc(t(e.type))} · ${esc(e.date)}</span><h3>${esc(t(e.title))}</h3><p>${esc(t(e.text))}</p></li>`).join("");

    $("#eduCard").innerHTML = [["about_school_l", o.school], ["edu_program", t(o.major)], ["edu_period", o.period]]
      .map(([k, v]) => `<div><span>${esc(U(k))}</span>${esc(v)}</div>`).join("");
    $("#certGrid").innerHTML = P.certificates.map((c, i) => `<button class="card cert reveal" type="button" data-cert="${i}"><img src="${esc(c.img)}" alt="" loading="lazy" width="800" height="566"><strong>${esc(t(c.title))}</strong><small>${esc(t(c.issuer))} · ${esc(c.year)}</small></button>`).join("");
    $("#awardList").innerHTML = P.awards.map((a) => `<li>${esc(t(a))}</li>`).join("");
    $("#trainList").innerHTML = P.trainings.map((a) => `<li>${esc(t(a))}</li>`).join("");

    $("#contactLinks").innerHTML = [
      [`mailto:${o.email}`, "mail", o.email, ""], [o.github, "github", "GitHub", ' target="_blank" rel="noopener noreferrer"'],
      [o.linkedin, "linkedin", "LinkedIn", ' target="_blank" rel="noopener noreferrer"'], [o.cv, "download", U("cv"), " download"],
    ].map(([h, i, l, x]) => `<li><a href="${esc(h)}"${x}>${ico(i)}<span>${esc(l)}</span></a></li>`).join("");
    $("#footSocial").innerHTML = [[o.github, "github", "GitHub"], [o.linkedin, "linkedin", "LinkedIn"], [`mailto:${o.email}`, "mail", "Email"]]
      .map(([h, i, l]) => `<a href="${esc(h)}" aria-label="${l}" target="_blank" rel="noopener noreferrer">${ico(i)}</a>`).join("");
    $("#year").textContent = new Date().getFullYear();

    icons(); observeReveals();
  }

  /* ---------- Projects: search + filter + details ---------- */
  let cat = "all", query = "";
  function renderChips() {
    $("#chips").innerHTML = [{ id: "all", label: P.ui.all }, ...P.categories]
      .map((c) => `<button class="chip" type="button" data-cat="${c.id}" aria-pressed="${c.id === cat}">${esc(t(c.label))}</button>`).join("");
  }
  function renderProjects() {
    const q = query.trim().toLowerCase();
    const list = P.projects.filter((p) => (cat === "all" || p.cat === cat) &&
      [t(p.title), t(p.desc), p.tech.join(" "), catLabel(p.cat)].join(" ").toLowerCase().includes(q));
    $("#projGrid").innerHTML = list.map((p) => `
      <article class="card proj reveal">
        <div class="proj-img"><img src="${esc(p.thumb)}" alt="" loading="lazy" width="640" height="400">${p.demo ? `<span class="tag">${esc(U("demo_tag"))}</span>` : ""}</div>
        <div class="proj-body">
          <span class="cat">${esc(catLabel(p.cat))}</span><h3>${esc(t(p.title))}</h3><p>${esc(t(p.desc))}</p>
          <ul class="tech">${p.tech.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          <div class="proj-actions">
            <button class="btn small" type="button" data-detail="${esc(p.id)}">${ico("file-text")}${esc(U("details"))}</button>
            ${linkBtn(p.live, U("live"), "external-link")}${linkBtn(p.source, U("source"), "code")}
          </div>
        </div>
      </article>`).join("");
    $("#projEmpty").hidden = list.length > 0;
    icons(); observeReveals();
  }
  function initProjects() {
    $("#chips").addEventListener("click", (e) => {
      const b = e.target.closest("[data-cat]"); if (!b) return;
      cat = b.dataset.cat; renderChips(); renderProjects();
    });
    $("#search").addEventListener("input", (e) => { query = e.target.value; renderProjects(); });
    $("#projGrid").addEventListener("click", (e) => { const b = e.target.closest("[data-detail]"); if (b) openProject(b.dataset.detail); });
    $("#certGrid").addEventListener("click", (e) => { const b = e.target.closest("[data-cert]"); if (b) openCert(+b.dataset.cert); });
  }

  /* ---------- Modal (mission report / certificate) ---------- */
  const modal = $("#modal");
  function openProject(id) {
    const p = P.projects.find((x) => x.id === id); if (!p) return;
    const body = P.detailFields.map((f) => {
      const v = p.details && p.details[f.key] ? t(p.details[f.key]) : f.key === "tech" ? p.tech.join(", ") : t(P.detailPlaceholder);
      return `<h4>${esc(t(f.label))}</h4><p>${esc(v)}</p>`;
    }).join("");
    $("#modalBody").innerHTML = `<article class="report"><header class="report-head"><span class="mono">${esc(U("report"))} · ${esc(catLabel(p.cat))}${p.demo ? " · " + esc(U("demo_tag")) : ""}</span><h3>${esc(t(p.title))}</h3></header>${body}<div class="proj-actions" style="margin-top:1.4rem">${linkBtn(p.live, U("live"), "external-link")}${linkBtn(p.source, U("source"), "code")}</div></article>`;
    icons(); modal.showModal();
  }
  function openCert(i) {
    const c = P.certificates[i];
    $("#modalBody").innerHTML = `<div class="cert-view"><h3 style="margin-bottom:1rem">${esc(t(c.title))}</h3><img src="${esc(c.img)}" alt="${esc(t(c.title))}"></div>`;
    modal.showModal();
  }
  function initModal() {
    $("#modalX").addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
  }

  /* ---------- Image reconstruction (inspired by the record's image-decoding diagram) ---------- */
  const Recon = (() => {
    const cv = $("#recon"), wv = $("#wave"), log = $("#reconLog"), scan = $("#scanline");
    const W = 240, H = 320, cx = cv.getContext("2d"), wx = wv.getContext("2d");
    cv.width = W; cv.height = H; wv.width = 480; wv.height = 112;
    let tint, color, ready, raf = 0;

    function build(im) {
      color = document.createElement("canvas"); color.width = W; color.height = H;
      const c = color.getContext("2d");
      if (im) { const s = Math.max(W / im.width, H / im.height); c.drawImage(im, (W - im.width * s) / 2, 0, im.width * s, im.height * s); }
      else { /* placeholder silhouette when the photo is missing */
        c.fillStyle = "#0b1226"; c.fillRect(0, 0, W, H); c.fillStyle = "#d6b26a";
        c.beginPath(); c.arc(W / 2, 120, 46, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(W / 2, 270, 90, 80, 0, 0, 6.283); c.fill();
      }
      tint = document.createElement("canvas"); tint.width = W; tint.height = H;
      const tc = tint.getContext("2d"), data = c.getImageData(0, 0, W, H), d = data.data;
      for (let i = 0; i < d.length; i += 4) {          // luminance -> antique gold
        const l = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
        d[i] = 10 + l * 233; d[i + 1] = 14 + l * 206; d[i + 2] = 30 + l * 132;
      }
      tc.putImageData(data, 0, 0);
    }
    const load = () => (ready = ready || new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = P.owner.photo; }).then(build));

    function wave(e, T, stroke) {
      const w = wv.width, h = wv.height, amp = e < T.wave ? 1 : Math.max(0, 1 - (e - T.wave) / (T.scan * 0.85));
      wx.clearRect(0, 0, w, h); wx.strokeStyle = stroke; wx.lineWidth = 2; wx.beginPath();
      const end = e < T.wave ? (e / T.wave) * w : w;
      for (let px = 0; px <= end; px += 2) {
        const y = h / 2 + amp * h * 0.38 * (Math.sin(px * 0.06 + e * 0.012) * 0.55 + Math.sin(px * 0.17) * 0.3 + Math.sin(px * 0.41 + e * 0.02) * 0.15);
        px ? wx.lineTo(px, y) : wx.moveTo(px, y);
      }
      wx.stroke();
    }
    function finalFrame() { cx.drawImage(color, 0, 0); scan.style.opacity = 0; wx.clearRect(0, 0, 480, 112); log.textContent = "SUBJECT IDENTIFIED."; }

    function play() {
      cancelAnimationFrame(raf);
      load().then(() => {
        if (reduce) { finalFrame(); return; }
        const T = { wave: 1400, scan: 3800, fade: 900 }, steps = [16, 8, 4, 2, 1], done = steps.map(() => 0);
        const stroke = getComputedStyle(root).getPropertyValue("--gold-hi").trim() || "#f3dca2";
        const rows = (j, upto) => { const s = steps[j]; for (let y = Math.ceil(done[j] / s) * s; y <= upto && y < H; y += s) cx.drawImage(tint, 0, y, W, 1, 0, y, W, s); done[j] = upto; };
        cx.clearRect(0, 0, W, H); log.textContent = "IMAGE TRANSMISSION: RECEIVED"; scan.style.opacity = 0;
        const t0 = performance.now(); let pct = -1, phase = 0;
        const frame = (now) => {
          const e = now - t0; wave(e, T, stroke);
          if (e < T.wave) { /* 1. waveform appears */ }
          else if (e < T.wave + T.scan) {                  // 2-4. scan lines build the portrait, coarse to fine
            const q = (e - T.wave) / T.scan, pi = Math.min(4, Math.floor(q * 5)), sy = (q * 5 - pi) * H;
            for (let j = 0; j < pi; j++) if (done[j] < H) rows(j, H);
            rows(pi, sy); scan.style.opacity = 1; scan.style.top = (sy / H) * 100 + "%";
            const n = Math.round(q * 100); if (n !== pct) { pct = n; log.textContent = `RECONSTRUCTING IMAGE... ${n}%`; }
          } else if (e < T.wave + T.scan + T.fade) {      // 5. full image fades in
            steps.forEach((s, j) => rows(j, H)); cx.drawImage(tint, 0, 0);
            cx.globalAlpha = (e - T.wave - T.scan) / T.fade; cx.drawImage(color, 0, 0); cx.globalAlpha = 1;
            scan.style.opacity = 0; if (phase < 1) { phase = 1; log.textContent = "SUBJECT IDENTIFIED."; }
          } else { finalFrame(); return; }                 // 6. confirmation
          raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
      });
    }
    function init() {
      load();
      new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { play(); io.disconnect(); } }, { threshold: 0.35 }).observe($("#reconCard"));
      $("#reconReplay").addEventListener("click", play);
    }
    return { init };
  })();

  /* ---------- Pulsar map (cover diagram used as the "origin" mark) ---------- */
  function drawPulsar() {
    const L = [[10, .95], [34, .78], [58, .9], [80, .62], [104, .86], [128, .7], [150, .95], [176, .6], [200, .82], [224, .7], [248, .9], [272, .55], [300, .8], [330, .68]];
    let s = `<circle cx="100" cy="100" r="2.6" fill="currentColor"/>`;
    L.forEach(([deg, len]) => {
      const a = (deg * Math.PI) / 180, r = 88 * len, ex = 100 + Math.cos(a) * r, ey = 100 - Math.sin(a) * r;
      s += `<line x1="100" y1="100" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}" stroke-width="1"/>`;
      for (let k = 1; k <= 3; k++) { const q = r * (1 - k * 0.08), tx = 100 + Math.cos(a) * q, ty = 100 - Math.sin(a) * q, nx = -Math.sin(a) * 2.6, ny = -Math.cos(a) * 2.6; s += `<line x1="${(tx - nx).toFixed(1)}" y1="${(ty + ny).toFixed(1)}" x2="${(tx + nx).toFixed(1)}" y2="${(ty - ny).toFixed(1)}" stroke-width=".8"/>`; }
    });
    $("#pulsar").innerHTML = s;
  }

  /* ---------- Contact form: mailto (no backend needed) ---------- */
  function initContact() {
    $("#contactForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target.elements, name = f["name"].value.trim(), mail = f["email"].value.trim(), msg = f["message"].value.trim(), out = $("#formMsg");
      if (!name || !msg || !/^\S+@\S+\.\S+$/.test(mail)) { out.textContent = U("form_err"); return; }
      const subject = encodeURIComponent(`Portfolio message from ${name}`);
      const body = encodeURIComponent(`${msg}\n\n— ${name} (${mail})`);
      out.textContent = U("form_ok");
      location.href = `mailto:${P.owner.email}?subject=${subject}&body=${body}`;
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    $("#themeBtn").addEventListener("click", () => setTheme(root.dataset.theme === "light" ? "dark" : "light", true));
    $("#langBtn").addEventListener("click", () => setLang(lang === "id" ? "en" : "id"));
    Stars.init(); setTheme(root.dataset.theme || "dark");
    initScroll(); initProjects(); initModal(); initContact(); drawPulsar();
    setLang(lang);
    Recon.init(); Loader.start();
  }
  document.addEventListener("DOMContentLoaded", boot);
})();
