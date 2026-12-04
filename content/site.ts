export const site = {
  name: "DanceHubTr",

  hero: {
    lead: "Sahnede ne varsa, hepsi burada.",
    body: "DanceHub; dansın disipliniyle teknolojinin şeffaflığını aynı sahnede buluşturuyor. Burası; binlerce saatlik emeğin, sahnedeki en güçlü anların ve hak edilmiş başarıların kalıcı adresi. Yarışma takvimleri, açık ve doğrulanabilir jüri puanları, her detayıyla performansı öne çıkaran galeriler ve çok daha fazlası için geri sayım başladı."
  },

  cta: {
    // SS2: hero'da "Yarışmalar" üstte, "Sonuç yükle" altta
    competitions: { label: "Yarışmalar", href: "/#yarismalar" },
    upload: { label: "Sonuç yükle", href: "/yukle" },
    // SS1: header'daki buton artık üye girişi
    login: { label: "Üye girişi", href: "/giris" }
  },

  // Turuncu blok içindeki iki kart
  pillars: [
    {
      title: "Yarışma Takvimi",
      body: "Tüm sezonun etkinliklerini keşfet, tarih veya şehre göre filtrele.",
      href: "/#yarismalar"
    },
    {
      title: "Resmî Sonuç Arşivi",
      body: "Geçmiş tüm yarışmaların sonuçlarına ve puan detaylarına anında ulaş.",
      href: "/sonuclar"
    }
  ],

  features: [
    {
      title: "Yarışma Takvimi",
      // SS5
      body: "Ulusal ve uluslararası yarışmalar; tarih, şehir ve disiplin bazında filtrelenebilir liste."
    },
    {
      title: "Resmî Sonuçlar",
      // SS6
      body: "Masa Hakemi: Karmaşık hesaplara son; yarışma bittiği an sonuçları saniyeler içinde yüklenir."
    },
    {
      title: "Foto & Video Galeri",
      body: "Performanslara özel görsel ve video arşivi. Kişisel aidiyetler arka planda kalır; galeri tamamen koreografi ve sahne sanatı üzerine kuruludur."
    }
  ],

  who: [
    { role: "Seyirci", desc: "Favori koreografini seç; sonuçları ve puanları anında takip et." },
    { role: "Kulüpler / Şirketler", desc: "Organizasyonunu tek ekrandan yönet, sonuçlarını güvenle paylaş." },
    { role: "Masa Hakemi", desc: "Karmaşık hesaplara son; yarışma bittiği an sonuçları saniyeler içinde yükle." },
    { role: "Jüri", desc: "Oylarınız güvence altında; tamamen şeffaf ve adil bir değerlendirme süreci." }
  ],

  // Hero'daki "Yaklaşan etkinlik" bloğu — şu anki etkinlik.
  // Müşteri isteği (2 Aralık 2026): bu blok artık yalnızca "yaklaşan
  // etkinlikler" yazmıyor, METAMORFOZ 2027'yi gösteriyor ve tıklanınca
  // "Yarışmalar" bölümüne gidiyor.
  nextEvent: {
    label: "Yaklaşan etkinlik",
    name: "METAMORFOZ 2027",
    eps: "EPS 6",
    date: "22-25 Ocak 2027",
    city: "Bursa",
    href: "/#yarismalar"
  },

  // Sonuçlar bölümünde yarışma seçici (SS4)
  // Müşteri isteği (4 Aralık 2026): kartlara tıklayınca bir şey açılmalı ->
  // her kart resmî sonuç arşivine (/sonuclar) gider. Bir etkinliğin sonucu
  // yayınlandığında href: "/sonuclar?e=<slug>" yapılabilir.
  competitions: [
    // Yaklaşan etkinlik: METAMORFOZ 2027 (EPS 6). Sonuçlar yayınlanana kadar
    // veritabanında results_published=false kalır.
    { name: "METAMORFOZ DANCE COMPETITION", eps: "EPS 6", date: "22-25 Ocak 2027", city: "Bursa", live: true, href: "/sonuclar" },
    { name: "METAMORFOZ DANCE COMPETITION", eps: "EPS 5", date: "14 Şubat 2026", city: "İstanbul", live: false, href: "/sonuclar" },
    { name: "LOZENGE DANCE COMPETITION", eps: "EPS 4", date: "21 Aralık 2025", city: "İstanbul", live: false, href: "/sonuclar" },
    { name: "METAMORFOZ DANCE COMPETITION", eps: "EPS 4", date: "05 Kasım 2025", city: "İstanbul", live: false, href: "/sonuclar" },
    { name: "LOZENGE DANCE COMPETITION", eps: "EPS 3", date: "18 Eylül 2025", city: "İstanbul", live: false, href: "/sonuclar" }
  ],

  // Galeri bölümü (SS9) — SS7: kutucuklar organizasyonları gösterir
  gallery: {
    title: "Sahnelerden kareler",
    body: "Fotoğraf ve video, performansa bağlı olarak yüklenir. Dansçının kimliği gizli kalır; galeri koreografi üzerinden kurulur.",
    // En yeni organizasyon en üstte — yeni organizasyon eklerken en başa koy
    events: ["Metamorfoz 2026", "Lozenge 2026", "Metamorfoz 2025", "Lozenge 2025"]
  },

  // Erken erişim / bekleme listesi (CTA)
  waitlist: {
    title: "Erken Erişim İçin Sınırlı Sayılı Günler.",
    body: "Kapılar açıldığı an içeride olmak ve bu devrimin bir parçası kalmak istiyorsan, ilk haberi alanlardan ol.",
    placeholder: "E-posta adresini yaz, açılışta ilk sen haberdar ol",
    button: "Bize E-posta Gönder",
    email: "iletisim@dancehubtr.com"
  },

  footer: "© 2026 DanceHubTR · Powered by IS Group",

  contact: "iletisim@dancehubtr.com"
}
