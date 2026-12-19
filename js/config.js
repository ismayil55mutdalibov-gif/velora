// ============================================================
// Velora — sayt ayarları
// Supabase layihəsini açandan sonra bu iki dəyəri doldurun:
//   Supabase → Project Settings → API (və ya API Keys)
//
// YALNIZ Project URL və publishable (anon) açarı yazın.
// service_role və ya secret açarı HEÇ VAXT bura yazmayın —
// bu fayl brauzerdə hər kəsə görünür.
// ============================================================
window.VELORA_CONFIG = {
  SUPABASE_URL: "https://fcsyjadvdpbcapesaydy.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_17UwdP6u1WYLUExKgW0RQQ_kBQuSTzH",
  LEADS_TABLE: "leads",

  // true olanda hər dataLayer hadisəsi brauzer konsolunda görünür.
  // GTM testində faydalıdır; sayt hazır olanda false edin.
  DEBUG_EVENTS: true
};
