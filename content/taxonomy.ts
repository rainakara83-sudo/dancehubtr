/**
 * Yarışma disiplin ağacı (IS Group / Metamorfoz yapısı).
 *
 * Seviye 1: ana dal   (Performing Arts, Special Couple Dances, Dans Show ...)
 * Seviye 2: stil      (Ballet, Salsa, Disco Slow ...)
 * Seviye 3: form      (Solo / Duo / Group / Formation / Production)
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

const SOLO = "Solo (Mini Kids-Children -Junior-Adult)"
const BALLET_SOLO = "Solo (Open-Repertuar) (Mini Kids-Children -Junior-Adult)"
const DUO = "Duo (F-F/M-M/F-M) (Mini Kids-Children -Junior-Adult)"
const GROUP = "Group (Mini Kids-Children -Junior-Adult)"
const FORMATION = "Formation (Mini Kids-Children -Junior-Adult)"
const PRODUCTION = "Production"
const AGE = "Mini Kids-Children -Junior-Adult"

/** Bir stilin altına beş formu (Solo/Duo/Group/Formation/Production) ekler. */
function forms(prefix: string, soloLabel: string = SOLO): TaxonNode[] {
  return [
    { id: `${prefix}-solo`, label: soloLabel },
    { id: `${prefix}-duo`, label: DUO },
    { id: `${prefix}-group`, label: GROUP },
    { id: `${prefix}-formation`, label: FORMATION },
    { id: `${prefix}-production`, label: PRODUCTION }
  ]
}

/* ---------------------------------- Ağaç ---------------------------------- */

export const TAXONOMY: TaxonNode[] = [
  {
    id: "performing-arts",
    label: "Performing Arts",
    children: [
      { id: "pa-ballet", label: "Ballet", children: forms("pa-ballet", BALLET_SOLO) },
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
        children: [{ id: "pa-improvisation-age", label: AGE }]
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
        children: [{ id: "d-improvisation-age", label: AGE }]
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
