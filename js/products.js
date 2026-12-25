// ============================================================
// Velora — məhsul kataloqu
// Yeni məhsul əlavə etmək üçün bu siyahıya bir obyekt əlavə edin.
//   id    — URL-də görünən ad (məs. product.html?id=deri-el-cantasi)
//   img   — Unsplash şəkil ID-si (images.unsplash.com/<img>)
//   price — qiymət, manatla (nümunə qiymətlərdir)
// ============================================================
window.VELORA_PRODUCTS = [
  {
    id: "deri-el-cantasi",
    name: "Dəri əl çantası",
    category: "Çantalar",
    price: 149,
    img: "photo-1612902456551-333ac5afa26e",
    alt: "Qəhvəyi təbii dəri əl çantası",
    short: "Təbii dəri, gündəlik və iş üçün.",
    desc: "Yumşaq təbii dəridən hazırlanmış, gün boyu rahat daşınan əl çantası. İçərisində telefon, açar və sənədlər üçün ayrıca bölmələr var.",
    features: ["Təbii dəri", "2 daxili bölmə + fermuarlı cib", "Ölçü: 32 × 24 × 12 sm", "Rəng: qəhvəyi"]
  },
  {
    id: "minimalist-qol-saati",
    name: "Minimalist qol saatı",
    category: "Saatlar",
    price: 119,
    img: "photo-1561634370-e284d2c11cf8",
    alt: "Qara siferblatlı, dəri qayışlı minimalist qol saatı",
    short: "Paslanmayan polad korpus, dəri qayış.",
    desc: "Sadə qara siferblat və təbii dəri qayış — həm iş görüşünə, həm gündəlik geyimə uyğundur.",
    features: ["Paslanmayan polad korpus", "Diametr: 40 mm", "Suya davamlı (3 ATM)", "Dəri qayış, dəyişdirilə bilir"]
  },
  {
    id: "nazik-deri-cuzdan",
    name: "Nazik dəri cüzdan",
    category: "Aksesuarlar",
    price: 49,
    img: "photo-1612023395494-1c4050b68647",
    alt: "Qara dəri qatlanan cüzdan",
    short: "Kart və pul bölmələri, cibdə yer tutmur.",
    desc: "Qatlanan klassik dizayn: 6 kart yeri və pul bölməsi. Nazik olduğu üçün şalvar cibində belə rahatdır.",
    features: ["Təbii dəri", "6 kart yeri", "Pul bölməsi", "Rəng: qara"]
  },
  {
    id: "gun-eyneyi",
    name: "Gün eynəyi",
    category: "Aksesuarlar",
    price: 69,
    img: "photo-1713036629576-96763bbef4c3",
    alt: "Qara çərçivəli gün eynəyi",
    short: "UV400 qoruma, qutu ilə birlikdə.",
    desc: "Klassik qara çərçivə və UV400 qoruması olan linzalar. Sərt qoruyucu qutu və təmizləyici parça ilə gəlir.",
    features: ["UV400 qoruma", "Yüngül çərçivə", "Qoruyucu qutu daxildir", "Uniseks"]
  },
  {
    id: "deri-kemer",
    name: "Dəri kəmər",
    category: "Aksesuarlar",
    price: 39,
    img: "photo-1666723043169-22e29545675c",
    alt: "Qəhvəyi dəri kəmər",
    short: "Metal toqqa, klassik qəhvəyi.",
    desc: "Qalın təbii dəridən kəmər, möhkəm metal toqqa ilə. Cins şalvara da, klassik geyimə də yaraşır.",
    features: ["Təbii dəri", "Eni: 3,5 sm", "Ölçülər: 90–120 sm", "Metal toqqa"]
  },
  {
    id: "deri-bel-cantasi",
    name: "Dəri bel çantası",
    category: "Çantalar",
    price: 189,
    img: "photo-1622560480605-d83c853bc5c3",
    alt: "Qəhvəyi dəri bel çantası (rükzak)",
    short: "Noutbuk bölməsi, şəhər üçün ideal.",
    desc: "Gündəlik şəhər həyatı üçün dəri rükzak: 14 düymlük noutbuk bölməsi, ön cib və yumşaq çiyin qayışları.",
    features: ["Təbii dəri", "14\" noutbuk bölməsi", "Tənzimlənən qayışlar", "Həcm: 18 litr"]
  },
  {
    id: "qizili-qolbaq",
    name: "Qızılı qolbaq",
    category: "Aksesuarlar",
    price: 59,
    img: "photo-1602527418456-8b5cd2c7a4c2",
    alt: "Qızılı zəncirli qolbaq",
    short: "Zərif zəncir, hədiyyə qutusunda.",
    desc: "Qızılı örtüklü zərif zəncir qolbaq. Hədiyyə qutusunda göndərilir — ad günü və bayramlar üçün yaxşı seçimdir.",
    features: ["Qızılı örtük", "Uzunluq: 18 sm + 3 sm uzadıcı", "Hipoallergen", "Hədiyyə qutusu"]
  },
  {
    id: "deri-portfel",
    name: "Dəri portfel",
    category: "Çantalar",
    price: 169,
    img: "photo-1473188588951-666fce8e7c68",
    alt: "Qəhvəyi dəri portfel çanta",
    short: "Klassik portfel, çiyin qayışı ilə.",
    desc: "İş və universitet üçün klassik dəri portfel. Sənədlər, planşet və gündəlik əşyalar üçün geniş daxili bölmə.",
    features: ["Təbii dəri", "Çıxarıla bilən çiyin qayışı", "Planşet bölməsi", "Ölçü: 38 × 28 × 10 sm"]
  }
];
