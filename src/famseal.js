/* ================= the family's seals, each as its own app draws it =================
   Her words (3 December 2026): "I also want you to remove the white square from around Ingenium's logo on the page. I actually want it to
   retain its 3D engine button look and animation retained inside of Nexus the same way that it is done inside of Ingenium. I want the same for
   all of my apps 3D buttons and I want their animations and 3D button look retained. I want Nexus to retain that capability for any new app that
   I make in the future, the same way that Ingenium's pages does"; and, on seeing the first try: "Please remove the white chunky circle that you
   added to Ingenium's logo. I was very clear in my request."
   So Ingenium's seal here is Ingenium's own: the drawing of its top bar's seal (seal3d), cut into its four layers and stood at their depths as
   Ingenium's R104 does it (the face with its rim at the back, the turning ring a little above it, the star above that and the heart stone in
   front), swaying, tilting toward the pointer, sinking when pressed; the star still turns, the stone still beats and the ring still turns
   against them, on Ingenium's own clocks and in its own colours by day and by night. Each press plays one of Ingenium's own flourishes (R175):
   the spin, the pulse, the hop, the wobble, the twirl or the beat, never the same twice running, and every seventh press the grand one. Nothing
   is drawn round it: no white margin and no added ring (the picture used before was the app's icon, whose white margin made the ring).
   For an app to come: NXFAM.add(name, { svg: markup }) takes a seal drawn as Ingenium's is (its ring marked seal-counter, its star seal-spin, its
   heart seal-heart), and cuts it into layers the same way; NXFAM.add(name, { layers: [{ z, src }] }) takes a seal already cut into pictures,
   each standing off the face by its depth z, as Ingenium's Ingenia page holds them; NXFAM.add(name, { src }) takes a flat picture, which stands
   as one layer with the same sway, tilt and press. NXFAM.mount(host, name, size) puts the app's seal, as a key, into host. */
(function () {
  "use strict";
  var W = window, D = document, N = 0;
  /* ---- Ingenium's styles: R104's layers, its seal's colours and clocks, R175's key; only the names of night and of the motion follow Lares ---- */
  var CSS = [
    'html body .isl{position:relative;display:block;width:var(--S);height:var(--S);flex:0 0 auto;perspective:calc(var(--S) * 4);--rx:0deg;--ry:0deg;--cdl:0px;--cds:1;border-radius:50%;overflow:visible;filter:none !important;animation:none !important;transform:none !important;transition:none !important;-webkit-tap-highlight-color:transparent}',
    'html body .isl .isl-tilt{position:absolute;left:0;top:0;width:100%;height:100%;display:block;transform-style:preserve-3d;transform:rotateX(var(--rx)) rotateY(var(--ry)) translateY(var(--cdl)) scale(var(--cds));transition:transform .35s cubic-bezier(.2,.8,.2,1)}',
    'html body .isl .isl-idle{position:absolute;left:0;top:0;width:100%;height:100%;display:block;transform-style:preserve-3d;animation:islSway 7s ease-in-out infinite}',
    'html body .isl .isl-edge{position:absolute;left:0;top:0;width:100%;height:100%;display:block;transform-style:preserve-3d;pointer-events:none}',
    'html body .isl .isl-base{position:absolute;left:2.6%;top:2.6%;width:94.8%;height:94.8%;border-radius:50%;display:block;transform:translateZ(-.6px);background:radial-gradient(circle at var(--gx,36%) var(--gy,26%),rgba(255,255,255,.95) 0%,rgba(255,255,255,0) 44%),radial-gradient(circle at 50% 40%,#ffffff 0%,#f7f3fc 62%,#e6dcf3 100%);box-shadow:0 0 0 calc(var(--S) * .005) rgba(106,63,181,.20),0 calc(var(--S) * .012) calc(var(--S) * .016) rgba(42,20,80,.15),0 calc(var(--S) * .03) calc(var(--S) * .045) rgba(42,20,80,.06);transition:box-shadow .35s cubic-bezier(.2,.8,.2,1)}',
    'html[data-mode="night"] body .isl .isl-base{background:radial-gradient(circle at var(--gx,36%) var(--gy,26%),rgba(255,255,255,.13) 0%,rgba(255,255,255,0) 44%),radial-gradient(circle at 50% 40%,#372d4d 0%,#241d33 62%,#15111d 100%);box-shadow:0 0 0 calc(var(--S) * .005) rgba(183,156,230,.26),0 calc(var(--S) * .012) calc(var(--S) * .016) rgba(0,0,0,.34),0 calc(var(--S) * .03) calc(var(--S) * .045) rgba(0,0,0,.16)}',
    'html body .isl.hover .isl-base{box-shadow:0 0 0 calc(var(--S) * .005) rgba(106,63,181,.24),0 calc(var(--S) * .02) calc(var(--S) * .026) rgba(42,20,80,.15),0 calc(var(--S) * .05) calc(var(--S) * .07) rgba(42,20,80,.07)}',
    'html[data-mode="night"] body .isl.hover .isl-base{box-shadow:0 0 0 calc(var(--S) * .005) rgba(183,156,230,.30),0 calc(var(--S) * .02) calc(var(--S) * .026) rgba(0,0,0,.34),0 calc(var(--S) * .05) calc(var(--S) * .07) rgba(0,0,0,.17)}',
    'html body .isl.down .isl-base{transition-duration:.08s;box-shadow:0 0 0 calc(var(--S) * .005) rgba(106,63,181,.20),0 calc(var(--S) * .005) calc(var(--S) * .009) rgba(42,20,80,.17)}',
    'html[data-mode="night"] body .isl.down .isl-base{box-shadow:0 0 0 calc(var(--S) * .005) rgba(183,156,230,.26),0 calc(var(--S) * .005) calc(var(--S) * .009) rgba(0,0,0,.38)}',
    'html body .isl .isl-cast{position:absolute;left:17%;right:17%;bottom:-5%;height:9%;border-radius:50%;display:block;background:rgba(42,20,80,.14);filter:blur(calc(var(--S) * .045));transform:translateZ(calc(var(--S) * -.12));transition:opacity .35s ease,transform .35s ease}',
    'html[data-mode="night"] body .isl .isl-cast{background:rgba(0,0,0,.36)}',
    'html body .isl .isl-layer{position:absolute;left:0;top:0;width:200%;height:200%;transform-origin:0 0;display:block;pointer-events:none}',
    /* 4 December 2026: her words, "the little purple circle from the Ingenium app logo keep on sticking out of the logo and hanging on the top
       left corner when I click on it". The press used to scale and turn each layer's picture itself: an svg carrying its own shadow filter,
       inside the seal's 3D scene. A browser may place such a picture wrongly while it moves. Now each picture sits in a plain box of its own
       size (.isl-anim), and the press moves that box, about its middle; the picture, its shadow and its slow lift stay as they were. */
    'html body .isl .isl-anim{position:absolute;left:0;top:0;display:block;width:100%;height:100%;transform-style:preserve-3d;transform-origin:50% 50%;pointer-events:none}',
    'html body .isl .isl-anim > svg,html body .isl .isl-layer > img{display:block;width:100% !important;height:100% !important;max-width:none !important;margin:0 !important;overflow:visible;pointer-events:none;filter:none;outline:none !important;border-radius:0 !important}',
    'html body .isl .isl-back{transform:scale(.5)}',
    'html body .isl .isl-ring{--fz:.065;--fk:.98375;transform-style:preserve-3d}',
    'html body .isl .isl-star{--fz:.11;--fk:.9725}',
    'html body .isl .isl-heart{--fz:.25;--fk:.9375}',
    'html body .isl :is(.isl-ring,.isl-star,.isl-heart,.isl-z){transform:translate(calc(var(--S) * .5),calc(var(--S) * .5)) translateZ(calc(var(--S) * var(--fz))) scale(var(--fk)) translate(calc(var(--S) * -.5),calc(var(--S) * -.5)) scale(.5)}',
    'html body .isl .isl-ring > .isl-anim > svg{filter:drop-shadow(calc(var(--S) * .004) calc(var(--S) * .01) calc(var(--S) * .004) rgba(42,20,80,.15));animation:islLift 7s ease-in-out infinite}',
    'html body .isl .isl-star > .isl-anim > svg{filter:drop-shadow(calc(var(--S) * .004) calc(var(--S) * .012) calc(var(--S) * .006) rgba(42,20,80,.24)) drop-shadow(calc(var(--S) * .01) calc(var(--S) * .03) calc(var(--S) * .025) rgba(42,20,80,.12))}',
    'html body .isl .isl-heart > .isl-anim > svg{filter:drop-shadow(calc(var(--S) * .016) calc(var(--S) * .05) calc(var(--S) * .04) rgba(42,20,80,.26))}',
    'html[data-mode="night"] body .isl .isl-ring > .isl-anim > svg{filter:drop-shadow(calc(var(--S) * .004) calc(var(--S) * .01) calc(var(--S) * .005) rgba(0,0,0,.55))}',
    'html[data-mode="night"] body .isl .isl-star > .isl-anim > svg{filter:drop-shadow(calc(var(--S) * .004) calc(var(--S) * .012) calc(var(--S) * .008) rgba(0,0,0,.5)) drop-shadow(calc(var(--S) * .01) calc(var(--S) * .03) calc(var(--S) * .03) rgba(0,0,0,.3))}',
    'html[data-mode="night"] body .isl .isl-heart > .isl-anim > svg{filter:drop-shadow(calc(var(--S) * .016) calc(var(--S) * .045) calc(var(--S) * .045) rgba(0,0,0,.5))}',
    'html body .isl.hover{--cdl:calc(var(--S) * -.025)}',
    'html body .isl.hover .isl-idle,html body .isl.hover .isl-ring > .isl-anim > svg{animation-play-state:paused}',
    'html body .isl.hover .isl-cast{opacity:.75;transform:translateZ(calc(var(--S) * -.12)) scale(.92)}',
    'html body .isl.down{--cdl:calc(var(--S) * .05);--cds:.96}',
    'html body .isl.down .isl-tilt{transition-duration:.08s}',
    'html body .isl.down .isl-cast{opacity:1;transform:translateZ(calc(var(--S) * -.12)) scale(1.04)}',
    'html body .isl.knock .isl-tilt{animation:islKnock .55s cubic-bezier(.3,.7,.3,1)}',
    '@keyframes islSway{0%,100%{transform:rotateY(-18deg) rotateX(5deg)}50%{transform:rotateY(18deg) rotateX(-5deg)}}',
    '@keyframes islLift{0%,50%,100%{transform:translateZ(0)}25%,75%{transform:translateZ(calc(var(--S) * .07))}}',
    '@keyframes islKnock{0%{translate:0 calc(var(--S) * .03)}45%{translate:0 calc(var(--S) * -.035)}75%{translate:0 calc(var(--S) * .008)}100%{translate:0 0}}',
    'html[data-motion="minimal"] body .isl :is(.isl-idle,.isl-tilt,.isl-layer,.isl-cast),html[data-motion="minimal"] body .isl .isl-anim > svg{animation:none !important;transition:none !important}',
    'html[data-motion="minimal"] body .isl :is(.isl-idle,.isl-tilt){transform:none !important}',
    '@media (prefers-reduced-motion:reduce){html body .isl :is(.isl-idle,.isl-tilt,.isl-layer,.isl-cast),html body .isl .isl-anim > svg{animation:none !important;transition:none !important}html body .isl :is(.isl-idle,.isl-tilt){transform:none !important}}',
    /* the seal's own colours (Ingenium's base styles) */
    '.seal3d .s4-r0{stop-color:#b39bea}.seal3d .s4-r1{stop-color:#6a3fb5}.seal3d .s4-r2{stop-color:#472b7f}.seal3d .s4-sp{stop-color:#ffffff}.seal3d .s4-f0{stop-color:#ffffff}.seal3d .s4-f1{stop-color:#efe8f8}',
    '.seal3d .s4-w0{stop-color:#3b2066;stop-opacity:.14}.seal3d .s4-w1{stop-color:#ffffff;stop-opacity:.7}.seal3d .s4-fd{stop-color:#6a3fb5}.seal3d .s4-lit{fill:#9275d8}.seal3d .s4-shade{fill:#7853c3}',
    '.seal3d .s4-st0{stop-color:#8f68d8}.seal3d .s4-st1{stop-color:#4b2a86}.seal3d .s4-pl{stop-color:#dccff4}.seal3d .s4-cast{flood-color:#2a1450;flood-opacity:.30}.seal3d .s4-edge-hi{flood-color:#ffffff;flood-opacity:.42}.seal3d .s4-edge-lo{flood-color:#24104a;flood-opacity:.30}',
    '.seal3d .s4-breath{animation:s4Breath 4s ease-in-out infinite .62s}@keyframes s4Breath{0%,100%{opacity:.7}50%{opacity:1}}',
    'html[data-mode="night"] .seal3d .s4-r0{stop-color:#e2d5fa}html[data-mode="night"] .seal3d .s4-r1{stop-color:#9a7ad8}html[data-mode="night"] .seal3d .s4-r2{stop-color:#3d2572}html[data-mode="night"] .seal3d .s4-f0{stop-color:#372d4d}html[data-mode="night"] .seal3d .s4-f1{stop-color:#1a1524}',
    'html[data-mode="night"] .seal3d .s4-w0{stop-color:#000000;stop-opacity:.35}html[data-mode="night"] .seal3d .s4-w1{stop-color:#cdb8f0;stop-opacity:.45}html[data-mode="night"] .seal3d .s4-fd{stop-color:#b79ce6}html[data-mode="night"] .seal3d .s4-lit{fill:#a68ce6}html[data-mode="night"] .seal3d .s4-shade{fill:#8360cf}',
    'html[data-mode="night"] .seal3d .s4-st0{stop-color:#9f7ae6}html[data-mode="night"] .seal3d .s4-pl{stop-color:#e4d9f8}html[data-mode="night"] .seal3d .s4-cast{flood-color:#000000;flood-opacity:.55}html[data-mode="night"] .seal3d .s4-edge-hi{flood-color:#ffffff;flood-opacity:.5}html[data-mode="night"] .seal3d .s4-edge-lo{flood-color:#120826;flood-opacity:.35}',
    'html[data-motion="minimal"] .seal3d .s4-breath{animation:none}@media(prefers-reduced-motion:reduce){.seal3d .s4-breath{animation:none}}',
    /* its clocks: the star turns a quarter at a time (9 s a round), the heart beats (3.2 s), the ring turns against them (6.4 s) */
    '.seal3d .seal-spin{transform-origin:60px 60px;animation:sealEngine 9s cubic-bezier(.45,.05,.55,.95) infinite}',
    '.seal3d .seal-heart{transform-origin:60px 60px;animation:sealBeat 3.2s ease-in-out infinite}',
    '.seal3d .seal-counter{transform-origin:60px 60px;animation:sealCounter 6.4s linear infinite}',
    '@keyframes sealEngine{0%{transform:rotate(0deg)}22%{transform:rotate(90deg)}44%{transform:rotate(180deg)}66%{transform:rotate(270deg)}88%{transform:rotate(360deg)}100%{transform:rotate(360deg)}}',
    '@keyframes sealBeat{0%,100%{transform:scale(1)}14%{transform:scale(1.18)}28%{transform:scale(1.04)}42%{transform:scale(1.12)}56%{transform:scale(1)}}',
    '@keyframes sealCounter{from{transform:rotate(0deg)}to{transform:rotate(-360deg)}}',
    'html[data-motion="calm"] .seal3d .seal-spin{animation-duration:13s}html[data-motion="calm"] .seal3d .seal-counter{animation-duration:12.8s}html[data-motion="calm"] .seal3d .seal-heart{animation-duration:5s}',
    'html[data-motion="minimal"] .seal3d :is(.seal-spin,.seal-heart,.seal-counter){animation:none}@media(prefers-reduced-motion:reduce){.seal3d :is(.seal-spin,.seal-heart,.seal-counter){animation:none}}',
    /* R175: the key, its glow and its ripple (Ingenium's violet; gold for the beat and the grand one) */
    '.hx-seal{display:inline-block;position:relative;flex:none}',
    '.hx-seal .r175-seal{position:relative;display:grid;place-items:center;width:100%;height:100%;min-width:44px;min-height:44px;margin:0;padding:0;border:0;border-radius:50%;background:transparent;box-shadow:none;cursor:pointer;color:inherit;font:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation;-webkit-user-select:none;user-select:none;isolation:isolate}',
    '.hx-seal .r175-seal:hover,.hx-seal .r175-seal:active{background:transparent;box-shadow:none;transform:none}',
    '.hx-seal .r175-seal:focus{outline:none}.hx-seal .r175-seal:focus-visible{outline:2.5px solid #6a3fb5;outline-offset:5px}html[data-mode="night"] .hx-seal .r175-seal:focus-visible{outline-color:#c9b2f2}',
    '.hx-seal .r175-fx{position:relative;z-index:1;display:block;width:100%;height:100%;pointer-events:none}.hx-seal .r175-fx > .isl{margin:0 auto}',
    '.hx-seal .r175-seal .isl-anim,.hx-seal .r175-seal .isl-layer > img{transform-origin:50% 50%}',
    '.hx-seal .r175-glow,.hx-seal .r175-ripple{position:absolute;border-radius:50%;pointer-events:none;opacity:0}',
    '.hx-seal .r175-glow{inset:-16%;z-index:0;--r175-c:rgba(106,63,181,.34);background:radial-gradient(closest-side,var(--r175-c),rgba(106,63,181,0) 100%)}',
    'html[data-mode="night"] .hx-seal .r175-glow{--r175-c:rgba(201,178,242,.36)}.hx-seal .r175-glow.gold{--r175-c:rgba(198,150,60,.40)}html[data-mode="night"] .hx-seal .r175-glow.gold{--r175-c:rgba(232,196,120,.38)}',
    '.hx-seal .r175-ripple{inset:3%;z-index:2;border:2px solid #6a3fb5}html[data-mode="night"] .hx-seal .r175-ripple{border-color:#c9b2f2}'
  ].join("\n");
  /* Ingenium's seal, as its top bar draws it (seal3d) */
  var ING = '__ING_SEAL__';

  function still() { var m = D.documentElement.getAttribute("data-motion"); if (m === "minimal") return true; try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } }
  /* R104: which part of the drawing stands in which layer */
  function where(n) {
    var c = n.getAttribute("class") || "";
    if (n.tagName === "defs" || n.tagName === "title" || n.tagName === "desc") return "all";
    if (/\bseal-counter\b/.test(c)) return "ring";
    if (n.querySelector && n.querySelector(".seal-spin")) return "star";
    if (n.querySelector && n.querySelector(".seal-heart")) return "heart";
    return "back";
  }
  /* a copy of the seal holding one layer, its gradients and filters named afresh so that no copy borrows another's */
  function layer(svg, L) {
    var c = svg.cloneNode(true);
    Array.prototype.slice.call(c.children).forEach(function (n) { var w = where(n); if (w !== "all" && w !== L) c.removeChild(n); });
    try { c.classList.remove("seal"); } catch (e) {}
    c.setAttribute("aria-hidden", "true"); c.setAttribute("focusable", "false"); c.removeAttribute("width"); c.removeAttribute("height"); c.removeAttribute("style");
    var h = c.outerHTML, k = "nxf" + (++N) + "_";
    Array.prototype.slice.call(c.querySelectorAll("[id]")).forEach(function (n) {
      var id = n.getAttribute("id"), q = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      h = h.replace(new RegExp('id="' + q + '"', "g"), 'id="' + k + id + '"').replace(new RegExp("url\\(#" + q + "\\)", "g"), "url(#" + k + id + ")").replace(new RegExp('href="#' + q + '"', "g"), 'href="#' + k + id + '"');
    });
    return h;
  }
  function shell(inner) { return '<span class="isl-tilt"><span class="isl-idle"><span class="isl-cast" aria-hidden="true"></span><span class="isl-edge" aria-hidden="true"><i class="isl-base"></i></span>' + inner + '</span></span>'; }
  function buildSvg(markup) {
    var t = D.createElement("div"); t.innerHTML = markup; var svg = t.firstElementChild;
    return shell(["back", "ring", "star", "heart"].map(function (L) { return '<span class="isl-layer isl-' + L + '"><span class="isl-anim">' + layer(svg, L) + '</span></span>'; }).join(""));
  }
  /* a seal already cut into pictures: each stands off the face by its depth, and is drawn at the size it has there */
  function buildLayers(ls) {
    return '<span class="isl-tilt"><span class="isl-idle"><span class="isl-cast" aria-hidden="true"></span>' + ls.map(function (l, i) {
      var z = +l.z || 0, k = 1 - z / 4;
      return '<span class="isl-layer ' + (i ? "isl-z" : "isl-back") + '" style="--fz:' + z + ';--fk:' + k.toFixed(5) + '"><img alt="" src="' + l.src + '" draggable="false"></span>';
    }).join("") + '</span></span>';
  }
  var APPS = { Ingenium: { svg: ING } };

  /* R175: the flourishes, each part of the seal moving as Ingenium moves it */
  var SPRING = "cubic-bezier(.2,.8,.25,1)", ORDER = ["spin", "pulse", "hop", "wobble", "twirl", "beat"];
  function Key(k) {
    var busy = false, again = false, last = "", count = 0, ends = [];
    function anim(el, f, o) { if (!el || !el.animate) return null; try { var a = el.animate(f, o); ends.push(a.finished.then(function () {}, function () {})); return a; } catch (e) { return null; } }
    function parts() { var isl = k.querySelector(".isl"); return { fx: k.querySelector(".r175-fx"), glow: k.querySelector(".r175-glow"), ripple: k.querySelector(".r175-ripple"),
      tilt: isl && isl.querySelector(".isl-tilt"), cast: isl && isl.querySelector(".isl-cast"),
      ring: isl && (isl.querySelector(".isl-ring > .isl-anim") || isl.querySelector(".isl-z > img")), star: isl && (isl.querySelector(".isl-star > .isl-anim") || isl.querySelector(".isl-z:nth-of-type(3) > img")),
      heart: isl && (isl.querySelector(".isl-heart > .isl-anim") || isl.querySelector(".isl-z:last-child > img")) }; }
    function glow(P, gold, strong) { if (!P.glow) return; P.glow.classList.toggle("gold", !!gold); try { P.glow.getAnimations().forEach(function (a) { a.cancel(); }); } catch (e) {}
      anim(P.glow, [{ opacity: 0, scale: 0.82 }, { opacity: strong ? 1 : 0.85, scale: 1.04, offset: 0.3 }, { opacity: 0, scale: 1.12 }], { duration: still() ? 700 : 1000, easing: "ease-out" }); }
    var FL = {
      spin: function (P, d) { anim(P.star, [{ rotate: "0deg" }, { rotate: (d * 360) + "deg" }], { duration: 1150, easing: "cubic-bezier(.25,.9,.3,1)" });
        anim(P.ring, [{ rotate: "0deg" }, { rotate: (-d * 360) + "deg" }], { duration: 1300, easing: "cubic-bezier(.3,.8,.3,1)" });
        anim(P.heart, [{ scale: 1 }, { scale: 1.14, offset: 0.35 }, { scale: 1 }], { duration: 900, easing: "ease-in-out" }); glow(P, false); },
      pulse: function (P) { anim(P.ring, [{ scale: 1 }, { scale: 1.13, offset: 0.28 }, { scale: 0.97, offset: 0.6 }, { scale: 1.03, offset: 0.8 }, { scale: 1 }], { duration: 950, easing: "ease-out" });
        anim(P.ripple, [{ opacity: 0.6, scale: 0.86 }, { opacity: 0, scale: 1.55 }], { duration: 950, easing: "ease-out" });
        anim(P.ripple, [{ opacity: 0, scale: 0.86 }, { opacity: 0.4, scale: 0.9, offset: 0.25 }, { opacity: 0, scale: 1.4 }], { duration: 950, delay: 220, easing: "ease-out" }); glow(P, false); },
      hop: function (P) { anim(P.fx, [{ transform: "translateY(0) scale(1,1)" }, { transform: "translateY(3%) scale(1.06,.92)", offset: 0.12 }, { transform: "translateY(-18%) scale(.97,1.04)", offset: 0.42 },
          { transform: "translateY(0) scale(1.05,.94)", offset: 0.7 }, { transform: "translateY(-3%) scale(1,1)", offset: 0.85 }, { transform: "translateY(0) scale(1,1)" }], { duration: 900, easing: "ease-in-out" });
        anim(P.cast, [{ opacity: 1 }, { opacity: 0.35, offset: 0.42 }, { opacity: 1, offset: 0.7 }, { opacity: 1 }], { duration: 900, easing: "ease-in-out" }); glow(P, false); },
      wobble: function (P, d) { anim(P.tilt, [{ rotate: "y 0deg" }, { rotate: "y " + (d * 30) + "deg", offset: 0.2 }, { rotate: "y " + (-d * 20) + "deg", offset: 0.45 }, { rotate: "y " + (d * 11) + "deg", offset: 0.68 }, { rotate: "y " + (-d * 4) + "deg", offset: 0.86 }, { rotate: "y 0deg" }], { duration: 1250, easing: "ease-in-out" }); glow(P, false); },
      twirl: function (P, d) { anim(P.fx, [{ transform: "rotate(0deg) scale(1)" }, { transform: "rotate(" + (d * 180) + "deg) scale(.9)", offset: 0.45 }, { transform: "rotate(" + (d * 360) + "deg) scale(1.04)", offset: 0.8 }, { transform: "rotate(" + (d * 360) + "deg) scale(1)" }], { duration: 1100, easing: SPRING });
        anim(P.star, [{ rotate: "0deg" }, { rotate: (-d * 180) + "deg" }], { duration: 1100, easing: SPRING }); glow(P, false); },
      beat: function (P) { anim(P.heart, [{ scale: 1 }, { scale: 1.3, offset: 0.14 }, { scale: 1.04, offset: 0.3 }, { scale: 1.24, offset: 0.46 }, { scale: 1, offset: 0.7 }, { scale: 1 }], { duration: 1100, easing: "ease-in-out" });
        anim(P.ring, [{ scale: 1 }, { scale: 1.04, offset: 0.14 }, { scale: 1, offset: 0.3 }, { scale: 1.03, offset: 0.46 }, { scale: 1 }], { duration: 1100, easing: "ease-in-out" }); glow(P, true, true); },
      grand: function (P, d) { FL.spin(P, d); FL.hop(P); anim(P.ripple, [{ opacity: 0.65, scale: 0.86 }, { opacity: 0, scale: 1.7 }], { duration: 1100, easing: "ease-out" }); glow(P, true, true); }
    };
    function pick() { count++; if (count % 7 === 0) return "grand"; var c = ORDER.filter(function (n) { return n !== last; }); return c[Math.floor(Math.random() * c.length)]; }
    function play() {
      var P = parts(); if (still()) { glow(P, false); return "glow"; }
      busy = true; ends = []; var name = pick(), d = Math.random() < 0.5 ? -1 : 1; last = name;
      try { FL[name](P, d); } catch (e) {}
      k.setAttribute("data-flourish", name);
      var mine = ends.slice();
      function done() { busy = false; if (k.getAttribute("data-flourish") === name) k.removeAttribute("data-flourish"); if (again) { again = false; play(); } }
      if (!mine.length) done(); else Promise.all(mine).then(done);
      return name;
    }
    function press() { if (busy) { again = true; glow(parts(), false); return "again"; } return play(); }
    /* the pointer: it tilts to follow a mouse, lifts under it and sinks when pressed */
    function isl() { return k.querySelector(".isl"); }
    k.addEventListener("pointerenter", function (e) { var s = isl(); if (s && e.pointerType === "mouse" && !still()) s.classList.add("hover"); });
    k.addEventListener("pointermove", function (e) { var s = isl(); if (!s) return; var r = s.getBoundingClientRect(); if (!r.width) return;
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      s.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); s.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      if (e.pointerType === "mouse" && !still()) { x = Math.max(-0.25, Math.min(1.25, x)); y = Math.max(-0.25, Math.min(1.25, y)); s.style.setProperty("--ry", ((x - 0.5) * 28).toFixed(1) + "deg"); s.style.setProperty("--rx", (-(y - 0.5) * 24).toFixed(1) + "deg"); } }, { passive: true });
    k.addEventListener("pointerleave", function () { var s = isl(); if (!s) return; s.classList.remove("hover", "down"); s.style.setProperty("--rx", "0deg"); s.style.setProperty("--ry", "0deg"); });
    k.addEventListener("pointerdown", function () { var s = isl(); if (s && !still()) s.classList.add("down"); }, { passive: true });
    ["pointerup", "pointercancel"].forEach(function (t) { k.addEventListener(t, function (e) { var s = isl(); if (!s) return; s.classList.remove("down"); if (e.pointerType !== "mouse") s.classList.remove("hover"); }, { passive: true }); });
    k.addEventListener("click", function (e) { e.preventDefault(); press(); });
    return { press: press, last: function () { return last; } };
  }
  var styled = false;
  function style() { if (styled) return; styled = true; var s = D.createElement("style"); s.id = "nxfam-css"; s.textContent = CSS; (D.head || D.documentElement).appendChild(s); }
  /* the app's seal, as a key, put into host at size pixels */
  function mount(host, name, size) {
    var A = APPS[name]; if (!host || !A) return null; style(); size = size || 112;
    var seal = D.createElement("span"); seal.className = "isl isl-fam"; seal.setAttribute("aria-hidden", "true"); seal.style.setProperty("--S", size + "px");
    seal.innerHTML = A.svg ? buildSvg(A.svg) : buildLayers(A.layers || [{ z: 0, src: A.src }]);
    var box = D.createElement("span"); box.className = "hx-seal nxf-lent"; box.style.width = box.style.height = size + "px";
    var k = D.createElement("button"); k.type = "button"; k.className = "r175-seal"; k.setAttribute("aria-label", name + "'s seal. Press it for fun.");
    var g = D.createElement("span"); g.className = "r175-glow"; g.setAttribute("aria-hidden", "true");
    var rp = D.createElement("span"); rp.className = "r175-ripple"; rp.setAttribute("aria-hidden", "true");
    var fx = D.createElement("span"); fx.className = "r175-fx"; fx.appendChild(seal);
    k.appendChild(g); k.appendChild(fx); k.appendChild(rp); box.appendChild(k);
    while (host.firstChild) host.removeChild(host.firstChild); host.appendChild(box);
    var key = Key(k); box.__key = key; return box;
  }
  W.NXFAM = { add: function (name, def) { APPS[name] = def; }, mount: mount, has: function (name) { return !!APPS[name]; } };
})();
