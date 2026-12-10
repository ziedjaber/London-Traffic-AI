import Papa from 'papaparse'
import type { ModelConfig, PredictionRow } from '../types/traffic'

export interface CsvParseResult {
  rows: PredictionRow[]
  totalParsed: number
  truncated: boolean
  skippedRows: number
}

const MAX_ROWS_IN_MEMORY = 150_000

function parseFinite(val: unknown): number | null {
  if (typeof val === 'number') return Number.isFinite(val) ? val : null
  if (typeof val === 'string') {
    const trimmed = val.trim().replace(/\s+/g, '').replace(',', '.')
    if (!trimmed) return null
    const num = Number(trimmed)
    return Number.isFinite(num) ? num : null
  }
  return null
}

function normalizeRow(raw: Record<string, unknown>): PredictionRow | null {
  // Normalize headers safely without needing PapaParse's transformHeader callback
  const clean: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(raw)) {
    const k = key.replace(/^\uFEFF/, '').trim().toLowerCase()
    clean[k] = value
  }

  const detidRaw = clean.detid ?? clean.sensor_id ?? clean.sensor ?? clean.id
  const dtRaw = clean.datetime ?? clean.timestamp ?? clean.date ?? clean.time
  const yTrue = parseFinite(clean.y_true ?? clean.actual ?? clean.target ?? clean.flow)
  const yPred = parseFinite(clean.y_pred ?? clean.pred ?? clean.prediction ?? clean.yhat)

  if (detidRaw == null || dtRaw == null || yTrue === null || yPred === null) {
    return null
  }

  const detid = String(detidRaw).trim()
  const datetime = String(dtRaw).trim()
  if (!detid || !datetime) return null

  const blockVal = parseFinite(clean.block)
  const errVal = parseFinite(clean.error)
  const absErrVal = parseFinite(clean.abs_error)

  const error = errVal !== null ? errVal : yPred - yTrue
  const abs_error = absErrVal !== null ? absErrVal : Math.abs(error)

  return {
    block: blockVal !== null ? Math.round(blockVal) : 6,
    detid,
    datetime,
    y_true: yTrue,
    y_pred: yPred,
    error,
    abs_error,
  }
}

export function parsePredictionsCsvFile(file: File): Promise<CsvParseResult> {
  return new Promise((resolve, reject) => {
    const rows: PredictionRow[] = []
    let totalParsed = 0
    let skippedRows = 0
    let truncated = false

    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: true,
      worker: false,
      step: (results, parser) => {
        totalParsed += 1
        const normalized = normalizeRow(results.data)
        if (normalized) {
          rows.push(normalized)
          if (rows.length >= MAX_ROWS_IN_MEMORY) {
            truncated = true
            parser.abort()
          }
        } else {
          skippedRows += 1
        }
      },
      complete: () => {
        if (rows.length === 0) {
          reject(
            new Error(
              'Aucune ligne valide détectée. Colonnes attendues : block, detid, datetime, y_true, y_pred (optionnel : error, abs_error).',
            ),
          )
          return
        }
        resolve({ rows, totalParsed, truncated, skippedRows })
      },
      error: (err) => {
        reject(new Error(`Erreur de lecture CSV : ${err.message}`))
      },
    })
  })
}

export function parsePredictionsCsvText(csvText: string): CsvParseResult {
  const parsed = Papa.parse<Record<string, unknown>>(csvText, {
    header: true,
    skipEmptyLines: true,
  })

  const rows: PredictionRow[] = []
  let skippedRows = 0
  let truncated = false

  for (const item of parsed.data) {
    if (rows.length >= MAX_ROWS_IN_MEMORY) {
      truncated = true
      break
    }
    const normalized = normalizeRow(item)
    if (normalized) {
      rows.push(normalized)
    } else {
      skippedRows += 1
    }
  }

  return {
    rows,
    totalParsed: parsed.data.length,
    truncated,
    skippedRows,
  }
}

export function exportPredictionsToCsv(rows: PredictionRow[], filename = 'predictions_bloc6_extrait.csv'): void {
  const header = 'block,detid,datetime,y_true,y_pred,error,abs_error'
  const lines = rows.map(
    (r) => `${r.block},${r.detid},${r.datetime},${r.y_true},${r.y_pred},${r.error},${r.abs_error}`,
  )
  const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export async function tryLoadLocalArtifacts(): Promise<{
  rows: PredictionRow[] | null
  config: Partial<ModelConfig> | null
}> {
  if (!import.meta.env.DEV) {
    return { rows: null, config: null }
  }

  let config: Partial<ModelConfig> | null = null
  let rows: PredictionRow[] | null = null

  try {
    const statusRes = await fetch('/api/saved_model_gru/status')
    if (!statusRes.ok) return { rows: null, config: null }
    const status = (await statusRes.json()) as { hasConfig?: boolean; hasPredictions?: boolean }

    if (status.hasConfig) {
      const cfgRes = await fetch('/api/saved_model_gru/config.json')
      if (cfgRes.ok) {
        config = (await cfgRes.json()) as Partial<ModelConfig>
      }
    }

    if (status.hasPredictions) {
      const csvRes = await fetch('/api/saved_model_gru/predictions_bloc6_gru.csv')
      if (csvRes.ok) {
        const text = await csvRes.text()
        const parsed = parsePredictionsCsvText(text)
        if (parsed.rows.length > 0) {
          rows = parsed.rows
        }
      }
    }
  } catch {
    // Running in static/preview build without dev middleware — fallback to demo dataset silently
  }

  return { rows, config }
}
