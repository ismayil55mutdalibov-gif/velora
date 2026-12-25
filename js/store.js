// ============================================================
// Velora — mağaza məntiqi
//  • Məhsul siyahısı, məhsul səhifəsi, səbət, sifariş
//  • Səbət brauzerdə (localStorage) saxlanılır
//  • E-commerce hadisələri dataLayer-ə yazılır (GA4 formatında):
//      view_item       → məhsul səhifəsi açılanda      (Meta: ViewContent)
//      add_to_cart     → "Səbətə əlavə et" basılanda   (Meta: AddToCart)
//      view_cart       → səbət səhifəsi açılanda
//      begin_checkout  → sifariş səhifəsi açılanda    (Meta: InitiateCheckout)
//      purchase        → sifariş təsdiqləndikdən sonra (Meta: Purchase)
// ============================================================
(function () {
  "use strict";

  var PRODUCTS = window.VELORA_PRODUCTS || [];
  var cfg = window.VELORA_CONFIG || {};
  var CURRENCY = "AZN";
  window.dataLayer = window.dataLayer || [];

  // ---------- köməkçilər ----------
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function money(n) { return (Math.round(n * 100) / 100).toString().replace(".", ",") + " ₼"; }
  function imgUrl(id, w, h) {
    return "https://images.unsplash.com/" + id + "?w=" + w + "&h=" + h + "&fit=crop&auto=format&q=75";
  }
  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }
  function param(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (e) { return null; }
  }

  // ---------- yaddaş (səbət) ----------
  var memory = {};
  function load(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return memory[key] || fallback; }
  }
  function save(key, val) {
    memory[key] = val;
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* bloklanıb — yaddaşda qalır */ }
  }

  function getCart() {
    return load("velora_cart", []).filter(function (l) { return findProduct(l.id) && l.qty > 0; });
  }
  function setCart(cart) { save("velora_cart", cart); updateBadge(); }
  function addToCart(id, qty) {
    var cart = getCart(), line = null;
    for (var i = 0; i < cart.length; i++) if (cart[i].id === id) line = cart[i];
    if (line) line.qty = Math.min(line.qty + qty, 10); else cart.push({ id: id, qty: qty });
    setCart(cart);
  }
  function cartLines() {
    return getCart().map(function (l) { var p = findProduct(l.id); return { p: p, qty: l.qty, sum: p.price * l.qty }; });
  }
  function cartTotal(lines) { return lines.reduce(function (s, l) { return s + l.sum; }, 0); }
  function cartCount() { return getCart().reduce(function (s, l) { return s + l.qty; }, 0); }

  function updateBadge() {
    var n = cartCount();
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = n;
      el.hidden = n === 0;
    });
  }

  // ---------- analitika ----------
  function itemFor(p, qty) {
    return { item_id: p.id, item_name: p.name, item_category: p.category, price: p.price, quantity: qty || 1 };
  }
  function trackEcom(eventName, items, extra) {
    var value = items.reduce(function (s, it) { return s + it.price * it.quantity; }, 0);
    window.dataLayer.push({ ecommerce: null }); // əvvəlki ecommerce məlumatını təmizlə (GA4 tövsiyəsi)
    var payload = { event: eventName, ecommerce: Object.assign({ currency: CURRENCY, value: value, items: items }, extra || {}) };
    window.dataLayer.push(payload);
    if (cfg.DEBUG_EVENTS) console.log("[dataLayer]", payload);
  }

  // ---------- kart (məhsul siyahısı üçün) ----------
  function productCard(p) {
    return '<li class="product">' +
      '<a class="product-link" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
        '<div class="product-img"><img src="' + imgUrl(p.img, 600, 600) + '" alt="' + esc(p.alt) + '" width="600" height="600" loading="lazy"></div>' +
        '<p class="product-cat">' + esc(p.category) + '</p>' +
        '<h3>' + esc(p.name) + '</h3>' +
        '<p class="price">' + money(p.price) + '</p>' +
      '</a>' +
    '</li>';
  }

  // ============================================================
  // SƏHİFƏLƏR
  // ============================================================
  var pages = {};

  // ---------- Ana səhifə ----------
  pages.home = function () {
    var grid = $("#product-grid"), chips = $("#category-chips");
    if (!grid) return;
    var cats = ["Hamısı"];
    PRODUCTS.forEach(function (p) { if (cats.indexOf(p.category) === -1) cats.push(p.category); });
    function render(cat) {
      var list = cat === "Hamısı" ? PRODUCTS : PRODUCTS.filter(function (p) { return p.category === cat; });
      grid.innerHTML = list.map(productCard).join("");
    }
    if (chips) {
      chips.innerHTML = cats.map(function (c, i) {
        return '<button type="button" class="chip' + (i === 0 ? " is-active" : "") + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>";
      }).join("");
      chips.addEventListener("click", function (e) {
        var b = e.target.closest(".chip"); if (!b) return;
        chips.querySelectorAll(".chip").forEach(function (x) { x.classList.toggle("is-active", x === b); });
        render(b.getAttribute("data-cat"));
      });
    }
    render("Hamısı");
  };

  // ---------- Məhsul səhifəsi ----------
  pages.product = function () {
    var root = $("#product-root");
    var p = findProduct(param("id"));
    if (!p) {
      root.innerHTML = '<div class="empty"><h1>Məhsul tapılmadı</h1><p>Bu məhsul mövcud deyil və ya silinib.</p><a class="btn" href="index.html#magaza">Mağazaya qayıt</a></div>';
      return;
    }
    document.title = p.name + " — Velora";
    var md = $('meta[name="description"]'); if (md) md.setAttribute("content", p.name + ": " + p.short + " Bakı daxili çatdırılma, qapıda ödəniş.");
    var cn = $('link[rel="canonical"]'); if (cn) cn.setAttribute("href", "https://velora-self-eta.vercel.app/product.html?id=" + p.id);

    root.innerHTML =
      '<nav class="crumbs" aria-label="Naviqasiya"><a href="index.html">Ana səhifə</a> / <a href="index.html#magaza">' + esc(p.category) + '</a> / <span>' + esc(p.name) + '</span></nav>' +
      '<div class="pdp">' +
        '<div class="pdp-img"><img src="' + imgUrl(p.img, 900, 900) + '" alt="' + esc(p.alt) + '" width="900" height="900" fetchpriority="high"></div>' +
        '<div class="pdp-info">' +
          '<p class="product-cat">' + esc(p.category) + '</p>' +
          '<h1>' + esc(p.name) + '</h1>' +
          '<p class="pdp-price">' + money(p.price) + '</p>' +
          '<p class="pdp-desc">' + esc(p.desc) + '</p>' +
          '<div class="qty-row">' +
            '<label for="qty">Say</label>' +
            '<div class="qty"><button type="button" data-q="-1" aria-label="Azalt">−</button><input id="qty" type="number" min="1" max="10" value="1" inputmode="numeric"><button type="button" data-q="1" aria-label="Artır">+</button></div>' +
          '</div>' +
          '<button type="button" class="btn btn-block" id="add-to-cart">Səbətə əlavə et</button>' +
          '<p class="added-note" id="added-note" role="status" aria-live="polite"></p>' +
          '<ul class="pdp-features">' + p.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + '</ul>' +
          '<ul class="pdp-perks"><li>Bakı daxili pulsuz çatdırılma</li><li>Qapıda nağd və ya kartla ödəniş</li><li>14 gün ərzində qaytarma</li></ul>' +
          '<a href="https://wa.me/994504359705?text=' + encodeURIComponent("Salam, " + p.name + " haqqında sualım var.") + '" class="btn btn-contact btn-block" target="_blank" rel="noopener" data-track="contact_click" data-label="product">Bizimlə əlaqə</a>' +
        '</div>' +
      '</div>';

    var related = PRODUCTS.filter(function (x) { return x.id !== p.id; }).slice(0, 4);
    var rel = $("#related-grid"); if (rel) rel.innerHTML = related.map(productCard).join("");

    var qty = $("#qty");
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-q]"); if (!b) return;
      qty.value = Math.max(1, Math.min(10, (parseInt(qty.value, 10) || 1) + parseInt(b.getAttribute("data-q"), 10)));
    });
    $("#add-to-cart").addEventListener("click", function () {
      var n = Math.max(1, Math.min(10, parseInt(qty.value, 10) || 1));
      addToCart(p.id, n);
      trackEcom("add_to_cart", [itemFor(p, n)]);
      $("#added-note").innerHTML = "✓ Səbətə əlavə olundu. <a href=\"cart.html\">Səbətə keç →</a>";
    });

    trackEcom("view_item", [itemFor(p, 1)]);
  };

  // ---------- Səbət ----------
  pages.cart = function () {
    var root = $("#cart-root");
    function render() {
      var lines = cartLines();
      if (!lines.length) {
        root.innerHTML = '<div class="empty"><h1>Səbətiniz boşdur</h1><p>Kolleksiyaya baxın və bəyəndiyiniz məhsulu əlavə edin.</p><a class="btn" href="index.html#magaza">Mağazaya keç</a></div>';
        return;
      }
      var total = cartTotal(lines);
      root.innerHTML =
        '<h1>Səbət</h1>' +
        '<div class="cart-grid">' +
          '<ul class="cart-lines">' + lines.map(function (l) {
            return '<li class="cart-line" data-id="' + esc(l.p.id) + '">' +
              '<a href="product.html?id=' + encodeURIComponent(l.p.id) + '" class="cart-thumb"><img src="' + imgUrl(l.p.img, 200, 200) + '" alt="' + esc(l.p.alt) + '" width="200" height="200"></a>' +
              '<div class="cart-meta"><a href="product.html?id=' + encodeURIComponent(l.p.id) + '"><strong>' + esc(l.p.name) + '</strong></a><span>' + money(l.p.price) + '</span>' +
                '<div class="qty qty-sm"><button type="button" data-act="dec" aria-label="Azalt">−</button><span>' + l.qty + '</span><button type="button" data-act="inc" aria-label="Artır">+</button></div>' +
              '</div>' +
              '<div class="cart-sum"><strong>' + money(l.sum) + '</strong><button type="button" class="link-btn" data-act="del">Sil</button></div>' +
            '</li>';
          }).join("") + '</ul>' +
          '<aside class="summary"><h2>Sifariş xülasəsi</h2>' +
            '<p><span>Məhsullar</span><span>' + money(total) + '</span></p>' +
            '<p><span>Çatdırılma (Bakı)</span><span>Pulsuz</span></p>' +
            '<p class="summary-total"><span>Cəmi</span><span>' + money(total) + '</span></p>' +
            '<a href="checkout.html" class="btn btn-block">Sifarişi rəsmiləşdir</a>' +
            '<a href="index.html#magaza" class="link-btn center">Alış-verişə davam et</a>' +
          '</aside>' +
        '</div>';
    }
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b) return;
      var id = b.closest(".cart-line").getAttribute("data-id");
      var cart = getCart();
      cart.forEach(function (l) {
        if (l.id !== id) return;
        if (b.getAttribute("data-act") === "inc") l.qty = Math.min(10, l.qty + 1);
        if (b.getAttribute("data-act") === "dec") l.qty = l.qty - 1;
        if (b.getAttribute("data-act") === "del") l.qty = 0;
      });
      setCart(cart.filter(function (l) { return l.qty > 0; }));
      render();
    });
    render();
    var lines = cartLines();
    if (lines.length) trackEcom("view_cart", lines.map(function (l) { return itemFor(l.p, l.qty); }));
  };

  // ---------- Sifarişi rəsmiləşdirmə ----------
  pages.checkout = function () {
    var lines = cartLines();
    var root = $("#checkout-root");
    if (!lines.length) {
      root.innerHTML = '<div class="empty"><h1>Səbətiniz boşdur</h1><p>Sifariş vermək üçün əvvəlcə məhsul əlavə edin.</p><a class="btn" href="index.html#magaza">Mağazaya keç</a></div>';
      return;
    }
    var total = cartTotal(lines);
    $("#checkout-summary").innerHTML =
      '<h2>Sifarişiniz</h2>' +
      lines.map(function (l) { return '<p><span>' + esc(l.p.name) + ' × ' + l.qty + '</span><span>' + money(l.sum) + '</span></p>'; }).join("") +
      '<p><span>Çatdırılma (Bakı)</span><span>Pulsuz</span></p>' +
      '<p class="summary-total"><span>Cəmi</span><span>' + money(total) + '</span></p>';

    var items = lines.map(function (l) { return itemFor(l.p, l.qty); });
    trackEcom("begin_checkout", items);

    var form = $("#checkout-form"), status = $("#checkout-status"), btn = $("#checkout-submit");
    function setStatus(msg, type) { status.textContent = msg; status.className = "form-status" + (type ? " is-" + type : ""); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      if (d.get("website")) return; // honeypot
      var name = String(d.get("name") || "").trim();
      var phone = String(d.get("phone") || "").replace(/[^\d+]/g, "");
      var address = String(d.get("address") || "").trim();
      var note = String(d.get("note") || "").trim();
      if (name.length < 2) { setStatus("Zəhmət olmasa adınızı yazın.", "error"); form.name.focus(); return; }
      if (phone.replace("+", "").length < 9 || phone.length > 20) { setStatus("Telefon nömrəsini düzgün yazın, məsələn +994 50 123 45 67.", "error"); form.phone.focus(); return; }
      if (address.length < 5) { setStatus("Çatdırılma ünvanını yazın.", "error"); form.address.focus(); return; }
      if (!cfg.SUPABASE_URL || cfg.SUPABASE_URL.indexOf("YOUR-PROJECT") !== -1) { setStatus("Sifariş bazası qoşulmayıb (js/config.js).", "error"); return; }

      var orderId = "VL-" + Date.now().toString(36).toUpperCase().slice(-6);
      var count = lines.reduce(function (s, l) { return s + l.qty; }, 0);
      var details = lines.map(function (l) { return l.p.name + " × " + l.qty + " = " + money(l.sum); }).join("; ");
      var utm = {};
      try { ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) { utm[k] = sessionStorage.getItem(k); }); } catch (err) {}

      var row = {
        name: name, phone: phone,
        product: ("Sifariş " + orderId + ": " + count + " məhsul, " + money(total)).slice(0, 100),
        message: ("Ünvan: " + address + " | " + details + (note ? " | Qeyd: " + note : "")).slice(0, 1000),
        source_page: "/checkout",
        utm_source: utm.utm_source || null, utm_medium: utm.utm_medium || null, utm_campaign: utm.utm_campaign || null
      };

      btn.disabled = true; setStatus("Sifariş göndərilir…");
      fetch(cfg.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/" + (cfg.LEADS_TABLE || "leads"), {
        method: "POST",
        headers: { "apikey": cfg.SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json", "Prefer": "return=minimal" },
        body: JSON.stringify(row)
      }).then(function (res) {
        if (!res.ok) return res.text().then(function (t) { throw new Error(res.status + " " + t); });
        // Sifariş yadda saxlanıldı → təşəkkür səhifəsində "purchase" hadisəsi göndəriləcək
        save("velora_last_order", { id: orderId, total: total, items: items, tracked: false });
        setCart([]);
        window.location.href = "thank-you.html?order=" + encodeURIComponent(orderId);
      }).catch(function (err) {
        console.error("Sifariş xətası:", err);
        setStatus("Sifariş göndərilmədi. Bir az sonra yenidən cəhd edin və ya WhatsApp-a yazın.", "error");
        btn.disabled = false;
      });
    });
  };

  // ---------- Təşəkkür səhifəsi ----------
  pages.thanks = function () {
    var order = load("velora_last_order", null);
    var root = $("#thanks-root");
    if (!order || order.id !== param("order")) {
      root.innerHTML = '<div class="empty"><h1>Sifariş tapılmadı</h1><p>Sifariş məlumatı bu brauzerdə yoxdur.</p><a class="btn" href="index.html#magaza">Mağazaya keç</a></div>';
      return;
    }
    $("#order-id").textContent = order.id;
    $("#order-total").textContent = money(order.total);
    $("#order-items").innerHTML = order.items.map(function (it) { return "<li>" + esc(it.item_name) + " × " + it.quantity + "</li>"; }).join("");
    // Purchase yalnız bir dəfə göndərilir (səhifə yenilənəndə təkrarlanmır)
    if (!order.tracked) {
      trackEcom("purchase", order.items, { transaction_id: order.id, shipping: 0 });
      order.tracked = true;
      save("velora_last_order", order);
    }
  };

  // ---------- başlanğıc ----------
  updateBadge();
  var page = document.body.getAttribute("data-page");
  if (pages[page]) pages[page]();
})();
