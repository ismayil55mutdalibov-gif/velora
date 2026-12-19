// ============================================================
// Velora — əsas skript
//  1) Analitika hadisələri (dataLayer) — GTM üçün hazır
//  2) Mobil menyu
//  3) Sifariş forması → Supabase
// ============================================================
(function () {
  "use strict";

  var cfg = window.VELORA_CONFIG || {};
  window.dataLayer = window.dataLayer || [];

  // ---------- 1. ANALİTİKA ----------
  // Bütün hadisələr bu funksiyadan keçir. GTM-də "Custom Event"
  // trigger-i ilə event adlarını tutmaq kifayətdir.
  function track(eventName, params) {
    var payload = Object.assign({ event: eventName }, params || {});
    window.dataLayer.push(payload);
    if (cfg.DEBUG_EVENTS) console.log("[dataLayer]", payload);
  }
  window.veloraTrack = track; // konsoldan test üçün

  // UTM parametrlərini yadda saxla (reklam/kampaniya mənbəyi üçün)
  var utm = {};
  try {
    var qs = new URLSearchParams(window.location.search);
    ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) {
      var v = qs.get(k);
      if (v) sessionStorage.setItem(k, v);
      utm[k] = v || sessionStorage.getItem(k) || null;
    });
  } catch (e) { /* sessionStorage bloklana bilər — problem deyil */ }

  // data-track atributu olan istənilən elementə klik → dataLayer
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-track]");
    if (!el || el.tagName === "DETAILS") return;
    track(el.getAttribute("data-track"), {
      label: el.getAttribute("data-label") || null,
      product: el.getAttribute("data-product") || null,
      link_url: el.getAttribute("href") || null
    });
  });

  // FAQ açılması
  document.querySelectorAll("details[data-track]").forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) track("faq_open", { label: d.getAttribute("data-label") });
    });
  });

  // Məhsul kartındakı "Sifariş et" → formada məhsulu avtomatik seç
  document.querySelectorAll("[data-product]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var select = document.getElementById("f-product");
      if (select) select.value = btn.getAttribute("data-product");
    });
  });

  // ---------- 2. MOBİL MENYU ----------
  var toggle = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- 3. SİFARİŞ FORMASI ----------
  var form = document.getElementById("lead-form");
  var statusEl = document.getElementById("form-status");
  var submitBtn = document.getElementById("lead-submit");
  if (!form) return;

  var started = false;
  form.addEventListener("input", function () {
    if (!started) { started = true; track("form_start", { form_id: "lead-form" }); }
  });

  function setStatus(msg, type) {
    statusEl.textContent = msg;
    statusEl.className = "form-status" + (type ? " is-" + type : "");
  }

  function normalizePhone(raw) {
    return raw.replace(/[^\d+]/g, "");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var data = new FormData(form);
    if (data.get("website")) return; // honeypot doludursa — bot

    var name = String(data.get("name") || "").trim();
    var phone = normalizePhone(String(data.get("phone") || ""));
    var product = String(data.get("product") || "").trim();
    var message = String(data.get("message") || "").trim();

    if (name.length < 2) { setStatus("Zəhmət olmasa adınızı yazın.", "error"); form.name.focus(); return; }
    if (phone.replace("+", "").length < 9 || phone.length > 20) {
      setStatus("Telefon nömrəsini düzgün yazın, məsələn +994 50 123 45 67.", "error");
      form.phone.focus(); return;
    }

    if (!cfg.SUPABASE_URL || cfg.SUPABASE_URL.indexOf("YOUR-PROJECT") !== -1) {
      setStatus("Forma hələ bazaya qoşulmayıb: js/config.js faylında Supabase açarlarını yazın.", "error");
      track("form_error", { form_id: "lead-form", error_type: "not_configured" });
      return;
    }

    submitBtn.disabled = true;
    setStatus("Göndərilir…");

    var row = {
      name: name,
      phone: phone,
      product: product || null,
      message: message || null,
      source_page: window.location.pathname,
      utm_source: utm.utm_source || null,
      utm_medium: utm.utm_medium || null,
      utm_campaign: utm.utm_campaign || null
    };

    // Supabase REST API — kitabxana lazım deyil.
    // "Prefer: return=minimal" → cavabda sətri geri istəmirik,
    // ona görə ziyarətçiyə SELECT icazəsi vermək lazım olmur.
    fetch(cfg.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/" + (cfg.LEADS_TABLE || "leads"), {
      method: "POST",
      headers: {
        "apikey": cfg.SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(row)
    })
      .then(function (res) {
        if (!res.ok) return res.text().then(function (t) { throw new Error(res.status + " " + t); });
        form.reset();
        started = false;
        setStatus("Təşəkkürlər! Müraciətiniz qəbul olundu, tezliklə zəng edəcəyik.", "success");
        // GA4-ün tövsiyə etdiyi hadisə adı — GTM-də konversiya kimi istifadə olunacaq
        track("generate_lead", { form_id: "lead-form", product: product || null });
      })
      .catch(function (err) {
        console.error("Forma xətası:", err);
        setStatus("Xəta baş verdi. Bir az sonra yenidən cəhd edin və ya WhatsApp-a yazın.", "error");
        track("form_error", { form_id: "lead-form", error_type: "request_failed" });
      })
      .finally(function () { submitBtn.disabled = false; });
  });
})();
