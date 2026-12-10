import { TRAFFIC_THRESHOLDS } from '../data/projectConstants'
import type { DynamicMetrics, PredictionRow, SensorSummary, TrafficLevel } from '../types/traffic'

const frNumber = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
const frInt = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })

export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatCompactInt(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return frInt.format(Math.round(value))
}

export function formatFlexible(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return frNumber.format(value)
}

export function getTrafficLevel(flow: number): Exclude<TrafficLevel, 'all'> {
  if (flow < TRAFFIC_THRESHOLDS.lowMax) return 'low'
  if (flow < TRAFFIC_THRESHOLDS.mediumMax) return 'medium'
  return 'high'
}

export function getTrafficLevelLabel(level: TrafficLevel): string {
  switch (level) {
    case 'low':
      return 'Faible'
    case 'medium':
      return 'Moyen'
    case 'high':
      return 'Élevé'
    default:
      return 'Tous les niveaux'
  }
}

export function computeDynamicMetrics(rows: PredictionRow[]): DynamicMetrics {
  const n = rows.length
  if (n === 0) {
    return {
      count: 0,
      mae: 0,
      rmse: 0,
      smape: 0,
      r2: null,
      meanTrue: 0,
      meanPred: 0,
      bias: 0,
    }
  }

  let sumAbs = 0
  let sumSq = 0
  let sumSmape = 0
  let sumTrue = 0
  let sumPred = 0
  let sumErr = 0

  for (let i = 0; i < n; i++) {
    const r = rows[i]
    const err = r.y_pred - r.y_true
    const absErr = Math.abs(err)
    sumAbs += absErr
    sumSq += err * err
    sumErr += err
    sumTrue += r.y_true
    sumPred += r.y_pred
    const denom = (Math.abs(r.y_true) + Math.abs(r.y_pred)) / 2
    if (denom > 1e-6) {
      sumSmape += (absErr / denom) * 100
    }
  }

  const meanTrue = sumTrue / n
  const meanPred = sumPred / n
  let ssTot = 0
  for (let i = 0; i < n; i++) {
    const diff = rows[i].y_true - meanTrue
    ssTot += diff * diff
  }

  return {
    count: n,
    mae: sumAbs / n,
    rmse: Math.sqrt(sumSq / n),
    smape: sumSmape / n,
    r2: ssTot > 1e-6 ? 1 - sumSq / ssTot : null,
    meanTrue,
    meanPred,
    bias: sumErr / n,
  }
}

export function summarizeSensors(rows: PredictionRow[]): SensorSummary[] {
  const grouped = new Map<string, PredictionRow[]>()
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]
    const list = grouped.get(r.detid)
    if (list) {
      list.push(r)
    } else {
      grouped.set(r.detid, [r])
    }
  }

  const summaries: SensorSummary[] = []
  grouped.forEach((sensorRows, detid) => {
    const m = computeDynamicMetrics(sensorRows)
    summaries.push({
      detid,
      count: m.count,
      meanTrue: m.meanTrue,
      mae: m.mae,
      rmse: m.rmse,
      smape: m.smape,
      dominantLevel: getTrafficLevel(m.meanTrue),
    })
  })

  return summaries.sort((a, b) => b.meanTrue - a.meanTrue)
}

export function formatShortDatetime(dt: string): string {
  // Expected formats: "2015-05-18 08:00:00" or ISO string
  const cleaned = dt.replace('T', ' ').trim()
  const parts = cleaned.split(' ')
  if (parts.length >= 2) {
    const datePart = parts[0].slice(5) // MM-DD
    const timePart = parts[1].slice(0, 5) // HH:MM
    return `${datePart} ${timePart}`
  }
  return cleaned
}
