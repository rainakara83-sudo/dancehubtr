import { TAXONOMY, type TaxonNode } from "@/content/taxonomy"
import { categoryGenderCode, guessFormCode } from "@/lib/gender.mjs"

/**
 * ASCII büyük harf: "Performing Arts" -> "PERFORMING ARTS".
 *
 * Sayfa lang="tr" olduğu için tarayıcının CSS büyük harf çevirisi "i" harfini
 * "İ" yapıyordu. Müşteri isteği (2 Aralık 2026): düz "I" kullanılacak.
 * Burada "en-US" yerelinde büyük harfe çevirip CSS'in dokunmamasını sağlıyoruz
 * (metin zaten büyük harf olduğu için CSS no-op olur).
 */
export function asciiUpper(s: string): string {
  return s.toLocaleUpperCase("en-US")
}

/** Türkçe büyük harf + aksan temizleme (eşleştirme için). */
export function norm(s: string) {
  return s
    .toLocaleUpperCase("tr-TR")
    .replace(/İ/g, "I")
    .replace(/[ÇĞÖŞÜ]/g, (c) =>
      ({ Ç: "C", Ğ: "G", Ö: "O", Ş: "S", Ü: "U" })[c] ?? c
    )
    .replace(/[^A-Z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

/** Boşluksuz hâli: "dans-show" / "dans_show" / "dans show" -> "DANSSHOW" */
function compact(s: string) {
  return norm(s).replace(/ /g, "")
}

export type CategoryLike = {
  id?: string
  title?: string | null
  name?: string | null
  discipline?: string | null
}

export type BuiltNode<T = CategoryLike> = {
  id: string
  label: string
  /** Bu düğüme bağlanan kategoriler */
  categories: T[]
  children: BuiltNode<T>[]
}

/* ------------------------------ Form (seviye 3) ------------------------------ */

export type FormKey = "solo" | "duo" | "group" | "formation" | "production"

/**
 * METAM4 kategori adlarındaki form ipuçları.
 * Sıra önemlidir: "PRODUCTION" -> "FORMATION" -> "GROUP" -> "DUO" -> "SOLO".
 * "SO" (Solo Open), "S.KADIN" / "S.ERKEK" METAM4'ın yaş/tek kısa kodlarıdır.
 */
/**
 * Form tespiti: önce METAM4'ın kategori başlığı (title), sonra yarışma adı.
 * Başlık önce gelir; çünkü "FORMANSYON MINI KIDS" gibi kayıtlarda yarışma
 * adı "S.KADIN" (solo) içerir ve yanlış forma düşürürdü.
 *
 * Kural tek kaynaktan (lib/gender.mjs) gelir; METAM4 ayrıştırıcı da aynı
 * fonksiyonu kullanır.
 */
export function detectForm(cat: CategoryLike): FormKey | null {
  return guessFormCode(cat.title, cat.name) as FormKey | null
}

/* ------------------------------ Yaş (seviye 4) ------------------------------ */

export type AgeKey =
  | "mini-kids"
  | "children"
  | "children-1"
  | "children-2"
  | "junior"
  | "junior-1"
  | "junior-2"
  | "adult"
  | "adult-1"
  | "adult-2"

/**
 * METAM4 yaş ipuçları: önce kategori başlığı, sonra yarışma adı.
 * "MINI KIDS" / "MINI COCUK" -> Mini Kids, "JUVENILE I/II" -> Children 1/2.
 * Sıra önemlidir: önce 1-2'li özel haller, sonra genel haller.
 */
const AGE_RULES: { key: AgeKey; re: RegExp }[] = [
  { key: "mini-kids", re: /\b(MINI KIDS|MINI COCUK|JUVENILE 0)\b/ },
  { key: "children-1", re: /\b(CHILD 1|CHILDREN 1|CHILD1|JUVENILE I)\b/ },
  { key: "children-2", re: /\b(CHILD 2|CHILDREN 2|CHILD2|JUVENILE II)\b/ },
  { key: "junior-1", re: /\b(JUNIOR 1|JUNIOR1|JUNIORS I)\b/ },
  { key: "junior-2", re: /\b(JUNIOR 2|JUNIOR2|JUNIORS II)\b/ },
  { key: "adult-1", re: /\b(ADULT 1|ADULT1)\b/ },
  { key: "adult-2", re: /\b(ADULT 2|ADULT2)\b/ },
  { key: "children", re: /\b(CHILD|CHILDREN|JUVENILE)\b/ },
  { key: "junior", re: /\b(JUNIOR|JUNIORS)\b/ },
  { key: "adult", re: /\b(ADULT|ADULTS|YOUTH)\b/ }
]

/** Yaş dalının, form id'si hariç ağaç yolu. */
const AGE_PATH: Record<AgeKey, string[]> = {
  "mini-kids": ["mk"],
  children: ["children"],
  "children-1": ["children", "children-1"],
  "children-2": ["children", "children-2"],
  junior: ["junior"],
  "junior-1": ["junior", "junior-1"],
  "junior-2": ["junior", "junior-2"],
  adult: ["adult"],
  "adult-1": ["adult", "adult-1"],
  "adult-2": ["adult", "adult-2"]
}

/** Yaş tespiti: önce METAM4 kategori başlığı, sonra yarışma adı. */
export function detectAge(cat: CategoryLike): AgeKey | null {
  for (const src of [norm(cat.title ?? ""), norm(cat.name ?? "")]) {
    for (const rule of AGE_RULES) {
      if (rule.re.test(src)) return rule.key
    }
  }
  return null
}

/* --------------------------- Cinsiyet (F / M) --------------------------- */

export type GenderKey = "f" | "m" | "ff" | "mm" | "fm"

/**
 * METAM4 cinsiyet ipuçları:
 *  Solo / Grup / Formasyon : "KADIN" -> F, "ERKEK" -> M
 *  Duo                    : "KK" -> F-F, "EK/EE" -> M-M, "K/E" -> F-M
 * Önce kategori başlığı, sonra yarışma adı.
 */
export function detectGender(
  cat: CategoryLike,
  form: FormKey | null
): GenderKey | null {
  const code = categoryGenderCode(cat.title, cat.name, form)
  if (!code) return null
  return code.toLowerCase() as GenderKey
}

/**
 * Grup / Formasyon / Production için cinsiyet YALNIZCA kategori başlığından
 * okunur: yarışma adındaki "S.KADIN / S.ERKEK" kodu solo varyantına aittir,
 * formasyonun cinsiyetini belirtmez.
 */
export function detectGroupGender(cat: CategoryLike): "f" | "m" | null {
  const code = categoryGenderCode(cat.title, null, "group")
  if (code === "F") return "f"
  if (code === "M") return "m"
  return null
}

/* -------------------------- Repertuvar (Open / Repertuar) -------------------------- */

/**
 * Ballet Solo'su "Open" ve "Repertuar" olarak ikiye ayrılır.
 * İşareti olmayan kategoriler ayrım yapılamadığı için "Solo" dalında kalır.
 */
export function repertoireOf(cat: CategoryLike): "open" | "repertuar" | null {
  for (const src of [norm(cat.title ?? ""), norm(cat.name ?? "")]) {
    if (/\b(OPEN|SERBEST)\b/.test(src)) return "open"
    if (
      /\b(REPERTOIRE|REPERTOUAR|REPERTUAR|REPERTOAR|REPERTUAR|REPTUAR|REPTUAIRE|REPTUARE)\b/.test(
        src
      )
    )
      return "repertuar"
  }
  return null
}

/* --------------------------- Stil (seviye 2) seçimi --------------------------- */

const SPECIAL_COUPLE_STYLES: { re: RegExp; id: string }[] = [
  { re: /\bSALSA\b/, id: "sc-salsa" },
  { re: /\bBACHATA\b/, id: "sc-bachata" },
  { re: /\bCARIBBAEN\b/, id: "sc-caribbaen" },
  { re: /\bCARIBBEAN\b/, id: "sc-caribbaen" }
]

function pickStyle(
  rules: { re: RegExp; id: string }[],
  text: string
): string | null {
  for (const rule of rules) if (rule.re.test(text)) return rule.id
  return null
}

/* --------------------------- Kategori yerleşimi --------------------------- */

/**
 * Bir METAM4 kategorisini ağaçtaki yoluna (kök -> yaprak) yerleştirir.
 * null döner kategoriyi ağaca sokmaz (ör. hip-hop: henüz ağaçta yok).
 */
export function placeCategory(cat: CategoryLike): string[] | null {
  const disc = compact(cat.discipline ?? "")
  const title = norm(cat.title ?? "")
  const name = norm(cat.name ?? "")
  const hay = `${title} ${name}`
  const form = detectForm(cat)
  const age = detectAge(cat)
  const gender = detectGender(cat, form)

  /** Yaş dallarının yolu (form/cinsiyet düğümüne göre). */
  const ageTail = (node: string): string[] =>
    age ? AGE_PATH[age].map((s) => `${node}-${s}`) : []

  /**
   * Form yolu + cinsiyet + yaş dalları.
   * Müşteri isteği: Solo ve Duo -> cinsiyet -> yaş grupları;
   * Grup/Formasyon -> düz F/M; Production düz.
   * Cinsiyeti METAM4'te belli olmayan kategoriler formun kendi dalında kalır.
   */
  const withForm = (base: string[], prefix: string): string[] => {
    if (!form) return base
    const node = `${prefix}-${form}`

    // Ballet Solo: once "Open" / "Repertuar", sonra cinsiyet, sonra yaş
    if (prefix === "pa-ballet" && form === "solo") {
      const rep = repertoireOf(cat)
      if (!rep) return [...base, node]
      const repNode = `${node}-${rep}`
      if (gender) {
        const gNode = `${repNode}-${gender}`
        return [...base, node, repNode, gNode, ...ageTail(gNode)]
      }
      return [...base, node, repNode, ...ageTail(repNode)]
    }

    // Solo / Duo: cinsiyet -> yaş grupları
    if (form === "solo" || form === "duo") {
      if (gender) {
        const gNode = `${node}-${gender}`
        return [...base, node, gNode, ...ageTail(gNode)]
      }
      return [...base, node]
    }

    // Grup / Formasyon: düz F/M dalları (cinsiyet yalnızca başlıktan)
    if (form === "group" || form === "formation") {
      const g = detectGroupGender(cat)
      if (g) return [...base, node, `${node}-${g}`]
      return [...base, node]
    }

    return [...base, node]
  }

  switch (disc) {
    // METAM4 "dans_show" -> müşteri ağacında "Dans Show" (alt kategorisiz)
    case "DANSSHOW":
      return ["dans-show"]

    // METAM4 "show_dans" -> "Dance Show" (Solo/Duo/Group/Formation/Production)
    case "SHOWDANS":
      return withForm(["dance-show"], "dance-show")

    // METAM4 "couple dans" -> Special Couple Dances -> Salsa / Bachata / Caribbaen
    case "COUPLEDANS": {
      const style = pickStyle(SPECIAL_COUPLE_STYLES, hay)
      if (!style) return null
      return withForm(["special-couple", style], style)
    }

    // METAM4 "doğaçlama" -> Performing Arts > Improvisation
    case "DOGACLAMA":
    case "DOALAMA":
    case "IMPROVISATION":
      return ["performing-arts", "pa-improvisation", "pa-improvisation-age"]

    // Hip-hop müşteri ağacında yok -> gizli
    case "HIPHOP":
      return null
  }

  /* --- Disiplin tanınmıyorsa yarışma adına göre tahmin --- */
  if (/\bBALLET\b/.test(hay))
    return withForm(["performing-arts", "pa-ballet"], "pa-ballet")
  if (/\bCHARACTER\b/.test(hay))
    return ["performing-arts", "pa-character"]
  if (/\bMODERN\b|\bCONTEMPORARY\b/.test(hay))
    return withForm(["performing-arts", "pa-modern"], "pa-modern")
  if (/\bJAZZ\b/.test(hay))
    return withForm(["performing-arts", "pa-jazz"], "pa-jazz")
  if (/\bDANS SHOW\b|\bDANS SOV\b/.test(hay)) return ["dans-show"]
  if (/\bSHOW DANCE\b/.test(hay))
    return withForm(["performing-arts", "pa-show-dance"], "pa-show-dance")
  if (/\bACRO\b/.test(hay)) return withForm(["acro-dance"], "acro-dance")
  if (/\bDISCO\b/.test(hay)) {
    if (/\bDISCO SLOW\b/.test(hay))
      return withForm(["disco-dance", "d-slow"], "d-slow")
    if (/\bDISCO FREESTYLE\b/.test(hay))
      return withForm(["disco-dance", "d-freestyle"], "d-freestyle")
    if (/\bDISCO IMPROV/.test(hay))
      return ["disco-dance", "d-improvisation", "d-improvisation-age"]
    return withForm(["disco-dance", "d-dance"], "d-dance")
  }
  if (/\bSALSA\b/.test(hay))
    return withForm(["special-couple", "sc-salsa"], "sc-salsa")
  if (/\bBACHATA\b/.test(hay))
    return withForm(["special-couple", "sc-bachata"], "sc-bachata")

  return null
}

/* ------------------------------- Ağaç kurulumu ------------------------------- */

/**
 * Disiplin ağacını verilen kategorilerle doldurur.
 * Sonuç bulunmayan dallar da (boş) ağaçta yer alır.
 */
export function buildTaxonomyTree<T extends CategoryLike>(categories: T[]): {
  tree: BuiltNode<T>[]
  /** Ağaca giremeyen kategoriler (gizli kalanlar) */
  unmatched: T[]
} {
  const build = (nodes: TaxonNode[]): BuiltNode<T>[] =>
    nodes.map((n) => {
      const node: BuiltNode<T> = {
        id: n.id,
        label: n.label,
        categories: [],
        children: build(n.children ?? [])
      }
      return node
    })

  const tree = build(TAXONOMY)

  const findByPath = (path: string[]): BuiltNode<T> | null => {
    let level = tree
    let found: BuiltNode<T> | null = null
    for (const id of path) {
      const next = level.find((n) => n.id === id)
      if (!next) return null
      found = next
      level = next.children
    }
    return found
  }

  const unmatched: T[] = []
  for (const cat of categories) {
    const path = placeCategory(cat)
    const node = path ? findByPath(path) : null
    if (node) node.categories.push(cat)
    else unmatched.push(cat)
  }

  return { tree, unmatched }
}
