/* WESTHAVEN RIDGE LLC — site script. Every effect has a static fallback. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Header: menu, hide on scroll down ---------- */
  var header = $(".site-header"), toggle = $(".menu-toggle"), nav = $("#nav");
  function closeMenu(focus) {
    if (!nav) return;
    nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.textContent = "Menu";
    if (focus) toggle.focus();
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { closeMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) closeMenu(true); });
  }
  var lastY = window.scrollY;
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    if (header && !(nav && nav.classList.contains("open"))) header.classList.toggle("hide", y > lastY && y > 400);
    lastY = y;
  }, { passive: true });

  /* ---------- Entrances ---------- */
  var risers = $$(".rise");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    risers.forEach(function (el) { io.observe(el); });
  } else risers.forEach(function (el) { el.classList.add("in"); });

  /* ---------- Hero: words rise, the slot opens like a shutter ---------- */
  var words = $$(".hero-line .word"), slot = $(".slot");
  requestAnimationFrame(function () {
    words.forEach(function (w, i) { setTimeout(function () { w.classList.add("in"); }, 120 + i * 160); });
    if (slot) setTimeout(function () { slot.classList.add("open"); }, reduce ? 0 : 420);
  });

  /* ---------- Storefront: one renderer for preview, slot and code ---------- */
  var CATALOG = {
    coffee:   { line: "Small-batch coffee, roasted every week.", items: [["House Blend", 16], ["Ethiopia Guji", 21], ["Decaf Colombia", 18], ["Espresso Roast", 19], ["Cold Brew Pack", 24], ["Brew Scale", 42]] },
    apparel:  { line: "Everyday clothes, made to last.", items: [["Field Jacket", 148], ["Wool Cap", 28], ["Heavy Tee", 34], ["Canvas Pants", 89], ["Work Shirt", 72], ["Rib Socks", 14]] },
    ceramics: { line: "Stoneware for the table, thrown by hand.", items: [["Breakfast Bowl", 32], ["Pour-over Cone", 38], ["Dinner Plate", 36], ["Tall Mug", 26], ["Serving Dish", 64], ["Vase No. 3", 58]] },
    books:    { line: "Independent books, chosen one by one.", items: [["Field Notes", 18], ["The Long Ridge", 24], ["Maps of Water", 22], ["Small Rooms", 19], ["A Year Outside", 27], ["Night Trains", 21]] }
  };
  var RATES = { USD: [1, "$"], EUR: [0.92, "€"], MXN: [18, "MX$"] };
  function money(v, cur) { var r = RATES[cur]; var n = v * r[0]; return r[1] + (cur === "MXN" ? Math.round(n).toLocaleString("en-US") : n.toFixed(2)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function art(kind, color, i) {
    var a = "#f3f5f6", s = color, t = (i % 2) ? "#c4d0d6" : "#18242a";
    var shapes = {
      coffee: '<rect x="34" y="18" width="32" height="44" fill="' + s + '"/><rect x="34" y="18" width="32" height="8" fill="' + t + '"/><circle cx="50" cy="44" r="7" fill="' + a + '"/>',
      apparel: '<path d="M30 26 L42 18 H58 L70 26 L64 36 L60 33 V62 H40 V33 L36 36 Z" fill="' + s + '"/><path d="M45 18 Q50 26 55 18" fill="' + t + '"/>',
      ceramics: '<path d="M26 34 H74 Q72 60 50 62 Q28 60 26 34 Z" fill="' + s + '"/><rect x="26" y="31" width="48" height="5" fill="' + t + '"/>',
      books: '<rect x="30" y="20" width="34" height="44" fill="' + s + '"/><rect x="64" y="20" width="6" height="44" fill="' + t + '"/><rect x="36" y="28" width="22" height="3" fill="' + a + '"/>'
    };
    return '<svg class="prod-art" viewBox="0 0 100 75" role="img" aria-label="Product drawing" style="background:#e6ebee">' + shapes[kind] + "</svg>";
  }
  function inkFor(hex) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#18242a" : "#ffffff";
  }
  function storeHTML(st) {
    var c = CATALOG[st.kind];
    var cards = c.items.map(function (it, i) {
      return '<article class="prod">' + art(st.kind, st.color, i) +
        '<div class="prod-body"><div><div class="prod-name">' + esc(it[0]) + '</div><div class="prod-price">' + money(it[1], st.cur) + "</div></div>" +
        '<button type="button" class="prod-add" data-add="' + i + '">Add to cart</button></div></article>';
    }).join("");
    return '<div class="store-top"><span class="store-name">' + esc(st.name || "Your store") + '</span>' +
      '<button type="button" class="store-cart" data-cart>Cart <b>' + st.cart.reduce(function (a, q) { return a + q; }, 0) + "</b></button></div>" +
      '<section class="store-hero"><h4>' + esc(c.line) + "</h4><p>Free shipping on orders over " + money(75, st.cur) + ".</p></section>" +
      '<div class="store-list ' + st.layout + '">' + cards + "</div>" +
      '<aside class="drawer" data-drawer aria-label="Cart"></aside>';
  }
  function cssText(st) {
    return ".store { --c: " + st.color + "; --c-ink: " + inkFor(st.color) + "; }\n" +
      ".store-list { display: grid; gap: 14px;\n  grid-template-columns: " + (st.layout === "grid" ? "repeat(3, 1fr)" : "1fr") + "; }\n" +
      ".store-hero { background: var(--c); color: var(--c-ink); }\n.store-cart, .checkout { background: var(--c); color: var(--c-ink); }\n" +
      ".prod-add:hover { background: var(--c); color: var(--c-ink); }\n";
  }
  function highlight(code) {
    return esc(code)
      .replace(/(&lt;\/?)([a-z0-9]+)/g, '$1<span class="t">$2</span>')
      .replace(/ ([a-z-]+)=(&quot;[^&]*?&quot;)/g, ' <span class="a">$1</span>=<span class="s">$2</span>');
  }
  function pretty(html) {
    return html.replace(/<svg[\s\S]*?<\/svg>/g, '<img src="product.jpg" alt="">')
      .replace(/></g, ">\n<").split("\n").reduce(function (acc, line) {
        if (/^<\//.test(line)) acc.d = Math.max(0, acc.d - 1);
        acc.out.push("  ".repeat(acc.d) + line);
        if (/^<(?!\/)(?!img|input|br)[^>]*>$/.test(line) && !/<\/[^>]+>$/.test(line)) acc.d++;
        return acc;
      }, { d: 0, out: [] }).out.join("\n");
  }

  var store = $("#store"), form = $("#builder-form"), codeOut = $("#code-out");
  var state = { name: "Ridgeline Coffee", kind: "coffee", color: "#0d7480", layout: "grid", cur: "USD", cart: [0, 0, 0, 0, 0, 0] };
  var touched = false;

  function applyVars(el, st) { el.style.setProperty("--c", st.color); el.style.setProperty("--c-ink", inkFor(st.color)); }
  function drawer(st) {
    var c = CATALOG[st.kind], total = 0, lis = "";
    st.cart.forEach(function (q, i) { if (q) { total += q * c.items[i][1]; lis += "<li><span>" + esc(c.items[i][0]) + " × " + q + "</span><span>" + money(q * c.items[i][1], st.cur) + "</span></li>"; } });
    return '<h5>Your cart <button type="button" data-close>Close</button></h5>' +
      (lis ? "<ul>" + lis + "</ul>" : '<p class="empty">The cart is empty. Add a product to see the total update.</p>') +
      '<div class="total"><span>Total</span><span>' + money(total, st.cur) + '</span></div><button type="button" class="checkout" disabled>Checkout (demo)</button>';
  }
  function render(keepDrawer) {
    if (!store) return;
    var wasOpen = keepDrawer && $("[data-drawer]", store) && $("[data-drawer]", store).classList.contains("open");
    var scroll = store.scrollTop;
    store.innerHTML = storeHTML(state);
    applyVars(store, state);
    var d = $("[data-drawer]", store); d.innerHTML = drawer(state); if (wasOpen) d.classList.add("open");
    store.scrollTop = scroll;
    if (codeOut) codeOut.innerHTML = highlight("<!-- index.html -->\n" + pretty(storeHTML(state).replace(/<aside[\s\S]*$/, "")) + "\n\n/* store.css */\n" + cssText(state));
    var send = $("#send-config");
    if (send) {
      var body = "Hello Westhaven Ridge,\n\nI built this sample store on your website and would like to talk about a real one.\n\n" +
        "Store name: " + state.name + "\nProducts: " + state.kind + "\nColour: " + state.color + "\nLayout: " + state.layout + "\nCurrency: " + state.cur + "\n\nAbout my business:\n";
      send.href = "mailto:supportwhrllc@gmail.com?subject=" + encodeURIComponent("Store project - " + state.name) + "&body=" + encodeURIComponent(body);
    }
    if (touched) slotRender(state);
  }
  if (store && form) {
    form.addEventListener("input", function () {
      var fd = new FormData(form);
      var kindChanged = fd.get("kind") !== state.kind;
      state.name = (fd.get("name") || "").toString().slice(0, 28);
      state.kind = fd.get("kind"); state.color = fd.get("color"); state.layout = fd.get("layout"); state.cur = fd.get("cur");
      if (kindChanged) state.cart = [0, 0, 0, 0, 0, 0];
      touched = true; render(true);
    });
    store.addEventListener("click", function (e) {
      var add = e.target.closest("[data-add]"), cart = e.target.closest("[data-cart]"), close = e.target.closest("[data-close]");
      var d = $("[data-drawer]", store);
      if (add) {
        state.cart[+add.getAttribute("data-add")]++;
        add.textContent = "Added"; setTimeout(function () { render(true); }, 420);
        var b = $(".store-cart b", store); if (b) b.textContent = state.cart.reduce(function (a, q) { return a + q; }, 0);
        d.innerHTML = drawer(state);
      } else if (cart) { d.innerHTML = drawer(state); d.classList.add("open"); $("[data-close]", d).focus(); }
      else if (close) { d.classList.remove("open"); $("[data-cart]", store).focus(); }
    });
    render(false);
  }

  /* Tabs */
  var tabs = $$('[role="tab"]');
  function selectTab(t) {
    tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectTab(t); });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; selectTab(n); n.focus(); }
    });
  });
  var copyBtn = $("#copy-code");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    var txt = codeOut ? codeOut.textContent : "";
    var done = function () { copyBtn.textContent = "Copied"; setTimeout(function () { copyBtn.textContent = "Copy code"; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () { copyBtn.textContent = "Select the code to copy it"; });
  });

  /* Slot in the hero: a miniature of the same storefront, cycling until the visitor builds their own */
  var slotEl = $("#slot-store");
  function slotRender(st) {
    if (!slotEl) return;
    var tmp = JSON.parse(JSON.stringify(st)); tmp.layout = "grid";
    slotEl.innerHTML = '<div class="store" style="height:100%;overflow:hidden">' + storeHTML(tmp) + "</div>";
    applyVars(slotEl.firstChild, tmp);
  }
  function fitSlot() {
    if (!slotEl || !slot) return;
    var w = slot.clientWidth, h = slot.clientHeight; if (!w) return;
    slotEl.style.height = (520 * h / w) + "px";
    slotEl.style.transform = "scale(" + (w / 520) + ")";
  }
  if (slotEl) {
    var demo = [
      { name: "Ridgeline Coffee", kind: "coffee", color: "#0d7480" },
      { name: "Canyon Supply", kind: "apparel", color: "#b4412c" },
      { name: "Pine & Clay", kind: "ceramics", color: "#2f5d3a" },
      { name: "West Shelf Books", kind: "books", color: "#18242a" }
    ], k = 0;
    var cycle = function () { if (touched) return; var d = demo[k++ % demo.length]; slotRender({ name: d.name, kind: d.kind, color: d.color, layout: "grid", cur: "USD", cart: [0, 0, 0, 0, 0, 0] }); };
    cycle(); fitSlot();
    if ("ResizeObserver" in window) new ResizeObserver(fitSlot).observe(slot); else window.addEventListener("resize", fitSlot);
    if (!reduce) setInterval(cycle, 2800);
  }

  /* ---------- The ridge: layered silhouettes, drawn in code ---------- */
  var cv = $("#ridge");
  if (cv && cv.getContext) {
    var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = 1, visible = true, px = 0, tx = 0;
    var cs = getComputedStyle(doc);
    var cols = ["--ridge-1", "--ridge-2", "--ridge-3", "--ridge-4", "--ink"].map(function (v) { return cs.getPropertyValue(v).trim(); });
    var layers = cols.map(function (c, i) {
      var seed = 1.7 + i * 2.3;
      return { color: c, depth: (i + 1) / cols.length, base: 0.28 + i * 0.14, amp: 0.2 - i * 0.025,
        f: function (x) { return Math.sin(x * 2.1 + seed) * 0.5 + Math.sin(x * 5.3 + seed * 1.7) * 0.25 + Math.sin(x * 11.7 + seed * 0.6) * 0.12 + Math.abs(Math.sin(x * 3.1 + seed)) * 0.35; } };
    });
    var size = function () { dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    var draw = function () {
      var r = cv.getBoundingClientRect(), prog = Math.max(-1, Math.min(1, (window.innerHeight - r.top) / (window.innerHeight + r.height) * 2 - 1));
      px += (tx - px) * 0.06;
      ctx.clearRect(0, 0, W, H);
      layers.forEach(function (L, i) {
        var lift = reduce ? 0 : (1 - prog) * 70 * (1 - L.depth) - prog * 26 * L.depth;
        var shift = px * 40 * L.depth;
        ctx.beginPath(); ctx.moveTo(0, H);
        for (var x = 0; x <= W + 8; x += 6) {
          var u = (x + shift) / Math.max(W, 1) * 2.2;
          var y = H * L.base + lift - L.f(u) * H * L.amp;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = L.color; ctx.fill();
        if (i === layers.length - 1) { ctx.fillRect(0, H - 2, W, 2); }
      });
    };
    var loop = function () { if (visible) draw(); if (!reduce) requestAnimationFrame(loop); };
    size(); draw();
    window.addEventListener("resize", function () { size(); draw(); });
    window.addEventListener("pointermove", function (e) { tx = (e.clientX / window.innerWidth - 0.5) * 2; }, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv);
    if (!reduce) requestAnimationFrame(loop); else window.addEventListener("scroll", draw, { passive: true });
  }

  /* ---------- Build: show this page's own script, scrolling ---------- */
  var own = $("#own-src");
  if (own && window.fetch) {
    fetch("script.js").then(function (r) { return r.text(); }).then(function (t) {
      own.textContent = t + "\n" + t;
      if (reduce) return;
      var y = 0, half = 0, run = false;
      var step = function () { if (!run) return; half = half || own.scrollHeight / 2; y = (y + 0.6) % half; own.style.transform = "translateY(" + (-y) + "px)"; requestAnimationFrame(step); };
      new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !run) { run = true; requestAnimationFrame(step); } else if (!v) run = false; }).observe(own);
    }).catch(function () { own.textContent = "Open this page over https to read its source here."; });
  }

  /* ---------- Launch: real timing of this page ---------- */
  function ms(v) { return v ? Math.round(v) + " ms" : "–"; }
  function kb(v) { return v ? (v / 1024).toFixed(1) + " KB" : "cached"; }
  window.addEventListener("load", function () {
    setTimeout(function () {
      var m = $("#metrics"); if (!m || !window.performance || !performance.getEntriesByType) return;
      var n = performance.getEntriesByType("navigation")[0] || {}, res = performance.getEntriesByType("resource");
      var bytes = (n.transferSize || 0) + res.reduce(function (a, r) { return a + (r.transferSize || 0); }, 0);
      var rows = [["First byte", ms(n.responseStart)], ["Page readable", ms(n.domContentLoadedEventEnd)], ["Fully loaded", ms(n.loadEventEnd || performance.now())], ["Files requested", String(res.length + 1)], ["Data transferred", kb(bytes)], ["Your screen", window.innerWidth + " × " + window.innerHeight]];
      m.innerHTML = rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("");
      var c = $("#checks");
      if (c) {
        var files = [{ name: "index.html", s: n.responseStatus }].concat(res.map(function (r) { return { name: r.name.split("/").pop().split("?")[0] || r.name, s: r.responseStatus }; }));
        c.innerHTML = files.slice(0, 8).map(function (f) { return "<li><span>" + esc(f.name) + "</span><span>" + (f.s ? f.s + " OK" : "loaded") + "</span></li>"; }).join("");
      }
    }, 0);
  });
  var at = $("#checked-at");
  if (at) { var tick = function () { at.textContent = "at " + new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" }); }; tick(); setInterval(tick, 1000); }

  /* ---------- Cookie notice ---------- */
  var KEY = "whr_cookie_consent", banner = $("#cookie");
  function readC() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function saveC(v) { try { localStorage.setItem(KEY, v); localStorage.setItem(KEY + "_date", new Date().toISOString()); } catch (e) { /* storage blocked */ } }
  if (banner) {
    if (!readC()) banner.hidden = false;
    banner.addEventListener("click", function (e) { var c = e.target.getAttribute && e.target.getAttribute("data-cookie"); if (!c) return; saveC(c === "accept" ? "accepted" : "rejected"); banner.hidden = true; });
  }

  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
