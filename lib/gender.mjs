/**
 * Form + cinsiyet (F / M) tespiti — TEK kaynak.
 *
 * METAM4 kategorileri cinsiyete göre ayrıdır; kodlar kategori başlığı
 * ("... SOLO KADIN ...") ve yarışma adındaki kısaltmalardan okunur:
 *
 *   Solo / Grup / Formasyon : "KADIN" -> F, "ERKEK" -> M
 *   Duo                     : "KK" -> F-F, "EK/EE" -> M-M, "K/E" -> F-M
 *
 * Kayıt formunun cinsiyet alanı da aynı kodu (F / M) yazar; böylece
 * formdan gelen veri ile METAM4'ten gelen veri aynı alanda birleşir.
 *
 * Bu dosya hem TypeScript tarafında (taksonomi, arayüz) hem de saf Node
 * tarafında (METAM4 ayrıştırıcı) kullanılır; bu yüzden .mjs olarak duruyor.
 */

/** Türkçe büyük harf + aksan temizleme. */
export function normText(s) {
  return (s ?? "")
    .toLocaleUpperCase("tr-TR")
    .replace(/İ/g, "I")
    .replace(/[ÇĞÖŞÜ]/g, (c) => ({ Ç: "C", Ğ: "G", Ö: "O", Ş: "S", Ü: "U" })[c] ?? c)
    .replace(/[^A-Z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

/** Cinsiyet kodları -> ekranda görünen etiketler. */
export const GENDER_LABEL = {
  F: "Kadın - F",
  M: "Erkek - M",
  FF: "F-F",
  MM: "M-M",
  FM: "F-M"
}

/**
 * Kod -> ekran etiketi. Bilinmeyen/boş kod için null.
 * @param {string|null|undefined} code
 * @returns {string|null}
 */
export function genderLabel(code) {
  if (!code) return null
  const key = String(code).toUpperCase()
  return GENDER_LABEL[key] ?? null
}

/**
 * Form tespiti: önce METAM4'ın kategori başlığı, sonra yarışma adı.
 * Sıra önemlidir: PRODUCTION -> FORMATION -> GROUP -> DUO -> SOLO.
 * ("SO" (Solo Open), "S.KADIN" / "S.ERKEK" METAM4'ın kısa kodlarıdır.)
 *
 * @param {string|null|undefined} title  kategori başlığı
 * @param {string|null|undefined} name   yarışma adı
 * @returns {"solo"|"duo"|"group"|"formation"|"production"|null}
 */
export function guessFormCode(title, name) {
  const sources = [normText(title), normText(name)]
  for (const src of sources) {
    if (/\b(PRODUCTION|PROD|PRODUKSIYON)\b/.test(src)) return "production"
    if (/\b(FRM|FORMATION|FORMANSYON|FR|BT)\b/.test(src)) return "formation"
    if (/\b(GRUP|GROUP|GR|KT)\b/.test(src)) return "group"
    if (/\b(DUO|COUPLE|DO|KK)\b/.test(src)) return "duo"
    if (/\b(SOLO|SOLIST|SO|S KADIN|S EREK|K SOLO)\b/.test(src)) return "solo"
  }
  return null
}

/**
 * Cinsiyet kodu çıkarır.
 * @param {string|null|undefined} title  kategori başlığı
 * @param {string|null|undefined} name   yarışma adı
 * @param {boolean} isDuo               duo kategorisi mi
 * @returns {"F"|"M"|"FF"|"MM"|"FM"|null}
 */
export function detectGenderCode(title, name, isDuo) {
  const t = normText(title)
  const n = normText(name)

  // SIRA ÖNEMLİ: önce kategori başlığı, sonra yarışma adı.
  // ("SOLO ERKEK" başlıklı kategorinin yarışma adında "S.KADIN" yazıyor;
  //  başlık önce gelmezse kategori yanlışlıkla "Kadın" dalına düşer.)
  if (isDuo) {
    if (/(^|[^A-Z])KK([^A-Z]|$)/.test(t)) return "FF"
    if (/(^| )EK EE( |$)/.test(t)) return "MM"
    if (/(^| )K EK( |$)/.test(t)) return "FM"
    if (/(^|[^A-Z])KK([^A-Z]|$)/.test(n)) return "FF"
    if (/(^| )EK EE( |$)/.test(n)) return "MM"
    if (/(^| )K EK( |$)/.test(n)) return "FM"
    return null
  }

  if (/\bKADIN\b/.test(t)) return "F"
  if (/\bERKEK\b/.test(t)) return "M"
  if (/\bKADIN\b/.test(n)) return "F"
  if (/\bERKEK\b/.test(n)) return "M"
  return null
}

/**
 * Kategori düzeyinde cinsiyet kodu — tek doğru kural.
 *
 * Grup / Formasyon / Production için cinsiyet YALNIZCA kategori başlığından
 * okunur: yarışma adındaki "S.KADIN / S.ERKEK" kodu solo varyantına aittir,
 * formasyonun cinsiyetini belirtmez.
 *
 * @param {string|null|undefined} title  kategori başlığı
 * @param {string|null|undefined} name   yarışma adı
 * @param {string|null|undefined} form   guessFormCode() sonucu
 * @returns {"F"|"M"|"FF"|"MM"|"FM"|null}
 */
export function categoryGenderCode(title, name, form) {
  if (form === "group" || form === "formation" || form === "production") {
    const code = detectGenderCode(title, null, false)
    return code === "F" || code === "M" ? code : null
  }
  return detectGenderCode(title, name, form === "duo")
}
