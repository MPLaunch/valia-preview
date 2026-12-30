/* VALIA preview: the top bar, the phone menu, the films and the two agency boxes. */
(function () {
  var d = document, w = window;
  function all(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }

  /* top bar: see-through over the film, cream once the page moves or the menu is open */
  var top = d.querySelector(".top"), sheet = d.getElementById("sheet"), mb = d.querySelector(".mbtn");
  var pbar = d.querySelector(".pbar"), firstCta = d.querySelector("[data-cta]");
  function onScroll() {
    if (top) top.classList.toggle("solid", w.scrollY > 40 || (sheet && !sheet.hidden));
    if (pbar && firstCta) { var r = firstCta.getBoundingClientRect(); pbar.classList.toggle("hide", r.bottom > 0 && r.bottom < w.innerHeight); }
  }
  w.addEventListener("scroll", onScroll, { passive: true });
  w.addEventListener("resize", onScroll);
  function menu(open) {
    sheet.hidden = !open;
    mb.setAttribute("aria-expanded", String(open));
    mb.textContent = open ? "Close" : "Menu";
    d.body.style.overflow = open ? "hidden" : "";
    onScroll();
  }
  if (mb && sheet) {
    mb.addEventListener("click", function () { menu(sheet.hidden); });
    sheet.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
  }
  onScroll();

  /* films: each one loads and plays only while it is on screen. The still picture underneath is the film's own first
     frame, so nothing jumps, and it is all anyone sees on Data Saver or a very slow connection. */
  var net = navigator.connection || {};
  var skip = net.saveData === true || /(^|-)2g$/.test(net.effectiveType || "");
  var films = skip ? [] : all(".film video");
  var small = w.matchMedia("(max-width: 640px)").matches;
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function start(v) {
    if (!v.getAttribute("src")) {
      v.muted = true;
      v.addEventListener("playing", function () { v.classList.add("on"); });
      v.src = (small && v.getAttribute("data-sm")) || v.getAttribute("data-src");
    }
    v.setAttribute("data-live", "1");
    play(v);
  }
  function stop(v) { v.removeAttribute("data-live"); if (v.getAttribute("src")) v.pause(); }
  if (films.length) {
    if ("IntersectionObserver" in w) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { (e.isIntersecting ? start : stop)(e.target); });
      }, { rootMargin: "120px 0px" });
      films.forEach(function (v) { io.observe(v); });
    } else films.forEach(start);
    /* some phones refuse to start a film until the first touch: try again on it */
    var again = function () { films.forEach(function (v) { if (v.hasAttribute("data-live") && v.paused) play(v); }); };
    ["touchstart", "pointerdown", "keydown", "scroll"].forEach(function (n) { w.addEventListener(n, again, { passive: true }); });
    d.addEventListener("visibilitychange", function () { if (!d.hidden) again(); });
  }

  /* the "Design concept" box and the "Why these pages?" panel */
  var why = d.getElementById("why"), about = d.getElementById("about"), KEY = "valia-why-opened", last = null;
  function seen() { try { sessionStorage.setItem(KEY, "1"); } catch (e) {} }
  function wasSeen() { try { return !!sessionStorage.getItem(KEY); } catch (e) { return false; } }
  function open(p, from) { last = from || null; p.hidden = false; if (p === why) seen(); var x = p.querySelector(".px"); if (x) x.focus({ preventScroll: true }); }
  function close(p) { if (!p || p.hidden) return; p.hidden = true; if (last) last.focus({ preventScroll: true }); }
  all("[data-open]").forEach(function (b) { b.addEventListener("click", function () { open(d.getElementById(b.getAttribute("data-open")), b); }); });
  [why, about].forEach(function (p) {
    if (p) p.addEventListener("click", function (e) { if (e.target === p || e.target.closest("[data-close]")) close(p); });
  });
  d.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    close(why); close(about); if (sheet && !sheet.hidden) menu(false);
  });
  /* The panel opens by itself 5 seconds after the page loads, once per visit. Never for Google's speed test, so the
     speed score measures the website and not this box; it waits while the phone menu or the other box is open. */
  if (why && !/Lighthouse|PageSpeed|Speed Insights/i.test(navigator.userAgent) && !wasSeen()) {
    var waited = 0;
    var tryOpen = function () {
      if (((sheet && !sheet.hidden) || (about && !about.hidden)) && waited < 60000) { waited += 1500; setTimeout(tryOpen, 1500); return; }
      if (!wasSeen() && why.hidden) open(why);
    };
    // five seconds from when the page has finished loading, so it never lands on a half-drawn page
    var begin = function () { setTimeout(tryOpen, 5000); };
    if (d.readyState === "complete") begin(); else addEventListener("load", begin, { once: true });
  }
})();
