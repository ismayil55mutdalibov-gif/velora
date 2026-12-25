# Velora — landing page

Bir səhifəlik e-commerce landing page: HTML + CSS + JavaScript (framework yoxdur).
Sifariş forması Supabase-ə yazılır, sayt Vercel-də yayımlanır.
Kod SEO və Google Tag Manager-i sonradan qoşmaq üçün hazır qurulub.

## Fayllar

```
index.html          Əsas səhifə (meta teqlər, GTM yerləri, JSON-LD burada)
404.html            Tapılmayan səhifə
css/style.css       Dizayn (rənglər :root-da)
js/config.js        Supabase açarları və debug ayarı
js/main.js          Menyu, forma, dataLayer hadisələri
img/                İkonlar, favicon, og-image.png (paylaşım şəkli)
robots.txt          Axtarış botları üçün
sitemap.xml         Sayt xəritəsi
supabase/schema.sql leads cədvəli + RLS
```

## Bu gün: saytı işə salmaq

### 1. Supabase
1. supabase.com → yeni layihə açın.
2. **SQL Editor** → `supabase/schema.sql` faylının məzmununu yapışdırın → **Run**.
   Bu, `leads` cədvəlini yaradır, RLS-i açır və ziyarətçiyə yalnız əlavə etmək icazəsi verir.
3. **Project Settings → API**-dən **Project URL** və **publishable (anon) key**-i götürün.
4. `js/config.js`-də `SUPABASE_URL` və `SUPABASE_PUBLISHABLE_KEY`-i doldurun.
   ⚠️ `service_role` / `secret` açarını heç vaxt yazmayın.

### 2. Lokal yoxlama
Qovluqda: `python3 -m http.server 8000` → brauzerdə `http://localhost:8000`.
Formanı doldurun → Supabase **Table Editor → leads**-də sətir görünməlidir.

### 3. GitHub → Vercel
1. GitHub-da yeni repozitoriya açın, bütün faylları yükləyin.
2. vercel.com → **Add New → Project** → repozitoriyanı seçin.
   Framework: **Other**, Build Command boş qalır → **Deploy**.
3. Hər `git push`-dan sonra Vercel saytı avtomatik yeniləyir.

### 4. Paylaşmazdan əvvəl
- [ ] Telefonda bütün bölmələrə baxın
- [ ] WhatsApp, zəng, menyu düymələri işləyir (nömrə: +994 50 435 97 05)
- [ ] Test müraciəti Supabase-ə düşür
- [ ] **Rəylər** nümunədir və saytda "Nümunə rəy" kimi qeyd olunub. Real rəy olanda nişanı və qeydi silin
- [ ] Məhsul adları və qiymətlər realdır

### Şəkillər haqqında
Məhsul şəkilləri Unsplash-dan götürülüb (pulsuz lisenziya, kommersiya istifadəsi olar):
çanta — Farah Samy, saat və cüzdan — Oliur, eynək — Tim Kuhn.
Şəkillər birbaşa Unsplash serverindən yüklənir; açılmasa, avtomatik `img/` qovluğundakı ikon göstərilir.
Öz məhsul şəkilləriniz olanda onları `img/` qovluğuna qoyun və `index.html`-də `src="..."` ünvanını dəyişin
(məs. `src="img/canta.jpg"`). Şəkilləri 600×600 ölçüdə, `.webp` və ya `.jpg` formatında saxlamaq sürət üçün yaxşıdır.
- [ ] PageSpeed Insights ilə sürəti yoxlayın

---

## Gələn dərs üçün artıq hazır olanlar

### SEO
- Bir `<h1>`, ardıcıl `<h2>/<h3>` strukturu, semantik teqlər (`header`, `main`, `section`, `footer`)
- `title`, `meta description`, `canonical`, Open Graph, Twitter card
- Bütün şəkillərdə `alt`, `width/height`, `loading="lazy"`
- JSON-LD (`OnlineStore`) — FAQ və Product schema əlavə etmək asandır
- `robots.txt`, `sitemap.xml`, `404.html`
- Framework yoxdur → sürətli yüklənmə

**Domen qoşanda** `https://velora-self-eta.vercel.app` ünvanını (hazırda yazılıb) bu yerlərdə dəyişin:
`index.html` (canonical, og:url, og:image, JSON-LD), `robots.txt`, `sitemap.xml`.

### Google Tag Manager
1. `index.html`-də iki GTM blokunu commentdən çıxarın (biri `<head>`, biri `<body>` başında).
2. `GTM-XXXXXXX` yerinə öz konteyner ID-nizi yazın.

Sayt artıq bu hadisələri `dataLayer`-ə göndərir — GTM-də **Trigger → Custom Event** ilə tutulur:

| event | Nə vaxt | Parametrlər |
|---|---|---|
| `cta_click` | "Sifariş et" düymələri | `label` (header, hero_primary) |
| `nav_click` | Menyu linkləri | `label` |
| `product_click` | Məhsul kartında "Sifariş et" | `product` |
| `whatsapp_click` | WhatsApp linkləri | `label` (hero, floating, …) |
| `phone_click` | Telefon linkləri | `label` |
| `social_click` | Instagram | `label` |
| `faq_open` | FAQ sualı açılanda | `label` |
| `form_start` | Formaya ilk dəfə yazanda | `form_id` |
| `generate_lead` | Müraciət uğurla göndəriləndə (**konversiya**) | `form_id`, `product` |
| `form_error` | Xəta | `error_type` |

Test: `js/config.js`-də `DEBUG_EVENTS: true` olanda hər hadisə brauzer konsolunda görünür.
Konsoldan əl ilə də yoxlamaq olar: `veloraTrack('test_event', {label: 'x'})`.
GTM-in **Preview** rejimində (Tag Assistant) eyni hadisələr görünəcək.

URL-də `?utm_source=instagram&utm_campaign=yanvar` olarsa, bu dəyərlər müraciətlə birlikdə Supabase-də saxlanılır.

Yeni düymə əlavə edəndə izləmək üçün sadəcə `data-track="hadise_adi"` və istəsəniz `data-label="..."` yazın — JavaScript-ə toxunmaq lazım deyil.

---

## Mağaza versiyası (çoxsəhifəli)

| Səhifə | Fayl |
|---|---|
| Ana səhifə + bütün məhsullar | `index.html` |
| Məhsul səhifəsi | `product.html?id=...` |
| Səbət | `cart.html` |
| Sifarişi rəsmiləşdirmə | `checkout.html` |
| Təşəkkür | `thank-you.html` |

Məhsullar `js/products.js`-dədir, mağaza məntiqi `js/store.js`-də. Səbət brauzerdə saxlanılır.
Sifarişlər Supabase-in `leads` cədvəlinə yazılır (`source_page = /checkout`).

### E-commerce hadisələri (dataLayer → GTM)

| dataLayer event | Nə vaxt | Meta Pixel |
|---|---|---|
| `view_item` | Məhsul səhifəsi açılanda | ViewContent |
| `add_to_cart` | "Səbətə əlavə et" | AddToCart |
| `view_cart` | Səbət açılanda | — |
| `begin_checkout` | Sifariş səhifəsi açılanda | InitiateCheckout |
| `purchase` | Sifariş təsdiqləndikdən sonra, təşəkkür səhifəsində (bir dəfə) | Purchase |

Hər hadisədə `ecommerce.value` (AZN), `ecommerce.currency` və `ecommerce.items` var.
