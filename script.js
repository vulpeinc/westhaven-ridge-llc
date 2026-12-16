/* WESTHAVEN RIDGE LLC — site script. Content works without JavaScript; this adds behaviour. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var EMAIL = "supportwhrllc@gmail.com";

  /* ---------- Header ---------- */
  var header = $(".site-header"), toggle = $(".nav-toggle"), nav = $("#site-nav");
  function setMenu(open, focus) {
    if (!nav) return;
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (!open && focus) toggle.focus();
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) setMenu(false, true); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1024) setMenu(false); });
  }
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Scroll spy for the home page navigation */
  var spyLinks = $$('.nav a[href^="/#"]');
  var sections = spyLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(2)); });
  if (sections.every(Boolean) && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        spyLinks.forEach(function (a) { var on = a.getAttribute("href") === "/#" + e.target.id; a.classList.toggle("active", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Reveal ---------- */
  var revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else revealEls.forEach(function (el) { el.classList.add("in"); });

  /* Timeline progress line */
  var tl = $("#timeline");
  if (tl && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { tl.style.setProperty("--p", 1); o.disconnect(); } }, { threshold: 0.3 }).observe(tl);
  } else if (tl) tl.style.setProperty("--p", 1);

  /* ---------- Generic tabs (solutions + demo view) ---------- */
  function tabs(list, vertical) {
    var btns = $$('[role="tab"]', list);
    function select(b, focus) {
      btns.forEach(function (x) {
        var on = x === b; x.setAttribute("aria-selected", on ? "true" : "false"); x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute("aria-controls")); if (p) p.hidden = !on;
      });
      if (focus) b.focus();
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { select(b); });
      b.addEventListener("keydown", function (e) {
        var next = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (e.key === "Home") next = -i; if (e.key === "End") next = btns.length - 1 - i;
        if (next === undefined) return; e.preventDefault();
        select(btns[(i + next + btns.length) % btns.length], true);
      });
    });
  }
  $$('[role="tablist"]').forEach(function (l) { tabs(l); });

  /* ---------- Dialogs (portfolio) ---------- */
  $$("[data-open]").forEach(function (b) {
    var d = document.getElementById(b.getAttribute("data-open"));
    if (!d || typeof d.showModal !== "function") { b.hidden = true; return; }
    b.addEventListener("click", function () { d.showModal(); });
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    d.addEventListener("close", function () { b.focus(); });
  });

  /* ---------- E-commerce demonstration ---------- */
  var CATALOG = {
    coffee: { line: "Small-batch coffee and tea, shipped fresh.", items: [["House Blend", 16], ["Single Origin", 21], ["Green Tea Tin", 14], ["Cold Brew Pack", 24], ["Pour-over Set", 38], ["Travel Mug", 22]] },
    apparel: { line: "Everyday clothing, made to last.", items: [["Field Jacket", 148], ["Wool Cap", 28], ["Heavy Tee", 34], ["Canvas Pants", 89], ["Work Shirt", 72], ["Rib Socks", 14]] },
    home: { line: "Practical goods for the home.", items: [["Stoneware Bowl", 32], ["Linen Towel", 18], ["Oak Board", 46], ["Glass Carafe", 29], ["Table Lamp", 84], ["Storage Basket", 36]] },
    tech: { line: "Accessories for work and travel.", items: [["Laptop Sleeve", 39], ["USB-C Hub", 49], ["Desk Mat", 26], ["Cable Kit", 19], ["Phone Stand", 24], ["Travel Charger", 34]] }
  };
  var RATES = { USD: [1, "$"], EUR: [0.92, "€"], MXN: [18, "MX$"] };
  var demoForm = $("#demo-form"), store = $("#store"), device = $("#device"), codeOut = $("#code-out"), prodEdit = $("#d-products");
  var st = { name: "Ridgeline Supply", kind: "coffee", color: "#0D9488", cur: "USD", items: null, cart: {}, step: "cart" };

  function money(v, cur) { var r = RATES[cur]; var n = v * r[0]; return r[1] + (cur === "MXN" ? Math.round(n).toLocaleString("en-US") : n.toFixed(2)); }
  function inkFor(hex) { var n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 150 ? "#0B1220" : "#FFFFFF"; }
  function art(kind, color, i) {
    var t = i % 2 ? "#94A3B8" : "#0B1220";
    var shapes = {
      coffee: '<rect x="38" y="16" width="24" height="40" rx="3" fill="' + color + '"/><rect x="38" y="16" width="24" height="8" fill="' + t + '"/>',
      apparel: '<path d="M30 24 L42 16 H58 L70 24 L64 34 L60 31 V58 H40 V31 L36 34 Z" fill="' + color + '"/>',
      home: '<path d="M28 32 H72 Q70 56 50 58 Q30 56 28 32 Z" fill="' + color + '"/><rect x="28" y="29" width="44" height="5" rx="2" fill="' + t + '"/>',
      tech: '<rect x="26" y="22" width="48" height="30" rx="4" fill="' + color + '"/><rect x="30" y="26" width="40" height="22" rx="2" fill="' + t + '" opacity=".35"/>'
    };
    return '<svg viewBox="0 0 100 75" role="img" aria-label="Sample product illustration"><rect width="100" height="75" fill="#F1F5F9"/>' + shapes[kind] + "</svg>";
  }
  function items() { return st.items || CATALOG[st.kind].items; }
  function count() { return Object.keys(st.cart).reduce(function (a, k) { return a + st.cart[k]; }, 0); }
  function subtotal() { var it = items(); return Object.keys(st.cart).reduce(function (a, k) { return a + st.cart[k] * it[k][1]; }, 0); }

  function storeHTML() {
    var c = CATALOG[st.kind];
    var cards = items().map(function (it, i) {
      return '<article class="prod">' + art(st.kind, st.color, i) + '<div class="prod-body"><span class="prod-name">' + esc(it[0]) + '</span><span class="prod-price">' + money(it[1], st.cur) + '</span><button type="button" class="prod-add" data-add="' + i + '">Add to cart</button></div></article>';
    }).join("");
    return '<div class="store-top"><span class="store-name">' + esc(st.name || "Your Store") + '</span><nav class="store-links" aria-label="Demo store"><span>Shop</span><span>About</span><span>Help</span></nav>' +
      '<button type="button" class="store-cart" data-cart aria-label="Open cart">Cart <b>' + count() + "</b></button></div>" +
      '<section class="store-hero"><h4>' + esc(c.line) + "</h4><p>Free shipping on orders over " + money(75, st.cur) + " (sample policy).</p></section>" +
      '<div class="store-list">' + cards + "</div>" +
      '<aside class="drawer" data-drawer aria-label="Shopping cart" tabindex="-1"></aside>';
  }
  function drawerHTML() {
    var it = items(), sub = subtotal(), ship = sub >= 75 || sub === 0 ? 0 : 8;
    var head = '<div class="drawer-head"><h5>' + (st.step === "cart" ? "Your cart" : st.step === "details" ? "Checkout" : "Order summary") + '</h5><button type="button" class="x" data-close-cart>Close</button></div>';
    if (st.step === "cart") {
      var keys = Object.keys(st.cart);
      var lines = keys.length ? '<ul class="lines">' + keys.map(function (k) {
        return '<li><span>' + esc(it[k][0]) + '</span><span>' + money(st.cart[k] * it[k][1], st.cur) + '</span><span class="qty"><button type="button" data-dec="' + k + '" aria-label="Decrease quantity of ' + esc(it[k][0]) + '">−</button>' + st.cart[k] + '<button type="button" data-inc="' + k + '" aria-label="Increase quantity of ' + esc(it[k][0]) + '">+</button></span></li>';
      }).join("") + "</ul>" : '<p class="empty">Your cart is empty. Add a product to see the totals update.</p>';
      return head + lines + '<div class="sum"><div><span>Subtotal</span><span>' + money(sub, st.cur) + '</span></div><div><span>Shipping (sample)</span><span>' + money(ship, st.cur) + '</span></div><div class="tot"><span>Total</span><span>' + money(sub + ship, st.cur) + '</span></div><button type="button" class="go" data-step="details"' + (keys.length ? "" : " disabled") + ">Checkout</button></div>";
    }
    if (st.step === "details") {
      return head + '<p class="steps-mini"><span>Cart</span> › <b>Details</b> › <span>Review</span></p><span class="demo-badge">Demo checkout · no payment collected</span>' +
        '<div class="co"><label for="co-n">Name</label><input id="co-n" value="Sample Customer" autocomplete="off"><label for="co-e">Email</label><input id="co-e" value="customer@example.com" autocomplete="off"><label for="co-a">Shipping address</label><input id="co-a" value="123 Sample Street" autocomplete="off"></div>' +
        '<div class="sum"><div class="tot"><span>Total</span><span>' + money(sub + ship, st.cur) + '</span></div><p class="empty" style="margin:0">In a real store, a third-party payment provider would handle payment at this step.</p><button type="button" class="go" data-step="done">Review order</button><button type="button" class="x" data-step="cart">Back to cart</button></div>';
    }
    return head + '<p class="steps-mini"><span>Cart</span> › <span>Details</span> › <b>Review</b></p><span class="demo-badge">Demonstration complete</span>' +
      '<p class="empty">This is where a real store would confirm the order and send a receipt. No order was placed and no payment was processed.</p>' +
      '<div class="sum"><div class="tot"><span>Order total</span><span>' + money(sub + ship, st.cur) + '</span></div><button type="button" class="go" data-reset>Start over</button></div>';
  }
  function cssText() {
    return ":root {\n  --brand: " + st.color + ";\n  --brand-ink: " + inkFor(st.color) + ";\n}\n.store-hero, .store-cart, .checkout {\n  background: var(--brand);\n  color: var(--brand-ink);\n}\n.store-list {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));\n  gap: 14px;\n}\n";
  }
  function jsText() {
    return "const store = {\n  name: " + JSON.stringify(st.name) + ",\n  currency: \"" + st.cur + "\",\n  products: " + JSON.stringify(items().map(function (i) { return { name: i[0], price: i[1] }; }), null, 2).replace(/\n/g, "\n  ") + "\n};\n\nfunction addToCart(cart, index) {\n  cart[index] = (cart[index] || 0) + 1;\n  return cart;\n}\n";
  }
  function highlight(code) {
    return esc(code).replace(/(&lt;\/?)([a-z0-9]+)/g, '$1<span class="t">$2</span>').replace(/ ([a-z-]+)=(&quot;[^&]*?&quot;)/g, ' <span class="a">$1</span>=<span class="s">$2</span>');
  }
  function pretty(html) {
    return html.replace(/<svg[\s\S]*?<\/svg>/g, '<img src="product.webp" alt="" loading="lazy">').replace(/></g, ">\n<").split("\n").reduce(function (acc, line) {
      if (/^<\//.test(line)) acc.d = Math.max(0, acc.d - 1);
      acc.out.push("  ".repeat(acc.d) + line);
      if (/^<(?!\/)(?!img|input|br)[^>]*>$/.test(line)) acc.d++;
      return acc;
    }, { d: 0, out: [] }).out.join("\n");
  }
  function renderDrawer(open) {
    var d = $("[data-drawer]", store); if (!d) return;
    d.innerHTML = drawerHTML(); if (open) { d.classList.add("open"); d.focus(); }
  }
  function render() {
    if (!store) return;
    var d = $("[data-drawer]", store), wasOpen = d && d.classList.contains("open"), y = store.scrollTop;
    store.innerHTML = storeHTML();
    store.style.setProperty("--c", st.color); store.style.setProperty("--c-ink", inkFor(st.color));
    renderDrawer(false); if (wasOpen) $("[data-drawer]", store).classList.add("open");
    store.scrollTop = y;
    var url = $("#d-url"); if (url) url.textContent = (st.name || "your-store").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".demo";
    if (codeOut) codeOut.innerHTML = highlight("<!-- index.html -->\n" + pretty(storeHTML().replace(/<aside[\s\S]*$/, "")) + "\n\n/* store.css */\n" + cssText() + "\n// store.js\n" + jsText());
  }
  function buildProductEditor() {
    if (!prodEdit) return;
    prodEdit.innerHTML = items().slice(0, 3).map(function (it, i) {
      return '<div><label class="sr-only" for="pn' + i + '">Product ' + (i + 1) + ' name</label><input type="text" id="pn' + i + '" data-pn="' + i + '" value="' + esc(it[0]) + '" maxlength="24">' +
        '<label class="sr-only" for="pp' + i + '">Product ' + (i + 1) + ' price in US dollars</label><input type="text" inputmode="decimal" id="pp' + i + '" data-pp="' + i + '" value="' + it[1] + '" maxlength="7"></div>';
    }).join("");
  }
  if (demoForm && store) {
    demoForm.addEventListener("submit", function (e) { e.preventDefault(); });
    demoForm.addEventListener("input", function (e) {
      var t = e.target;
      if (t.matches("[data-pn],[data-pp]")) {
        st.items = st.items || CATALOG[st.kind].items.map(function (x) { return x.slice(); });
        if (t.hasAttribute("data-pn")) st.items[+t.getAttribute("data-pn")][0] = t.value.slice(0, 24) || "Product";
        else { var v = parseFloat(t.value.replace(",", ".")); if (!isNaN(v) && v >= 0 && v < 100000) st.items[+t.getAttribute("data-pp")][1] = v; }
        render(); return;
      }
      var fd = new FormData(demoForm);
      var kind = fd.get("kind");
      if (kind !== st.kind) { st.kind = kind; st.items = null; st.cart = {}; st.step = "cart"; buildProductEditor(); }
      st.name = String(fd.get("name") || "").slice(0, 28); st.color = fd.get("color"); st.cur = fd.get("cur");
      render();
    });
    store.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t) return;
      if (t.hasAttribute("data-add")) {
        var k = t.getAttribute("data-add"); st.cart[k] = (st.cart[k] || 0) + 1;
        t.textContent = "Added ✓"; setTimeout(function () { t.textContent = "Add to cart"; }, 900);
        $(".store-cart b", store).textContent = count(); renderDrawer(false);
      } else if (t.hasAttribute("data-cart")) { st.step = "cart"; renderDrawer(true); }
      else if (t.hasAttribute("data-close-cart")) { $("[data-drawer]", store).classList.remove("open"); $("[data-cart]", store).focus(); }
      else if (t.hasAttribute("data-inc")) { st.cart[t.getAttribute("data-inc")]++; render(); }
      else if (t.hasAttribute("data-dec")) { var key = t.getAttribute("data-dec"); st.cart[key]--; if (st.cart[key] <= 0) delete st.cart[key]; render(); }
      else if (t.hasAttribute("data-step")) { st.step = t.getAttribute("data-step"); renderDrawer(true); }
      else if (t.hasAttribute("data-reset")) { st.cart = {}; st.step = "cart"; render(); }
    });
    $$("[data-device]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("[data-device]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        device.classList.toggle("mobile", b.getAttribute("data-device") === "mobile");
      });
    });
    buildProductEditor(); render();
  }

  /* ---------- Contact form ---------- */
  var COUNTRIES = ["United States", "Argentina", "Bolivia", "Brazil", "Canada", "Chile", "Colombia", "Costa Rica", "Dominican Republic", "Ecuador", "El Salvador", "France", "Germany", "Guatemala", "Honduras", "Ireland", "Italy", "Mexico", "Netherlands", "Nicaragua", "Panama", "Paraguay", "Peru", "Portugal", "Puerto Rico", "Spain", "Switzerland", "United Arab Emirates", "United Kingdom", "Uruguay", "Venezuela", "Other"];
  var countrySel = $("#c-country");
  if (countrySel) COUNTRIES.forEach(function (c) { var o = document.createElement("option"); o.textContent = c; o.value = c; countrySel.appendChild(o); });

  var form = $("#inquiry");
  function setService(name) { var s = $("#c-service"); if (!s || !name) return; $$("option", s).forEach(function (o) { if (o.value === name || o.textContent === name) s.value = o.value; }); }
  var params = new URLSearchParams(location.search); if (params.get("service")) setService(params.get("service"));

  var reqBtn = $("#request-solution");
  if (reqBtn) reqBtn.addEventListener("click", function () {
    setService("E-Commerce Solutions");
    var d = $("#c-desc");
    if (d && !d.value) d.value = "I explored the storefront demo (" + (st.name || "store") + ", " + st.kind + ", " + st.cur + ") and would like a custom online store for my business.\n\nAbout my business: ";
  });

  if (form) {
    var started = $("#c-started"); if (started) started.value = String(Date.now());
    var status = $("#form-status"), btn = $("#submit-btn");
    var MSG = {
      name: "Please enter your full name.", email: "Please enter a valid email address.", phone: "Please use digits, spaces and + ( ) - only.",
      country: "Please select your country.", service: "Please select a service.", description: "Please describe your project (at least 20 characters).",
      consent: "Please accept the Privacy Policy to send your inquiry."
    };
    function fieldErr(name, msg) {
      var el = form.elements[name], e = $("#e-" + name);
      if (e) e.textContent = msg || "";
      if (el && el.setAttribute) { if (msg) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid"); }
    }
    function validate(data) {
      var errs = {};
      if (!data.name || data.name.trim().length < 2) errs.name = MSG.name;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((data.email || "").trim())) errs.email = MSG.email;
      if (data.phone && !/^[0-9+()\-.\s]{6,30}$/.test(data.phone.trim())) errs.phone = MSG.phone;
      if (!data.country) errs.country = MSG.country;
      if (!data.service) errs.service = MSG.service;
      if (!data.description || data.description.trim().length < 20) errs.description = MSG.description;
      if (!data.consent) errs.consent = MSG.consent;
      return errs;
    }
    function show(kind, html) { status.className = "status " + kind; status.innerHTML = html; status.hidden = false; status.focus(); }
    function mailtoFallback(data) {
      var body = "Full name: " + data.name + "\nCompany: " + (data.company || "-") + "\nEmail: " + data.email + "\nPhone: " + (data.phone || "-") + "\nCountry: " + data.country + "\nService: " + data.service + "\nBudget: " + (data.budget || "-") + "\n\n" + data.description;
      return "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Project inquiry - " + data.service) + "&body=" + encodeURIComponent(body);
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form), data = {};
      fd.forEach(function (v, k) { data[k] = typeof v === "string" ? v : ""; });
      data.consent = !!$("#c-consent").checked;
      ["name", "email", "phone", "country", "service", "description", "consent"].forEach(function (k) { fieldErr(k, ""); });
      var errs = validate(data), keys = Object.keys(errs);
      if (keys.length) { keys.forEach(function (k) { fieldErr(k, errs[k]); }); (form.elements[keys[0]] || $("#c-consent")).focus(); return; }
      btn.setAttribute("aria-busy", "true"); btn.firstChild.textContent = "Sending… ";
      fetch(form.getAttribute("action"), { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
        .then(function (res) {
          if (res.s === 200 && res.j.ok) {
            form.reset(); if (started) started.value = String(Date.now());
            show("ok", "<strong>Thank you. Your inquiry was sent.</strong> We will review it and reply to " + esc(data.email) + ".");
          } else if (res.s === 422 && res.j.errors) {
            Object.keys(res.j.errors).forEach(function (k) { fieldErr(k, res.j.errors[k]); });
            show("bad", "Please review the highlighted fields.");
          } else if (res.s === 503) {
            show("info", "The online form is not available right now. Your message is ready to send by email: <a href=\"" + mailtoFallback(data) + "\">open it in your email app</a>, or write to <a href=\"mailto:" + EMAIL + "\">" + EMAIL + "</a>.");
          } else if (res.s === 429) {
            show("bad", "Too many attempts. Please wait a few minutes or write to <a href=\"mailto:" + EMAIL + "\">" + EMAIL + "</a>.");
          } else {
            show("bad", "Your inquiry could not be sent. Please try again, or <a href=\"" + mailtoFallback(data) + "\">send it by email</a>.");
          }
        })
        .catch(function () { show("bad", "Connection error. Please try again, or <a href=\"" + mailtoFallback(data) + "\">send it by email</a>."); })
        .then(function () { btn.removeAttribute("aria-busy"); btn.firstChild.textContent = "Submit Project Inquiry "; });
    });
  }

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
