/* Ferch Studio | Datenschutz-Hinweis für die Konzeptseiten
   Setzt keine Cookies. Gespeichert wird nur die Auswahl (localStorage, ein Schlüssel pro Seite).
   Externe Inhalte (Classik: Karten von OpenFreeMap, Hotelvideos) laden erst nach Zustimmung.
   Einbindung: <script src=".../consent/consent.js" data-site="classik|fritten|mood|abc|bite" defer></script>
   API: window.fsConsent { get, ok, when(fn), gate(el, run, kind), scan(scope), open() } und das Event "fs-consent". */
(function () {
  "use strict";
  if (window.fsConsent) return;
  var me = document.currentScript;
  var HOSTS = { "classik-hotel-collection": "classik", "frittenwirtschaft": "fritten", "the-mood-burger": "mood", "abclean": "abc", "bite-club": "bite" };
  var FERCH_PRIVACY = "https://ferchstudio.webflow.io/datenschutz";
  var site = me && me.getAttribute("data-site");
  if (!site) for (var h in HOSTS) if (location.hostname.indexOf(h) > -1) { site = HOSTS[h]; break; }

  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var TXT_DU = "Wir messen nichts und setzen keine Werbe-Cookies. Gespeichert wird nur, dass du diesen Hinweis gesehen hast.";
  var TXT_SIE = "Wir messen nichts und setzen keine Werbe-Cookies. Gespeichert wird nur, dass Sie diesen Hinweis gesehen haben.";
  var CHECK = function (vb, sw) { return '<svg viewBox="0 0 ' + vb + " " + vb + '" width="' + vb + '" height="' + vb + '" fill="none" aria-hidden="true"><path d="' + (vb === 14 ? "M1.5 7.4 5.2 11 12.5 3.2" : vb === 16 ? "M3 8.4 6.4 11.6 13 4.6" : "M4.5 12.6 9.6 17.5 19.5 6.8") + '" stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/></svg>'; };

  /* Classik: Zeichen-Stagger wie die Buttons der Seite (Osmo), ohne das Seiten-Skript zu brauchen */
  function classikBtn(label, attr) {
    var i = 0, words = label.split(" ").map(function (w) {
      return '<span class="w">' + w.split("").map(function (c) { return '<span style="transition-delay:' + (i++ * 0.012).toFixed(3) + 's">' + esc(c) + "</span>"; }).join("") + "</span>";
    }).join(" ");
    return '<button type="button" class="btn is-accent fsc_btn" ' + attr + ' aria-label="' + esc(label) + '"><span class="btn_text">' + words + '</span><svg class="btn_icon" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M1.5 7.4 5.2 11 12.5 3.2" stroke="currentColor" stroke-width="1.4"/></svg></button>';
  }

  var SITES = {
    classik: {
      privacy: "/datenschutz", avoid: ".book-dock,.sticky-book",
      title: "Keine Tracking-Cookies.",
      text: "Wir messen nichts und setzen keine Werbe-Cookies. Die Hotelkarten (OpenFreeMap) und die Hotelvideos (vom Server der Classik Hotel Collection) laden erst, wenn Sie zustimmen.",
      accept: function () { return classikBtn("Erlauben", "data-fsc-accept"); }, decline: "Nur notwendige",
      wait: function () { return !document.documentElement.classList.contains("is-intro"); },
      gate: {
        map: ["Die Karte kommt von OpenFreeMap und lädt erst, wenn Sie zustimmen.", "Karte anzeigen"],
        video: ["Das Video liegt auf dem Server der Classik Hotel Collection und lädt erst, wenn Sie zustimmen.", "Video laden"]
      },
      gateBtn: function (label) { return classikBtn(label, "data-fsc-accept"); },
      css: ".fsc--classik{padding:1.25rem 1.25rem 1.125rem;border-radius:.95rem;background:#fcfaf8;color:#1c2326;box-shadow:0 0 0 1px rgba(28,35,38,.08),0 34px 70px -34px rgba(28,35,38,.5);font-family:'Hanken Grotesk',system-ui,sans-serif}" +
        ".fsc--classik .fsc_title{font-family:'Antic Didone',Didot,Georgia,serif;font-size:1.45rem;line-height:1.1;letter-spacing:-.01em;margin-bottom:.55rem}" +
        ".fsc--classik .fsc_text{font-size:.875rem;line-height:1.55;color:#5d6567}" +
        ".fsc--classik .fsc_link{color:#1c2326;text-decoration:underline;text-decoration-color:rgba(28,35,38,.35);text-underline-offset:.22em;transition:text-decoration-color .3s}.fsc--classik .fsc_link:hover{text-decoration-color:currentColor}" +
        ".fsc--classik .btn{width:auto;height:2.75rem;min-height:0;margin:0;padding:0 1.25rem;font-size:.875rem;white-space:nowrap}" +
        ".fsc--classik .fsc_decline{font-size:.875rem;font-weight:500;color:#1c2326}" +
        ".fsc-gate--classik{background:#efeae1;color:#1c2326;font-family:'Hanken Grotesk',system-ui,sans-serif}" +
        ".fsc-gate--classik .fsc-gate_box{max-width:19rem;padding:1.4rem 1.5rem 1.5rem;border-radius:.75rem;background:#fcfaf8;box-shadow:0 0 0 1px rgba(28,35,38,.08),0 24px 50px -30px rgba(28,35,38,.45)}" +
        ".fsc-gate--classik .fsc-gate_text{font-size:.9rem;line-height:1.5;color:#5d6567}" +
        ".fsc-gate--classik .btn{width:auto;height:2.75rem;min-height:0;margin:0;padding:0 1.25rem;font-size:.875rem}" +
        ".media[data-video=portrait] .fsc-gate--classik,.media .fsc-gate--classik{background:#27363b}" +
        ".hmap .fsc-gate{align-items:flex-start;justify-content:flex-start}" +
        "@media (max-width:767px){.hmap .fsc-gate{padding:.9rem}.fsc--classik{padding:1rem 1rem .95rem}.fsc--classik .fsc_title{font-size:1.25rem;margin-bottom:.4rem}.fsc--classik .fsc_text{font-size:.8125rem}}"
    },
    fritten: {
      privacy: FERCH_PRIVACY, avoid: ".dock_component",
      title: "Keine Tracking-Cookies.", text: TXT_DU,
      ack: '<button type="button" class="button is-3d fsc_btn" data-fsc-ack><span class="button_cube"><span class="button_face is-ink">Alles klar</span><span class="button_face is-ink is-back" aria-hidden="true">Alles klar</span></span></button>',
      css: ".fsc--fritten{padding:1.15rem 1.25rem 1.4rem;border:3px solid #15110e;border-radius:.5rem;background:#fff3dc;color:#15110e;box-shadow:8px 8px 0 #15110e;font-family:Archivo,sans-serif}" +
        ".fsc--fritten .fsc_title{font-family:'Big Shoulders Display',sans-serif;font-weight:900;font-size:2rem;line-height:.92;text-transform:uppercase;margin-bottom:.5rem}" +
        ".fsc--fritten .fsc_text{font-size:.875rem;font-weight:500;line-height:1.5}" +
        ".fsc--fritten .fsc_link{color:inherit;font-weight:700;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.2em}" +
        ".fsc--fritten .button{font-size:1.05rem;box-shadow:0 5px 0 #15110e}" +
        "@media (max-width:767px){.fsc--fritten{box-shadow:6px 6px 0 #15110e;padding:1rem 1rem 1.25rem}.fsc--fritten .fsc_title{font-size:1.6rem}.fsc--fritten .fsc_text{font-size:.8125rem}}"
    },
    mood: {
      privacy: "/datenschutz", avoid: ".mb-dock",
      title: "Keine Tracking-Cookies.", text: TXT_DU,
      ack: '<button type="button" class="button is-blue is-small fsc_btn" data-fsc-ack><span class="mb-roll"><span>Alles klar</span><span aria-hidden="true">Alles klar</span></span></button>',
      css: ".fsc--mood{padding:1.25rem 1.25rem 1.4rem;border:3px solid #171717;border-radius:1.6rem;background:#fff;color:#171717;box-shadow:0 8px 0 #171717;font-family:Outfit,sans-serif}" +
        ".fsc--mood .fsc_title{font-family:'Archivo Cond',sans-serif;font-weight:900;font-size:1.85rem;line-height:.95;text-transform:uppercase;color:#0000fe;margin-bottom:.5rem}" +
        ".fsc--mood .fsc_text{font-size:.9rem;line-height:1.45}" +
        ".fsc--mood .fsc_link{color:#0000fe;font-weight:600;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.2em}" +
        "@media (max-width:767px){.fsc--mood{padding:1rem 1rem 1.2rem;border-radius:1.25rem;box-shadow:0 6px 0 #171717}.fsc--mood .fsc_title{font-size:1.55rem}.fsc--mood .fsc_text{font-size:.85rem}}"
    },
    abc: {
      privacy: "/datenschutz", avoid: ".nav_mobile-bar",
      title: "Keine Tracking-Cookies.", text: TXT_SIE,
      ack: '<button type="button" class="btn is-full is-small fsc_btn" data-fsc-ack><span class="btn_text"><span class="btn_label">Verstanden</span></span><span class="btn_icon">' + CHECK(16, 1.7) + "</span></button>",
      css: ".fsc--abc{padding:1.35rem 1.35rem 1.25rem;border-radius:1.5rem;background:#fff;color:#0c1838;box-shadow:inset 0 0 0 1px rgba(7,41,113,.08),0 30px 60px -30px rgba(4,26,76,.6);font-family:'DM Sans',sans-serif}" +
        ".fsc--abc .fsc_title{font-family:Sora,sans-serif;font-weight:500;font-size:1.15rem;line-height:1.25;letter-spacing:-.03em;color:#072971;margin-bottom:.45rem}" +
        ".fsc--abc .fsc_text{font-size:.875rem;line-height:1.55;color:#4b5875}" +
        ".fsc--abc .fsc_link{color:#072971;font-weight:500}" +
        ".fsc--abc .btn{width:auto;flex:0 0 auto}.fsc--abc .btn svg{display:block;width:1rem;height:1rem}" +
        "@media (max-width:767px){.fsc--abc{padding:1.1rem 1.1rem 1rem;border-radius:1.25rem}.fsc--abc .fsc_text{font-size:.8125rem}}"
    },
    bite: {
      privacy: FERCH_PRIVACY, avoid: "",
      title: "Keine Tracking-Cookies.", text: TXT_DU,
      ack: '<button type="button" class="button is-blue fsc_btn" data-fsc-ack><span class="button_text">Alles klar</span><span class="button_icon">' + CHECK(24, 3) + "</span></button>",
      css: ".fsc--bite{padding:1.2rem 1.25rem 1.4rem;border:3px solid #121110;background:#fdfaf3;color:#121110;box-shadow:6px 6px 0 #121110;font-family:'Schibsted Grotesk',sans-serif}" +
        ".fsc--bite .fsc_title{font-family:'Anybody Display',sans-serif;font-weight:900;font-size:1.4rem;line-height:.95;letter-spacing:-.025em;text-transform:uppercase;color:#2a63f4;margin-bottom:.55rem}" +
        ".fsc--bite .fsc_text{font-size:.875rem;font-weight:500;line-height:1.5}" +
        ".fsc--bite .fsc_link{color:inherit;font-weight:700;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.2em}" +
        ".fsc--bite .button{padding:.7rem 1rem .7rem 1.15rem;font-size:.875rem;box-shadow:4px 4px 0 #121110}" +
        "@media (max-width:767px){.fsc--bite{padding:1rem 1rem 1.2rem}.fsc--bite .fsc_title{font-size:1.3rem}.fsc--bite .fsc_text{font-size:.8125rem}}"
    }
  };
  var C = SITES[site];
  if (!C) return;

  /* ---------- Speicher ---------- */
  var KEY = "fs-consent-" + site;
  var get = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var set = function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} };
  var ok = function () { return get() === "all"; };
  var queue = [];
  var when = function (fn) { if (ok()) fn(); else queue.push(fn); };
  var fire = function () { try { document.dispatchEvent(new CustomEvent("fs-consent", { detail: { value: get() } })); } catch (e) {} };
  function choose(v) {
    set(v); hide(); fire();
    if (v === "all") queue.splice(0).forEach(function (f) { try { f(); } catch (e) {} });
  }

  /* ---------- Styles ---------- */
  var base = ".fsc{position:fixed;z-index:999;left:1rem;bottom:var(--fsc-b,1rem);width:min(23rem,calc(100vw - 2rem));box-sizing:border-box;opacity:0;visibility:hidden;transform:translate3d(0,1rem,0);transition:opacity .5s cubic-bezier(.22,1,.36,1),transform .5s cubic-bezier(.22,1,.36,1),visibility 0s linear .5s,bottom .45s cubic-bezier(.22,1,.36,1);-webkit-font-smoothing:antialiased}" +
    ".fsc.is-in{opacity:1;visibility:visible;transform:none;transition-delay:0s}" +
    ".fsc p{margin:0}.fsc_text{margin:0;text-wrap:pretty}" +
    ".fsc_actions{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem 1.1rem;margin-top:1rem}" +
    ":where(.fsc,.fsc-gate) button{-webkit-appearance:none;appearance:none;margin:0;border:0;background:none;font:inherit;color:inherit;cursor:pointer}" +
    ".fsc_decline{padding:.35rem 0;text-decoration:underline;text-decoration-color:currentColor;text-underline-offset:.25em;text-decoration-thickness:1px}" +
    ".fsc_decline:hover{text-decoration-thickness:2px}" +
    ".fsc-gated{position:relative}" +
    ".fsc-gate{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;padding:1.25rem;text-align:center}" +
    ".fsc-gate_box{display:flex;flex-direction:column;align-items:center;gap:1rem}" +
    ".fsc-gate_text{margin:0;text-wrap:pretty}" +
    "@media (max-width:767px){.fsc{left:.75rem;right:.75rem;width:auto}.fsc_actions{margin-top:.85rem}}" +
    "@media (max-width:479px){.fsc .fsc_title{display:none}}" +
    "@media (prefers-reduced-motion:reduce){.fsc,.fsc.is-in{transform:none;transition:opacity .2s,visibility 0s linear .2s}.fsc.is-in{transition-delay:0s}}";
  var st = document.createElement("style");
  st.id = "fsc-style";
  st.textContent = base + C.css;
  (document.head || document.documentElement).appendChild(st);

  /* ---------- Hinweis ---------- */
  var el = null, placeTimer = 0, cur = -1;
  function build() {
    el = document.createElement("div");
    el.className = "fsc fsc--" + site;
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Datenschutz-Hinweis");
    var actions = C.ack ? C.ack : C.accept() + '<button type="button" class="fsc_decline" data-fsc-decline>' + esc(C.decline) + "</button>";
    el.innerHTML = '<p class="fsc_title">' + esc(C.title) + '</p><p class="fsc_text">' + esc(C.text) + ' <a class="fsc_link" href="' + esc(C.privacy) + '">Datenschutz</a></p><div class="fsc_actions">' + actions + "</div>";
    document.body.appendChild(el);
  }
  function show() {
    if (!el) build();
    place(true);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("is-in"); }); });
    clearInterval(placeTimer);
    placeTimer = setInterval(place, 300);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
  }
  function hide() {
    if (!el) return;
    if (el.contains(document.activeElement)) document.activeElement.blur();
    el.classList.remove("is-in");
    clearInterval(placeTimer);
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", onScroll);
  }
  var raf = 0;
  function onScroll() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; place(); }); }

  /* Abstand nach unten: über Buchungsleisten, Docks und Badges, die gerade sichtbar unten stehen */
  var AVOID = ".w-webflow-badge,.fs-concept" + (C.avoid ? "," + C.avoid : "");
  function place(now) {
    if (!el) return;
    var vh = innerHeight, mob = innerWidth < 768, gap = mob ? 10 : 14, need = mob ? 12 : 16;
    var b = el.getBoundingClientRect();
    var list = document.querySelectorAll(AVOID);
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      var r = a.getBoundingClientRect();
      if (!r.width || !r.height || r.top >= vh - 1 || r.bottom < vh - 220) continue;
      if (r.right <= b.left + 1 || r.left >= b.right - 1) continue;
      var cs = getComputedStyle(a);
      if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) < 0.05) continue;
      need = Math.max(need, Math.ceil(vh - r.top + gap));
    }
    if (need !== cur) {
      if (now === true) el.style.transition = "none";
      el.style.setProperty("--fsc-b", need + "px");
      cur = need;
      if (now === true) { el.offsetHeight; el.style.transition = ""; }
    }
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : e.target.parentElement;
    if (!t || !t.closest) return;
    if (t.closest("[data-fsc-accept]")) { e.preventDefault(); choose("all"); }
    else if (t.closest("[data-fsc-decline]")) { e.preventDefault(); choose("necessary"); }
    else if (t.closest("[data-fsc-ack]")) { e.preventDefault(); choose("seen"); }
    else if (t.closest("[data-consent-open]")) { e.preventDefault(); show(); }
  });

  /* ---------- Platzhalter für externe Inhalte ---------- */
  function gate(target, run, kind) {
    if (ok() || !C.gate || !target) { run(); return; }
    var t = C.gate[kind] || C.gate.map;
    var g = document.createElement("div");
    g.className = "fsc-gate fsc-gate--" + site;
    g.innerHTML = '<div class="fsc-gate_box"><p class="fsc-gate_text">' + esc(t[0]) + "</p>" + C.gateBtn(t[1]) + "</div>";
    var host = target;
    var gated = getComputedStyle(host).position === "static";
    if (gated) host.classList.add("fsc-gated");
    host.appendChild(g);
    queue.push(function () {
      g.remove();
      if (gated) host.classList.remove("fsc-gated");
      if (target.isConnected) run();
    });
  }
  function scan(scope) {
    var vids = (scope || document).querySelectorAll("video[data-consent-src]:not([data-fsc])");
    Array.prototype.forEach.call(vids, function (v) {
      v.setAttribute("data-fsc", "");
      gate(v.parentElement, function () { v.src = v.getAttribute("data-consent-src"); }, "video");
    });
  }

  window.fsConsent = { site: site, get: get, ok: ok, when: when, gate: gate, scan: scan, open: show };

  function start() {
    scan(document);
    if (get()) return;
    var t0 = Date.now();
    (function tick() {
      var dt = Date.now() - t0;
      if (dt < 1500 || (C.wait && !C.wait() && dt < 9000)) { setTimeout(tick, 250); return; }
      show();
    })();
  }
  function ready() { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true }); else start(); }
  if (document.prerendering) document.addEventListener("prerenderingchange", ready, { once: true });
  else ready();
})();
