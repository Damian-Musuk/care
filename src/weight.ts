/** Smart-scale weigh-ins: public/data/_hfdata.json, sorted by date. Claude adds new readings when Damian sends a scale export. */
export const WEIGHT_PATH = 'public/data/_hfdata.json'

export interface WeightReading {
  /** Local Perth time, "2026-11-30T11:59:04". */
  date: string
  weightKg: number
  bmi?: number
  bodyFatPct?: number
  musclePct?: number
  bodyWaterPct?: number
  boneMassKg?: number
  bmrKcal?: number
  proteinPct?: number
  metabolicAge?: number
  visceralFat?: number
  subcutaneousFatPct?: number
}

/** Readings before this date are ignored (the old scale's numbers weren't reliable). */
export const WEIGHT_START = '2026-12-01'

export function readWeights(data: unknown): WeightReading[] {
  if (!Array.isArray(data)) return []
  return data
    .filter((r): r is WeightReading => !!r && typeof r.date === 'string' && typeof r.weightKg === 'number')
    .filter((r) => r.date >= WEIGHT_START)
    .sort((a, b) => a.date.localeCompare(b.date))
}

/** The last weigh-in on each day, keyed "YYYY-MM-DD". */
export function weightsByDay(readings: WeightReading[]): Map<string, WeightReading> {
  const map = new Map<string, WeightReading>()
  for (const r of readings) map.set(r.date.slice(0, 10), r)
  return map
}

export function average(readings: WeightReading[]): number | undefined {
  if (!readings.length) return undefined
  return readings.reduce((s, r) => s + r.weightKg, 0) / readings.length
}

export const kg = (n: number) => `${n.toFixed(1)} kg`

/** "−0.4 kg" / "+0.2 kg" / "±0". */
export function change(n: number, unit = ' kg', digits = 1) {
  const r = +n.toFixed(digits)
  if (r === 0) return '±0'
  return `${r < 0 ? '−' : '+'}${Math.abs(r).toFixed(digits)}${unit}`
}
