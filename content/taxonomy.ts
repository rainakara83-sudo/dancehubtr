/**
 * Yarışma disiplin ağacı (IS Group / Metamorfoz yapısı).
 *
 * Seviye 1: ana dal   (Performing Arts, Special Couple Dances, Dans Show ...)
 * Seviye 2: stil      (Ballet, Salsa, Disco Slow ...)
 * Seviye 3: form      (Solo / Duo / Group / Formation / Production)
 * Seviye 4: yaş grubu (Mini Kids, Children 1-2, Junior 1-2, Adult 1-2)
 *
 * Müşteri isteği (2 Aralık 2026): Solo ve Duo kategorileri yaş gruplarına
 * ayrılarak açılır. Mini Kids'de 1-2 ayrımı yoktur; Children, Junior ve
 * Adult grupları 1-2 olarak bölünür.
 *
 * Ağaç sabittir ve müşterinin liste sırasını birebir izler; METAM4'ten gelen
 * kategoriler bu ağacın uygun dalına eşlenir (bkz. lib/taxonomy.ts).
 * Sonuç bulunmayan dallar da listede kalır.
 */

export type TaxonNode = {
  /** Ağaç içinde tekil anahtar (eşleştirme bu id üzerinden yapılır) */
  id: string
  /** Ekranda görünen ad */
  label: string
  /** Alt dallar */
  children?: TaxonNode[]
}

/* ------------------------------- Form başlıkları ------------------------------- */

const DUO = "Duo (F-F/M-M/F-M)"
const GROUP = "Group (Mini Kids-Children -Junior-Adult)"
const FORMATION = "Formation (Mini Kids-Children -Junior-Adult)"
const PRODUCTION = "Production"
const AGE_ROW = "Mini Kids-Children -Junior-Adult"

/**
 * Yaş dalları: Mini Kids / Children (1-2) / Junior (1-2) / Adult (1-2).
 * Alt dalların id'si ön ekli form id'si ile üretilir: "<form>-children-1".
 */
function ages(prefix: string): TaxonNode[] {
  return [
    { id: `${prefix}-mk`, label: "Mini Kids" },
    {
      id: `${prefix}-children`,
      label: "Children",
      children: [
        { id: `${prefix}-children-1`, label: "Children 1" },
        { id: `${prefix}-children-2`, label: "Children 2" }
      ]
    },
    {
      id: `${prefix}-junior`,
      label: "Junior",
      children: [
        { id: `${prefix}-junior-1`, label: "Junior 1" },
        { id: `${prefix}-junior-2`, label: "Junior 2" }
      ]
    },
    {
      id: `${prefix}-adult`,
      label: "Adult",
      children: [
        { id: `${prefix}-adult-1`, label: "Adult 1" },
        { id: `${prefix}-adult-2`, label: "Adult 2" }
      ]
    }
  ]
}

/**
 * Cinsiyet dalları: F (Kadın) / M (Erkek). Altlarında yaş grupları yer alır.
 * Müşteri isteği (2 Aralık 2026): Solo ve Duo kategorilerine F/M eklendi.
 */
function genders(prefix: string): TaxonNode[] {
  return [
    { id: `${prefix}-f`, label: "F (Kadın)", children: ages(`${prefix}-f`) },
    { id: `${prefix}-m`, label: "M (Erkek)", children: ages(`${prefix}-m`) }
  ]
}

/** Çift kategorileri: F-F / M-M / F-M. */
function couples(prefix: string): TaxonNode[] {
  return [
    { id: `${prefix}-ff`, label: "F-F", children: ages(`${prefix}-ff`) },
    { id: `${prefix}-mm`, label: "M-M", children: ages(`${prefix}-mm`) },
    { id: `${prefix}-fm`, label: "F-M", children: ages(`${prefix}-fm`) }
  ]
}

/** Düz F/M dalları (yaş ayrımı olmayan formlar). */
function plainGenders(prefix: string): TaxonNode[] {
  return [
    { id: `${prefix}-f`, label: "F (Kadın)" },
    { id: `${prefix}-m`, label: "M (Erkek)" }
  ]
}

/**
 * Bir stilin altına beş formu ekler.
 * Solo ve Duo: cinsiyet -> yaş grupları. Grup/Formasyon: düz F/M.
 * Production düz kalır. (İmprovisation'ın hiç formu yok -> F/M eklenmez.)
 */
function forms(prefix: string, soloLabel: string = "Solo"): TaxonNode[] {
  return [
    { id: `${prefix}-solo`, label: soloLabel, children: genders(`${prefix}-solo`) },
    { id: `${prefix}-duo`, label: DUO, children: couples(`${prefix}-duo`) },
    { id: `${prefix}-group`, label: GROUP, children: plainGenders(`${prefix}-group`) },
    {
      id: `${prefix}-formation`,
      label: FORMATION,
      children: plainGenders(`${prefix}-formation`)
    },
    { id: `${prefix}-production`, label: PRODUCTION }
  ]
}

/* ---------------------------------- Ağaç ---------------------------------- */

export const TAXONOMY: TaxonNode[] = [
  {
    id: "performing-arts",
    label: "Performing Arts",
    children: [
      {
        id: "pa-ballet",
        label: "Ballet",
        children: [
          // Müşteri isteği: Ballet Solo "Open" ve "Repertuar" olarak ikiye ayrılır,
          // her birinin altında yaş grupları yer alır.
          {
            id: "pa-ballet-solo",
            label: "Solo (Open-Repertuar)",
            children: [
              {
                id: "pa-ballet-solo-open",
                label: "Open",
                children: genders("pa-ballet-solo-open")
              },
              {
                id: "pa-ballet-solo-repertuar",
                label: "Repertuar",
                children: genders("pa-ballet-solo-repertuar")
              }
            ]
          },
          ...forms("pa-ballet").slice(1)
        ]
      },
      { id: "pa-character", label: "Character Dance" },
      {
        id: "pa-modern",
        label: "Modern Dance & Contemporary",
        children: forms("pa-modern")
      },
      { id: "pa-jazz", label: "Jazz Dance", children: forms("pa-jazz") },
      { id: "pa-show-dance", label: "Show Dance", children: forms("pa-show-dance") },
      {
        id: "pa-improvisation",
        label: "Improvisation",
        children: [{ id: "pa-improvisation-age", label: AGE_ROW }]
      }
    ]
  },
  {
    id: "special-couple",
    label: "Special Couple Dances",
    children: [
      { id: "sc-salsa", label: "Salsa", children: forms("sc-salsa") },
      { id: "sc-bachata", label: "Bachata", children: forms("sc-bachata") },
      {
        id: "sc-caribbaen",
        label: "Caribbaen Show Dance",
        children: forms("sc-caribbaen")
      }
    ]
  },
  { id: "dans-show", label: "Dans Show" },
  { id: "acro-dance", label: "Acro Dance", children: forms("acro-dance") },
  {
    id: "disco-dance",
    label: "Disco Dance",
    children: [
      { id: "d-slow", label: "Disco Slow", children: forms("d-slow") },
      { id: "d-freestyle", label: "Disco Freestyle", children: forms("d-freestyle") },
      { id: "d-dance", label: "Disco Dance", children: forms("d-dance") },
      {
        id: "d-improvisation",
        label: "Improvisation Disco Dance",
        children: [{ id: "d-improvisation-age", label: AGE_ROW }]
      },
      {
        id: "d-special-couple",
        label: "Special Couple Dance",
        children: [
          { id: "dsc-salsa", label: "Salsa", children: forms("dsc-salsa") },
          { id: "dsc-bachata", label: "Bachata", children: forms("dsc-bachata") },
          {
            id: "dsc-caribbaen",
            label: "Caribbaen Show Dance",
            children: forms("dsc-caribbaen")
          }
        ]
      }
    ]
  },
  { id: "dance-show", label: "Dance Show", children: forms("dance-show") }
]
