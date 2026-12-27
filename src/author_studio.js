/* LARES  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved. NO LICENCE IS GRANTED. See LICENCE.txt.
   Lares' own Author Studio (from Lares 0.17, 27 December 2026, at the owner's word on its preview, "Build Lares studio"): its first
   studio, written for Lares alone and kept in its own repository (src/author_studio.js, written into lares.html by tools/author_studio.py),
   working as the owner's other studios do. Opened by its own key in Lares' top bar. Three rooms: The page (point at a part of the top
   bar, the side list or the room on show and it lifts; press it, and a bar beside it rewrites it, copies, cuts or pastes it, deletes
   it, moves it, adds the owner's own words after it, or changes its look in Lares' ink, gold and lapis, by day and by night), Changes
   (each change with its time, Undo, Take back) and Versions (keep the studio as it stands, and come back to it). Each room of Lares
   keeps its own changes. Every change is data, never code: a short list kept on this device (localStorage lares_author_v1), checked
   field by field, laid on the top bar, the side list and each room as Lares draws them. The household's own records (its devices,
   people, copies, the record and every reading of the moment) and every field are the household's: the studio never changes them.
   A press on the side list still opens its room; a part of the side list is chosen from the panel's list. No sounds; nothing moves
   by itself; flat at rest, raised under the pointer, sunk when pressed. Its colours are Lares' own, as its palette sets them, so it
   wears each palette by day and by night. */
(function () {
  "use strict";
  if (window.LaresAuthor) return;
  var D = document, W = window, KEY = "lares_author_v1", MAX = 400, VMAX = 12;
  var PART = 'h1,h2,h3,h4,h5,h6,p,li,blockquote,figure,section,article,aside,header,footer,button,[class*="card"],[class*="tile"],.slab,.lr-au-add,.lr-au-copy';
  /* what The page goes around, to the part that holds it: fields, pictures drawn live, and the household's own records (its devices, the device shown, the
     family home, the copies, the record's lines, the counts and the readings of the moment) */
  var REC = 'input,textarea,select,option,canvas,video,iframe,svg,[contenteditable="true"],[contenteditable="plaintext-only"],[contenteditable=""],#devList,#dv,#dvTitle,#homes,#meter,#sphere,#obj,#lab,.dev,.log,.copies,.copy,.bars,.days,.orb,.n,[data-hers],#lrAuKey';
  var KINDS = ["heading", "paragraph", "line", "key", "card", "tile", "section", "picture", "addition", "copy", "part"];
  var LOOK = { size: ["0.85", "1.15", "1.3", "1.5"], weight: ["400", "700"], align: ["left", "center", "right"], color: ["ink", "gold", "lapis", "soft"] };
  var SNAP = ["div", "span", "p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "strong", "em", "b", "i", "small", "section", "article", "header", "footer", "figure", "figcaption", "blockquote"];
  var RX = { page: /^[a-z][a-z0-9-]{1,20}$/, step: /^[a-z][a-z0-9-]{0,20}(#[A-Za-z][A-Za-z0-9_-]{0,59})?:\d{1,4}$/, id: /^[a-z0-9]{6,16}$/, cls: /^[a-z][a-z0-9_-]{0,40}$/ };
  var MARKS = { fr: ["«\u00a0", "\u00a0»"], es: ["«", "»"], pt: ["«", "»"], it: ["«", "»"], de: ["„", "“"] };
  var own = Object.prototype.hasOwnProperty;
  var P = W.LaresAuthor = { open: false, room: "page", pg: "", up: null, ch: null, bar: null, look: null, dock: null, clip: null, edit: null, mo: null, moRoot: null, undo: [], toast: null };

  /* ---------- Lares speaks English: the studio's words are written as they are said ---------- */
  function L(s, v) { var r = s; if (v) Object.keys(v).forEach(function (k) { r = r.split("{" + k + "}").join(v[k]); }); return r; }
  function enOf(n) { return n.nodeValue || ""; }
  function shownOf(n) { return n.nodeValue || ""; }
  function q(s) { return "“" + s + "”"; }
  function lang() { return "en"; }
  function clip(s, n) { return (typeof s === "string" ? s : "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, n); }
  function short(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; }
  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  function uid() { return (Date.now().toString(36) + Math.random().toString(36).slice(2, 8)).replace(/[^a-z0-9]/g, "").slice(0, 14); }
  function h(spec, attrs, kids) {
    var m = /^([a-z0-9]+)((?:[.#][A-Za-z0-9_-]+)*)$/.exec(spec), el = D.createElement(m ? m[1] : "div");
    if (m && m[2]) m[2].replace(/([.#])([A-Za-z0-9_-]+)/g, function (_, t, v) { if (t === "#") el.id = v; else el.classList.add(v); return ""; });
    if (attrs) Object.keys(attrs).forEach(function (k) { var v = attrs[k]; if (v == null) return; if (k === "onclick") el.addEventListener("click", v); else el.setAttribute(k, v); });
    (Array.isArray(kids) ? kids : kids == null ? [] : [kids]).forEach(function (c) { if (c == null) return; el.appendChild(typeof c === "string" ? D.createTextNode(c) : c); });
    return el;
  }
  function svg(path) { var ns = "http://www.w3.org/2000/svg", s = D.createElementNS(ns, "svg"), p = D.createElementNS(ns, "path"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", "lr-au-ico"); p.setAttribute("d", path); s.appendChild(p); return s; }
  var PEN = "M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16v4zM13.5 6.5l4 4";

  /* ---------- the store, checked field by field: only what the studio knows, only text, within limits ---------- */
  function okPath(p) { return typeof p === "string" && p.length > 0 && p.length <= 900 && p.split("/").length <= 40 && p.split("/").every(function (s) { return RX.step.test(s); }); }
  function cleanSnap(n, depth, count) {
    if (!n || typeof n !== "object" || depth > 8 || ++count.n > 300) return null;
    if (n.g === undefined) { var x = clip(n.x, 600); return x ? { x: x } : null; }
    if (n.g !== "key" && SNAP.indexOf(n.g) < 0) return null;
    var o = { g: n.g };
    if (typeof n.c === "string") { var cs = n.c.split(/\s+/).filter(function (c) { return RX.cls.test(c) && c.indexOf("lr-au-") !== 0; }).slice(0, 8); if (cs.length) o.c = cs.join(" "); }
    if (Array.isArray(n.k)) { var k = []; for (var i = 0; i < n.k.length && i < 80; i++) { var s = cleanSnap(n.k[i], depth + 1, count); if (s) k.push(s); } if (k.length) o.k = k; }
    return o;
  }
  function cleanOps(arr) {
    var out = []; if (!Array.isArray(arr)) return out;
    arr.slice(0, MAX).forEach(function (o) {
      if (!o || typeof o !== "object" || ["text", "hide", "move", "add", "paste", "look"].indexOf(o.t) < 0) return;
      if (typeof o.pg !== "string" || !RX.page.test(o.pg) || !okPath(o.path)) return;
      var c = { t: o.t, pg: o.pg, path: o.path, sig: clip(o.sig, 160), kd: KINDS.indexOf(o.kd) >= 0 ? o.kd : "part", w: clip(o.w, 80), at: typeof o.at === "number" && isFinite(o.at) && o.at > 0 ? Math.round(o.at) : 0 };
      if (o.t === "text") { if (!/^[a-z]{2}$/.test(o.lang || "")) return; c.lang = o.lang; c.to = clip(o.to, 400).replace(/\s+/g, " ").trim(); if (!c.to) return; }
      else if (o.t === "move") { if (o.dir !== 1 && o.dir !== -1) return; c.dir = o.dir; }
      else if (o.t === "add") { if (!RX.id.test(o.id || "")) return; c.id = o.id; c.text = clip(o.text, 2000).trim(); if (!c.text) return; }
      else if (o.t === "paste") { if (!RX.id.test(o.id || "")) return; c.id = o.id; c.snap = cleanSnap(o.snap, 0, { n: 0 }); if (!c.snap || !c.snap.g) return; }
      else if (o.t === "look") { var st = {}, s = o.style && typeof o.style === "object" ? o.style : {}; Object.keys(LOOK).forEach(function (k) { if (LOOK[k].indexOf(s[k]) >= 0) st[k] = s[k]; }); if (!Object.keys(st).length) return; c.style = st; }
      out.push(c);
    });
    return out;
  }
  function load() {
    var raw = null; try { raw = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { raw = null; }
    var o = { v: 1, page: [], versions: [] }; if (!raw || typeof raw !== "object") return o;
    o.page = cleanOps(raw.page);
    if (Array.isArray(raw.versions)) raw.versions.slice(0, VMAX).forEach(function (v) { if (v && typeof v === "object" && typeof v.at === "number" && isFinite(v.at)) o.versions.push({ at: Math.round(v.at), name: clip(v.name, 80), page: cleanOps(v.page) }); });
    return o;
  }
  var S = load();
  function store() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { say(L("This device would not keep the change."), "bad"); return false; } }
  function list() { return copy(S.page); }

  /* ---------- reading a page: its parts, their English words, and the words as shown ---------- */
  /* Lares' places: the top bar, the side list, and the room on show in the main part, each room its own page of changes */
  function roomNow() { var b = D.querySelector('#nav button[aria-current="page"]'), r = b && b.getAttribute("data-room"); return r && RX.page.test(r) ? r : "home"; }
  /* Home is drawn in #home; every other room in #room (Lares keeps Home in the page, put away, while another room is on show) */
  function roomBox(r) { return D.getElementById(r === "home" ? "home" : "room"); }
  function rootOf(pg) {
    if (pg === "top") return D.querySelector("header.top");
    if (pg === "side") return D.getElementById("side");
    return pg && RX.page.test(pg) && pg === roomNow() ? roomBox(pg) : null;
  }
  function pgOf(el) {
    if (!el || !el.closest || el.closest("#lrAuKey")) return "";
    if (el.closest("header.top")) return "top";
    if (el.closest("#side")) return "side";
    var r = roomNow(), box = roomBox(r);
    return box && box.contains(el) ? r : "";
  }
  function root() { return rootOf(P.pg) || rootOf(roomNow()); }
  function rec(el) { return !!(el && el.closest && el.closest(REC)); }
  /* a part: a heading, a paragraph, a line, a key, a card or a section; and in Lares a block that holds words of its own */
  /* its own words, or its own words kept aside by a rewriting */
  function ownText(e) { for (var c = e.firstChild; c; c = c.nextSibling) { if (c.nodeType === 3 && c.nodeValue.trim()) return true; if (c.nodeType === 1 && (c.classList.contains("lr-au-rw") || c.classList.contains("lr-au-was"))) return true; } return false; }
  function isPart(e) { return !!(e && e.nodeType === 1 && (e.matches(PART) || (e.tagName === "DIV" && ownText(e) && !e.querySelector("div,p,section,article,ul,ol,table")))); }
  function closestPart(e, stop) { while (e && e !== stop && e.nodeType === 1) { if (isPart(e)) return e; e = e.parentElement; } return null; }
  function walk(el, fn) { (function w(n) { for (var c = n.firstChild; c; c = c.nextSibling) { if (c.nodeType === 3) fn(c); else if (c.nodeType === 1 && c.getAttribute("aria-hidden") !== "true" && !c.hasAttribute("data-lr-hidden") && !c.classList.contains("lr-au-was")) w(c); } })(el); }
  function words(el) { var out = []; walk(el, function (t) { out.push(enOf(t)); }); return out.join(" ").replace(/\s+/g, " ").trim(); }
  function shown(el) { var out = []; walk(el, function (t) { out.push(shownOf(t)); }); return out.join(" ").replace(/\s+/g, " ").trim(); }
  function sig(el) {
    if (!el) return "";
    var a = el.getAttribute("data-lr-sig"); if (a) return a;
    if (el.id && /^[A-Za-z][A-Za-z0-9_-]{0,59}$/.test(el.id)) return "#" + el.id;
    var w = words(el); if (!w) return "";
    if (!/\d/.test(w)) return "en:" + w.slice(0, 150);
    /* a part that shows figures or the time is known by the fixed name of a part inside it, or by its heading */
    var inner = el.querySelector("[id]");
    if (inner && /^[A-Za-z][A-Za-z0-9_-]{0,59}$/.test(inner.id) && !inner.closest("[data-lr-add]")) return "has:#" + inner.id;
    var hd = el.querySelector("h1,h2,h3,h4,h5,h6,strong"); if (hd) { var hw = words(hd); if (hw && !/\d/.test(hw)) return "in:" + hw.slice(0, 150); }
    return w.slice(0, 80);
  }
  function kind(el) {
    var g = el.tagName.toLowerCase(), c = String(el.getAttribute("class") || "");
    if (el.classList.contains("lr-au-add")) return "addition"; if (el.classList.contains("lr-au-copy")) return "copy";
    if (/^h[1-6]$/.test(g)) return "heading"; if (g === "p") return "paragraph"; if (g === "li") return "line"; if (g === "button") return "key";
    if (/card|\bslab\b/.test(c)) return "card"; if (/tile/.test(c)) return "tile"; if (g === "figure") return "picture"; if (g === "div" && ownText(el)) return "paragraph"; return "section";
  }
  var KNAME = { heading: "Heading", paragraph: "Paragraph", line: "Line", key: "Key", card: "Card", tile: "Tile", section: "Section", picture: "Picture", addition: "Your words", copy: "Copy", part: "Part" };
  function partName(el) { var w = shown(el); return L(KNAME[kind(el)]) + (w ? " " + q(short(w, 40)) : ""); }
  function pathOf(el) {
    var v = rootOf(pgOf(el)), a = []; if (!v) return "";
    while (el && el !== v) { var p = el.parentElement; if (!p) return ""; var i = 0, s = el.previousElementSibling; while (s) { i++; s = s.previousElementSibling; } a.unshift(el.tagName.toLowerCase() + (el.id && /^[A-Za-z][A-Za-z0-9_-]{0,59}$/.test(el.id) ? "#" + el.id : "") + ":" + i); el = p; }
    var path = el === v ? a.join("/") : ""; return okPath(path) ? path : "";
  }
  function find(path, pg) {
    var el = pg ? rootOf(pg) : root(); if (!el || !okPath(path)) return null;
    var parts = path.split("/");
    for (var i = 0; i < parts.length; i++) { var m = /^([a-z][a-z0-9-]*)(#[^:]*)?:(\d+)$/.exec(parts[i]); if (!m) return null; var c = el.children[+m[3]]; if (!c || c.tagName.toLowerCase() !== m[1] || (m[2] && "#" + c.id !== m[2])) return null; el = c; }
    return el;
  }
  function partOf(target) {
    var pg = pgOf(target), v = rootOf(pg); if (!P.open || !v || !target || !target.closest) return null;
    var e = closestPart(target, v);
    while (e && e !== v && v.contains(e) && (rec(e) || e.hasAttribute("data-lr-hidden"))) e = closestPart(e.parentElement, v);
    return e && e !== v && v.contains(e) ? e : null;
  }
  function textNode(el) { var found = []; walk(el, function (t) { if (t.nodeValue.trim()) found.push(t); }); return found.length === 1 ? found[0] : null; }

  /* ---------- copies: a part's shape and its words, drawn again as data ---------- */
  function snapOf(el, depth, count) {
    depth = depth || 0; count = count || { n: 0 }; if (depth > 8 || count.n > 300) return null;
    if (el.nodeType === 3) { var x = enOf(el).replace(/\s+/g, " "); return x.trim() ? { x: x } : (x ? { x: " " } : null); }
    if (el.nodeType !== 1 || el.hasAttribute("data-lr-hidden") || el.classList.contains("lr-au-was") || rec(el)) return null;
    var g = el.tagName.toLowerCase(); if (g === "button") g = "key"; if (g !== "key" && SNAP.indexOf(g) < 0) return null;
    count.n++;
    var o = { g: g }, cls = String(el.getAttribute("class") || "").split(/\s+/).filter(function (c) { return RX.cls.test(c) && c.indexOf("lr-au-") !== 0; });
    if (cls.length) o.c = cls.slice(0, 8).join(" ");
    var kids = []; for (var c = el.firstChild; c; c = c.nextSibling) { var s = snapOf(c, depth + 1, count); if (s) kids.push(s); }
    if (kids.length) o.k = kids; return o;
  }
  function build(n) {
    if (n.g === undefined) return D.createTextNode(n.x);
    var el = n.g === "key" ? h("span.lr-au-inert") : D.createElement(n.g);
    if (n.c) n.c.split(" ").forEach(function (c) { el.classList.add(c); });
    (n.k || []).forEach(function (m) { el.appendChild(build(m)); });
    return el;
  }

  /* ---------- laying the changes on the top bar, the side list and the room on show, as Lares draws them and as their parts arrive ---------- */
  function unrewrite(el) {
    var was = el.querySelector(":scope > .lr-au-was, .lr-au-was"), mine = el.querySelector(".lr-au-own.lr-au-rw");
    if (mine) mine.remove();
    if (was) { var tn = was.firstChild; if (tn) was.parentNode.replaceChild(tn, was); else was.remove(); }
  }
  function rewriteOn(el, to) {
    var mine = el.querySelector(".lr-au-own.lr-au-rw"), was = el.querySelector(".lr-au-was");
    if (mine && was) {
      /* words Lares puts back beside the rewriting go with the words kept aside */
      var stray = []; (function w(n) { for (var c = n.firstChild; c; c = c.nextSibling) { if (c === mine || c === was) continue; if (c.nodeType === 3 && c.nodeValue.trim()) stray.push(c); else if (c.nodeType === 1 && c.getAttribute("aria-hidden") !== "true") w(c); } })(el);
      stray.forEach(function (t) { was.appendChild(t); });
      if (mine.textContent !== to) mine.textContent = to; return true;
    }
    if (mine) mine.remove();
    var tn = textNode(el); if (!tn) return false;
    var was = h("span.lr-au-was"); tn.parentNode.insertBefore(was, tn); was.appendChild(tn);
    was.parentNode.insertBefore(h("span.lr-au-own.lr-au-rw", null, to), was.nextSibling);
    return true;
  }
  function lookOn(el, st) {
    ["font-size", "font-weight", "text-align", "color"].forEach(function (p) { el.style.removeProperty(p); });
    el.removeAttribute("data-lr-look"); if (!st) return;
    if (st.size) { var base = parseFloat(getComputedStyle(el).fontSize) || 16; el.style.setProperty("font-size", (base * parseFloat(st.size)).toFixed(1) + "px", "important"); }
    if (st.weight) el.style.setProperty("font-weight", st.weight, "important");
    if (st.align) el.style.setProperty("text-align", st.align, "important");
    if (st.color) el.style.setProperty("color", "var(--lrau-" + st.color + ")", "important");
    el.setAttribute("data-lr-look", "1");
  }
  function opKey(o) { return o.t + "|" + o.at + "|" + o.path; }
  function one(o) {
    var el = find(o.path, o.pg); if (!el || (o.sig && sig(el) !== o.sig)) return false;
    if (o.t === "text") { if (!el.getAttribute("data-lr-sig")) el.setAttribute("data-lr-sig", o.sig); if (o.lang === lang()) rewriteOn(el, o.to); else unrewrite(el); }
    else if (o.t === "hide") el.setAttribute("data-lr-hidden", "1");
    else if (o.t === "move") {
      var p = el.parentElement, key = opKey(o), done = false;
      Array.prototype.forEach.call(p.children, function (c) { if (c.__lrMv && c.__lrMv[key]) done = true; });
      if (done) return true;
      var s = el; do { s = o.dir < 0 ? s.previousElementSibling : s.nextElementSibling; } while (s && s.hasAttribute("data-lr-hidden"));
      if (!s) return false;
      if (!el.__lrHome) el.__lrHome = { parent: p, next: el.nextElementSibling };
      p.insertBefore(el, o.dir < 0 ? s : s.nextSibling); el.__lrMv = el.__lrMv || {}; el.__lrMv[key] = 1;
    }
    else if (o.t === "add" || o.t === "paste") {
      var ex = rootOf(o.pg).querySelector('[data-lr-add="' + o.id + '"]');
      if (ex) { if (o.t === "add" && ex.textContent !== o.text) ex.textContent = o.text; return true; }
      var n = o.t === "add" ? h("p.lr-au-add.lr-au-own", null, o.text) : build(o.snap);
      if (o.t === "paste") n.classList.add("lr-au-copy");
      n.setAttribute("data-lr-add", o.id); n.setAttribute("data-lr-sig", "add:" + o.id);
      el.parentElement.insertBefore(n, el.nextSibling);
    }
    else if (o.t === "look") lookOn(el, o.style);
    return true;
  }
  function lay() {
    if (P.edit) return;
    S.page.forEach(function (o) { if (rootOf(o.pg)) { try { one(o); } catch (e) { } } });
    if (P.mo) P.mo.takeRecords();
  }
  function watch() {
    if (!W.MutationObserver || P.mo) return;
    var timer = 0; P.mo = new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(function () {
      /* another room on show: its own changes, and its own parts in the panel */
      if (P.open && P.pg !== "top" && P.pg !== "side" && P.pg !== roomNow()) { unchoose(); P.pg = roomNow(); paint(); }
      lay(); }, 90); });
    ["header.top", "#side", "#main"].forEach(function (sel) { var n = D.querySelector(sel); if (n) P.mo.observe(n, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-current"] }); });
  }

  /* ---------- keeping a change ---------- */
  function say(text, tone) {
    if (P.toast && P.toast.parentNode) P.toast.remove();
    var t = h("div.lr-au-toast" + (tone ? "." + tone : ""), { role: tone === "bad" ? "alert" : "status" }, text); D.body.appendChild(t); P.toast = t;
    setTimeout(function () { if (t.parentNode) t.remove(); }, tone === "bad" ? 6000 : 3200);
  }
  function keep(next, msg) {
    if (next.length > MAX) { say(L("The page holds {n} changes, its most. Take some back to make more.", { n: MAX })); return false; }
    var before = list(); S.page = cleanOps(next);
    if (!store()) { S.page = before; return false; }
    P.undo.push(before); if (P.undo.length > 60) P.undo.shift();
    if (msg) say(msg, "good"); if (P.dock) paint(); return true;
  }
  function base(el, ty) { return { t: ty, pg: pgOf(el), path: pathOf(el), sig: sig(el), kd: kind(el), w: short(words(el), 80), at: Date.now() }; }
  function samePart(a, b) { return a.pg === b.pg && a.path === b.path && a.sig === b.sig; }
  function record(o) {
    if (!o.path) { say(L("The studio cannot change this part.")); return false; }
    var next = list();
    if (o.t === "look") next = next.filter(function (x) { return !(x.t === "look" && samePart(x, o)); });
    if (!(o.t === "look" && !Object.keys(o.style || {}).length)) next.push(o);
    var ok = keep(next, L("Kept on this device.")); if (ok) lay(); return ok;
  }
  function undo() {
    var prev;
    if (P.undo.length) prev = P.undo.pop();
    else { var all = list(); if (!all.length) { say(L("Nothing to undo.")); return; } var last = 0; all.forEach(function (o, i) { if (o.at >= all[last].at) last = i; }); all.splice(last, 1); prev = all; }
    var hadMove = S.page.some(function (o) { return o.t === "move"; });
    S.page = cleanOps(prev); store(); say(L("The last change is taken back."), "good");
    resetPage(hadMove); if (P.dock) paint();
  }
  function takeBack(i) {
    var next = list(); if (i < 0 || i >= next.length) return;
    var hadMove = next[i].t === "move"; next.splice(i, 1);
    S.page = cleanOps(next); store(); say(L("Taken back."), "good"); resetPage(hadMove); if (P.dock) paint();
  }
  function takeAll() {
    if (!S.page.length) return;
    if (!W.confirm(L("Take back every change? Lares goes back to how it was built."))) return;
    var hadMove = S.page.some(function (o) { return o.t === "move"; });
    P.undo.push(list()); S.page = []; store(); say(L("Taken back."), "good"); resetPage(hadMove); if (P.dock) paint();
  }
  /* laid again: what the studio added goes, what it set aside comes back, its looks and words are Lares' own again, and a part
     moved goes back where it stood */
  function resetPage(hadMove) {
    endEdit(false); unchoose();
    D.querySelectorAll("header.top [data-lr-add], #side [data-lr-add], #main [data-lr-add]").forEach(function (x) { x.remove(); });
    D.querySelectorAll("header.top [data-lr-hidden], #side [data-lr-hidden], #main [data-lr-hidden]").forEach(function (x) { x.removeAttribute("data-lr-hidden"); });
    D.querySelectorAll("header.top [data-lr-look], #side [data-lr-look], #main [data-lr-look]").forEach(function (x) { lookOn(x, null); });
    D.querySelectorAll("header.top .lr-au-rw, #side .lr-au-rw, #main .lr-au-rw").forEach(function (x) { var p = x.parentElement; if (p) unrewrite(p); });
    if (hadMove) {
      D.querySelectorAll("header.top *, #side *, #main *").forEach(function (x) {
        if (!x.__lrMv || !x.__lrHome) return;
        var hm = x.__lrHome; if (hm.parent && hm.parent.isConnected) hm.parent.insertBefore(x, hm.next && hm.next.parentNode === hm.parent ? hm.next : null);
        x.__lrMv = null;
      });
    }
    lay();
  }

  /* ---------- lifting and choosing ---------- */
  function lift(e) { if (P.up === e) return; if (P.up) P.up.classList.remove("lr-au-up"); P.up = e || null; if (e) e.classList.add("lr-au-up"); }
  function choose(e) { if (P.ch) P.ch.classList.remove("lr-au-ch"); P.ch = e || null; closeLook(); if (e) { e.classList.add("lr-au-ch"); bar(); place(); } else if (P.bar) P.bar.hidden = true; }
  function unchoose() { choose(null); }
  var KEYS = [["around", "Around it", "Choose the part around this one"], ["rewrite", "Rewrite"], ["copy", "Copy"], ["cut", "Cut"], ["paste", "Paste"], ["delete", "Delete"],
    ["up", "↑", "Move up"], ["down", "↓", "Move down"], ["add", "Add after"], ["look", "Look"], ["done", "Done"]];
  function bar() {
    if (P.bar && P.bar.getAttribute("data-lang") !== lang()) { P.bar.remove(); P.bar = null; }
    if (!P.bar) {
      P.bar = h("div#lrAuBar.lr-au-bar", { role: "toolbar", "aria-label": L("Change this part"), "data-lang": lang() }, [h("span.lr-au-what")].concat(KEYS.map(function (k) {
        var label = k[1] === "↑" || k[1] === "↓" ? k[1] : L(k[1]), tip = k[2] ? L(k[2]) : label;
        return h("button.lr-au-k", { type: "button", "data-a": k[0], title: tip, "aria-label": tip, onclick: function (ev) { ev.preventDefault(); ev.stopPropagation(); act(k[0]); } }, label);
      })));
      D.body.appendChild(P.bar);
    }
    P.bar.hidden = false; P.bar.querySelector(".lr-au-what").textContent = P.ch ? partName(P.ch) : "";
    return P.bar;
  }
  function right() { return P.dock ? P.dock.getBoundingClientRect().left : W.innerWidth; }
  function place() {
    if (!P.bar || P.bar.hidden || !P.ch || !P.ch.isConnected) return;
    var lim = right(); P.bar.style.maxWidth = Math.max(240, lim - 24) + "px";
    var r = P.ch.getBoundingClientRect(), bh = P.bar.offsetHeight || 48, bw = P.bar.offsetWidth || 520;
    var y = r.top - bh - 12; if (y < 48) y = Math.min(W.innerHeight - bh - 8, r.bottom + 12);
    var v = rootOf(pgOf(P.ch)), left = v ? Math.max(8, v.getBoundingClientRect().left) : 8;
    var x = Math.max(left, Math.min(lim - bw - 12, r.left)); if (x + bw > lim - 4) x = Math.max(8, lim - bw - 12);
    P.bar.style.top = Math.round(y) + "px"; P.bar.style.left = Math.round(x) + "px";
    if (P.look) placeLook();
  }
  function act(a) {
    var el = P.ch; if (!el || !el.isConnected) { unchoose(); return; }
    var v = rootOf(pgOf(el));
    if (a === "done") { unchoose(); return; }
    if (a === "around") {
      var up = closestPart(el.parentElement, v);
      while (up && up !== v && v.contains(up) && rec(up)) up = closestPart(up.parentElement, v);
      if (!up || up === v || !v.contains(up)) { say(L("This is the largest part here.")); return; }
      choose(up); return;
    }
    if (a === "rewrite") { rewrite(el); return; }
    if (a === "copy" || a === "cut") {
      var snap = snapOf(el); if (!snap || !snap.g) { say(L("The studio cannot change this part.")); return; }
      P.clip = { snap: snap };
      if (a === "cut") { if (record(base(el, "hide"))) { say(L("Cut. Choose a part, then press Paste to place it after.")); unchoose(); } }
      else say(L("Copied. Choose a part, then press Paste to place the copy after it."));
      return;
    }
    if (a === "paste") { if (!P.clip) { say(L("Copy or cut a part first.")); return; } var o = base(el, "paste"); o.id = uid(); o.snap = copy(P.clip.snap); record(o); return; }
    if (a === "delete") { if (record(base(el, "hide"))) unchoose(); return; }
    if (a === "up" || a === "down") {
      var s = el; do { s = a === "up" ? s.previousElementSibling : s.nextElementSibling; } while (s && s.hasAttribute("data-lr-hidden"));
      if (!s) { say(L(a === "up" ? "This part is already first." : "This part is already last.")); return; }
      if (!el.__lrHome) el.__lrHome = { parent: el.parentElement, next: el.nextElementSibling };
      var m = base(el, "move"); m.dir = a === "up" ? -1 : 1; record(m); place(); return;
    }
    if (a === "add") { addAfter(el); return; }
    if (a === "look") { if (P.look) closeLook(); else openLook(el); }
  }

  /* ---------- rewriting where it stands, and the owner's own words after a part: Enter keeps them, Escape gives them back ---------- */
  function editKeys(box) {
    box.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); endEdit(true); } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); endEdit(false); } });
    setTimeout(function () { try { box.focus(); var r = D.createRange(); r.selectNodeContents(box); var s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { } }, 20);
  }
  function rewrite(el) {
    var mine = el.classList.contains("lr-au-add");
    var w = words(el);
    if (!mine && (/\d/.test(w) || rec(el))) { say(L("These words come from your household or from the moment, so the studio leaves them as they are. Lares' own words can be rewritten.")); return; }
    var target = mine ? el : (el.querySelector(".lr-au-own.lr-au-rw") || null), path = pathOf(el);
    if (!path) { say(L("The studio cannot change this part.")); return; }
    var start;
    if (!target) { var tn = textNode(el); if (!tn) { say(L("Choose the words themselves to rewrite them.")); return; } start = shownOf(tn).trim(); rewriteOn(el, start); target = el.querySelector(".lr-au-own.lr-au-rw"); }
    else start = target.textContent;
    target.setAttribute("contenteditable", "plaintext-only"); target.setAttribute("spellcheck", "true"); target.classList.add("lr-au-editing");
    P.edit = { el: el, box: target, was: start, sig: sig(el), path: path, kd: kind(el), w: short(w, 80), mine: mine, fresh: !mine && !el.__inkRw };
    if (P.bar) P.bar.hidden = true; editKeys(target);
  }
  function addAfter(el) {
    var anchor = base(el, "add"); if (!anchor.path) { say(L("The studio cannot change this part.")); return; }
    var box = h("p.lr-au-add.lr-au-own.lr-au-new", { contenteditable: "plaintext-only", spellcheck: "true", "data-ph": L("Write your words, then press Enter") });
    el.parentElement.insertBefore(box, el.nextSibling); P.edit = { el: el, box: box, add: anchor }; if (P.bar) P.bar.hidden = true; editKeys(box);
  }
  function endEdit(keepIt) {
    var ed = P.edit; if (!ed) return; P.edit = null;
    var to = ed.box.textContent.replace(/\s+/g, " ").trim();
    ed.box.removeAttribute("contenteditable"); ed.box.classList.remove("lr-au-editing");
    if (ed.add) { if (ed.box.parentNode) ed.box.parentNode.removeChild(ed.box); if (keepIt && to) { var o = ed.add; o.id = uid(); o.text = to; o.at = Date.now(); record(o); } if (P.mo) P.mo.takeRecords(); return; }
    if (P.mo) P.mo.takeRecords();
    if (P.ch === ed.el && P.bar) { P.bar.hidden = false; place(); }
    if (!keepIt || !to || to === ed.was) {
      if (ed.mine) ed.box.textContent = ed.was;
      else { /* the words as they were: Lares' own, or the rewriting kept before */ var had = S.page.some(function (x) { return x.t === "text" && x.pg === pgOf(ed.el) && x.path === ed.path && x.lang === lang(); }); if (had) ed.box.textContent = ed.was; else unrewrite(ed.el); }
      return;
    }
    var next = list();
    if (ed.mine) { var id = ed.el.getAttribute("data-lr-add"); next.forEach(function (x) { if (x.t === "add" && x.id === id) x.text = to; }); keep(next, L("Kept on this device.")); return; }
    if (!ed.el.getAttribute("data-lr-sig")) ed.el.setAttribute("data-lr-sig", ed.sig);
    var op = { t: "text", pg: pgOf(ed.el), path: ed.path, sig: ed.sig, kd: ed.kd, w: ed.w, lang: lang(), to: to, at: Date.now() };
    next = next.filter(function (x) { return !(x.t === "text" && samePart(x, op) && x.lang === op.lang); }); next.push(op);
    keep(next, L("Kept on this device.")); lay();
  }

  /* ---------- the look: size, weight, alignment and colour, in Lares' ink, gold and lapis, by day and by night ---------- */
  function lookOf(el) { var me = { pg: pgOf(el), path: pathOf(el), sig: sig(el) }, st = {}; S.page.forEach(function (x) { if (x.t === "look" && samePart(x, me)) st = x.style || {}; }); return st; }
  function closeLook() { if (P.look) { P.look.remove(); P.look = null; } }
  function openLook(el) {
    closeLook(); var cur = lookOf(el);
    function row(label, k, opts) {
      return h("div.lr-au-row", null, [h("span.lr-au-lab", null, L(label))].concat(opts.map(function (x) {
        var on = (cur[k] || "") === x[0];
        return h("button.lr-au-k" + (on ? ".on" : ""), { type: "button", "aria-pressed": String(on), "data-k": k, "data-v": x[0], onclick: function (ev) { ev.preventDefault(); ev.stopPropagation(); setLook(el, k, x[0]); } },
          k === "color" && x[0] ? [h("span.lr-au-sw.lr-au-sw-" + x[0], { "aria-hidden": "true" }), L(x[1])] : L(x[1]));
      })));
    }
    P.look = h("div#lrAuLook.lr-au-look", { role: "group", "aria-label": L("Look") }, [
      row("Size", "size", [["0.85", "Smaller"], ["", "As built"], ["1.15", "Larger"], ["1.3", "Larger still"], ["1.5", "Largest"]]),
      row("Weight", "weight", [["", "As built"], ["400", "Regular"], ["700", "Bold"]]),
      row("Alignment", "align", [["", "As built"], ["left", "Left"], ["center", "Centre"], ["right", "Right"]]),
      row("Colour", "color", [["", "As built"], ["ink", "Ink"], ["gold", "Gold"], ["lapis", "Lapis"], ["soft", "Soft ink"]])]);
    D.body.appendChild(P.look); placeLook();
  }
  function setLook(el, k, v) {
    var st = copy(lookOf(el)); if (v) st[k] = v; else delete st[k];
    var o = base(el, "look"); o.style = st;
    if (record(o)) { lookOn(el, Object.keys(st).length ? st : null); openLook(el); place(); }
  }
  /* the panel opens on the side of the bar away from the part; where there is no room there, past the part; never over the bar's keys */
  function placeLook() {
    if (!P.look || !P.bar || P.bar.hidden) return;
    var r = P.bar.getBoundingClientRect(), pr = P.ch ? P.ch.getBoundingClientRect() : r, hgt = P.look.offsetHeight, w = P.look.offsetWidth, lim = right(), top = 48, bot = W.innerHeight - 8, y = null;
    var tries = r.bottom <= pr.top + 1 ? [r.top - hgt - 8, pr.bottom + 8, r.bottom + 8] : [r.bottom + 8, pr.top - hgt - 8, r.top - hgt - 8];
    for (var i = 0; i < tries.length && y === null; i++) if (tries[i] >= top && tries[i] + hgt <= bot) y = tries[i];
    if (y === null) y = Math.max(8, bot - hgt);
    P.look.style.top = Math.round(y) + "px"; P.look.style.left = Math.round(Math.max(8, Math.min(lim - w - 12, r.left))) + "px";
  }

  /* ---------- the studio's panel: The page, Changes and Versions, beside the page ---------- */
  function roomName(pg) { var b = D.querySelector('#nav button[data-room="' + pg + '"] > span:not(.room)'); return b ? b.textContent.trim() : pg.charAt(0).toUpperCase() + pg.slice(1); }
  function pageName(pg) { return pg === "top" ? L("The top bar") : pg === "side" ? L("The side list") : L("The room {room}", { room: q(roomName(pg)) }); }
  function outer(box) {
    var out = [];
    (function scan(n, depth) { for (var c = n.firstElementChild; c && out.length < 40; c = c.nextElementSibling) { if (rec(c) || c.classList.contains("lr-au-was")) continue; if (isPart(c)) { if (words(c) || c.hasAttribute("data-lr-hidden")) out.push(c); } else if (depth < 6) scan(c, depth + 1); } })(box, 0);
    return out;
  }
  function topParts(pg) {
    var v = rootOf(pg); if (!v) return [];
    var parts = outer(v);
    for (var g = 0; g < 4 && parts.length < 4; g++) {
      var big = null; parts.forEach(function (p) { if (!p.hasAttribute("data-lr-hidden") && (!big || p.getBoundingClientRect().height > big.getBoundingClientRect().height)) big = p; });
      var inner = big ? outer(big) : []; if (inner.length < 2) break;
      var i = parts.indexOf(big); parts = parts.slice(0, i).concat(inner, parts.slice(i + 1));
    }
    return parts.slice(0, 40);
  }
  function opPart(o) {
    var sg = o.sig || "", w = "";
    if (/^en:/.test(sg)) w = L(sg.slice(3)); else if (/^in:/.test(sg)) w = L(sg.slice(3));
    else if (/^#/.test(sg)) { var e = D.getElementById(sg.slice(1)); w = e ? shown(e) : L(o.w || ""); }
    else if (/^has:#/.test(sg)) { var e2 = D.getElementById(sg.slice(5)); w = e2 ? shown(e2) : (o.w || ""); }
    else w = o.w || "";
    return L(KNAME[o.kd || "part"]) + (w ? " " + q(short(String(w), 40)) : "");
  }
  function opWhat(o) {
    var part = opPart(o);
    if (o.t === "text") return L("Rewritten: {part}", { part: part });
    if (o.t === "move") return L(o.dir < 0 ? "Moved up: {part}" : "Moved down: {part}", { part: part });
    return L({ hide: "Deleted: {part}", add: "Your words after {part}", paste: "A copy after {part}", look: "A new look: {part}" }[o.t], { part: part });
  }
  function when(at) { try { return new Date(at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } }
  function partsBlock(pg, title) {
    var ol = h("ol.lr-au-parts", { id: "lrAuParts-" + pg });
    topParts(pg).forEach(function (p) {
      var hidden = p.hasAttribute("data-lr-hidden");
      ol.appendChild(h("li" + (hidden ? ".off" : ""), null, [
        h("button.lr-au-name", { type: "button", disabled: hidden ? "" : null, onclick: function () { try { p.scrollIntoView({ block: "center" }); } catch (e) { } choose(p); } }, partName(p)),
        h("span.lr-au-pk", null, hidden ? h("button.lr-au-k.sm", { type: "button", onclick: function () { bringBack(p); } }, L("Bring back")) : [
          h("button.lr-au-k.sm", { type: "button", title: L("Move up"), "aria-label": L("Move up"), onclick: function () { choose(p); act("up"); } }, "↑"),
          h("button.lr-au-k.sm", { type: "button", title: L("Move down"), "aria-label": L("Move down"), onclick: function () { choose(p); act("down"); } }, "↓"),
          h("button.lr-au-k.sm", { type: "button", onclick: function () { choose(p); act("delete"); } }, L("Delete"))])]));
    });
    return h("section.lr-au-blk", null, [h("h3", null, title), ol]);
  }
  function changesList(id) {
    var cl = h("ol.lr-au-log", id ? { id: id } : null);
    S.page.forEach(function (o, i) { cl.insertBefore(h("li", null, [h("span.lr-au-lw", null, opWhat(o)), h("span.lr-au-lt", null, o.at ? when(o.at) : ""), h("button.lr-au-k.sm", { type: "button", onclick: function () { takeBack(i); } }, L("Take back"))]), cl.firstChild); });
    if (!S.page.length) cl.appendChild(h("li.lr-au-none", null, L("No change yet: Lares is as it was built.")));
    return cl;
  }
  function paint() {
    var d = P.dock; if (!d) return; U(d);
    d.appendChild(h("div.lr-au-dh", null, [h("span.lr-au-seal", { "aria-hidden": "true" }, svg(PEN)), h("div.lr-au-dt", null, [h("h2", null, L("Author Studio")), h("p.lr-au-pg", null, L("Lares"))]),
      h("button.lr-au-k.primary#lrAuDone", { type: "button", onclick: close }, L("Done"))]));
    d.appendChild(h("div.lr-au-tabs", { role: "tablist" }, [["page", "The page"], ["changes", "Changes"], ["versions", "Versions"]].map(function (x) {
      return h("button.lr-au-tab", { type: "button", role: "tab", "aria-selected": String(P.room === x[0]), "data-r": x[0], onclick: function () { P.room = x[0]; paint(); } }, L(x[1]));
    })));
    if (P.room === "page") {
      d.appendChild(h("p.lr-au-hint", null, L("Point at a part of the top bar or the room to lift it; press it to choose it. The bar beside it holds every change. A press on the side list still opens its room: choose its parts from the list below. Your household's devices, people, copies and record stay as they are.")));
      d.appendChild(h("div.lr-au-dk", null, [h("button.lr-au-k#lrAuUndo", { type: "button", disabled: P.undo.length || S.page.length ? null : "", onclick: undo }, L("Undo"))]));
      d.appendChild(partsBlock(roomNow(), L("Parts of the room {room}", { room: q(roomName(roomNow())) })));
      d.appendChild(partsBlock("top", L("Parts of the top bar")));
      d.appendChild(partsBlock("side", L("Parts of the side list")));
      d.appendChild(h("section.lr-au-blk", null, [h("h3", null, L("Changes")), changesList("lrAuLog")]));
    } else if (P.room === "changes") {
      d.appendChild(h("p.lr-au-hint", null, L("Every change made on the page, newest first. Each can be taken back.")));
      d.appendChild(h("section.lr-au-blk", null, [h("h3", null, L("Changes")), changesList()]));
      d.appendChild(h("div.lr-au-dk", null, [h("button.lr-au-k#lrAuUndoLast", { type: "button", disabled: S.page.length ? null : "", onclick: undo }, L("Undo the last change")),
        h("button.lr-au-k.danger#lrAuTakeAll", { type: "button", disabled: S.page.length ? null : "", onclick: takeAll }, L("Take back every change"))]));
    } else {
      d.appendChild(h("p.lr-au-hint", null, L("Keep the studio as it stands, to come back to it later. Lares keeps the last twelve.")));
      d.appendChild(h("div.lr-au-dk", null, [h("button.lr-au-k.primary#lrAuKeepV", { type: "button", onclick: keepVersion }, L("Keep this version"))]));
      var vl = h("ol.lr-au-log#lrAuVersions");
      if (!S.versions.length) vl.appendChild(h("li.lr-au-none", null, L("No version kept yet.")));
      S.versions.forEach(function (v, i) {
        vl.appendChild(h("li", null, [h("span.lr-au-lw", null, (v.name || when(v.at)) + " · " + L(v.page.length === 1 ? "1 change" : "{n} changes", { n: v.page.length })),
          h("button.lr-au-k.sm", { type: "button", onclick: function () { comeBack(i); } }, L("Come back to it")), h("button.lr-au-k.sm", { type: "button", onclick: function () { S.versions.splice(i, 1); store(); paint(); } }, L("Remove"))]));
      });
      d.appendChild(h("section.lr-au-blk", null, [h("h3", null, L("Versions")), vl]));
    }
  }
  function U(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function keepVersion() { S.versions.unshift({ at: Date.now(), name: when(Date.now()), page: list() }); S.versions = S.versions.slice(0, VMAX); store(); say(L("This version is kept."), "good"); paint(); }
  function comeBack(i) {
    var v = S.versions[i]; if (!v) return;
    var hadMove = S.page.some(function (o) { return o.t === "move"; });
    S.versions.unshift({ at: Date.now(), name: L("Before coming back") + " · " + when(Date.now()), page: list() }); S.versions = S.versions.slice(0, VMAX);
    P.undo.push(list()); S.page = cleanOps(v.page); store(); say(L("The studio is as it was in that version."), "good"); resetPage(hadMove || v.page.some(function (o) { return o.t === "move"; })); paint();
  }
  function bringBack(p) { var me = { pg: pgOf(p), path: pathOf(p), sig: sig(p) }, i = -1; S.page.forEach(function (x, j) { if (x.t === "hide" && samePart(x, me)) i = j; }); if (i >= 0) takeBack(i); }

  /* ---------- opening and closing ---------- */
  function over(e) { if (!P.edit) lift(partOf(e.target)); }
  function out(e) { if (!e.relatedTarget || !pgOf(e.relatedTarget)) lift(null); }
  function passes(e) { return pgOf(e.target) === "side" && !!(e.target.closest && e.target.closest("#nav button, #nav .nx-fold, #side > button")); }
  function hold(e) { if (!pgOf(e.target) || passes(e) || (P.edit && P.edit.box.contains(e.target))) return; e.preventDefault(); e.stopPropagation(); }
  function press(e) {
    if (!pgOf(e.target) || passes(e)) return;
    if (P.edit && P.edit.box.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation(); if (e.type !== "click") return;
    if (P.edit) { endEdit(true); return; }
    var p = partOf(e.target); if (p) choose(p); else unchoose();
  }
  function key(e) { if (e.key !== "Escape" || P.edit) return; if (P.look) closeLook(); else if (P.ch) unchoose(); else return; e.preventDefault(); e.stopPropagation(); }
  var EV = [["mouseover", over], ["mouseout", out], ["mousedown", hold], ["click", press], ["dblclick", press], ["submit", hold], ["keydown", key]];
  function open() {
    if (P.open) return; P.open = true; D.documentElement.classList.add("lr-au-on");
    EV.forEach(function (x) { D.addEventListener(x[0], x[1], true); });
    W.addEventListener("scroll", place, { passive: true }); W.addEventListener("resize", place);
    P.dock = h("aside#lrAu.lr-au", { "aria-label": L("Author Studio") }); D.body.appendChild(P.dock);
    P.pg = roomNow(); lay(); watch(); paint(); keyState();
  }
  function close() {
    if (!P.open) return; endEdit(false); unchoose(); lift(null);
    P.open = false; D.documentElement.classList.remove("lr-au-on"); keyState();
    EV.forEach(function (x) { D.removeEventListener(x[0], x[1], true); });
    W.removeEventListener("scroll", place); W.removeEventListener("resize", place);
    if (P.dock) { P.dock.remove(); P.dock = null; } if (P.bar) { P.bar.remove(); P.bar = null; }
  }
  P.start = open; P.stop = close; P.list = list; P.undoLast = undo; P.takeBack = takeBack; P.store = function () { return copy(S); };

  /* ---------- joining Lares: its own key in the top bar, beside Display; the top bar, the side list and each room as Lares draws them ---------- */
  function keyState() { var k = D.getElementById("lrAuKey"); if (k) k.setAttribute("aria-pressed", String(!!P.open)); }
  function join() {
    var tools = D.getElementById("topTools"), disp = D.getElementById("dispKey");
    if (tools && !D.getElementById("lrAuKey")) {
      var k = h("button.cl-key#lrAuKey", { type: "button", title: L("Author Studio: change Lares' own words and look"), "aria-label": L("Author Studio"), "aria-pressed": "false",
        onclick: function (e) { e.preventDefault(); if (P.open) close(); else open(); } }, [svg(PEN), h("span.kl", null, L("Author Studio"))]);
      tools.insertBefore(k, disp && disp.parentNode === tools ? disp : null);
    }
    lay(); watch();
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", function () { setTimeout(join, 400); }); else setTimeout(join, 400);
})();
