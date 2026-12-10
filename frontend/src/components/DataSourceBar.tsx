import { AlertCircle, CheckCircle2, Database, Download, RotateCcw, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { formatCompactInt } from '../utils/metrics'

interface DataSourceBarProps {
  sourceMode: 'demo' | 'local' | 'uploaded'
  fileName: string | null
  rowCount: number
  sensorCount: number
  isLoading: boolean
  errorMessage: string | null
  truncated: boolean
  onUploadCsv: (file: File) => void
  onResetDemo: () => void
  onDownloadSample: () => void
}

export function DataSourceBar({
  sourceMode,
  fileName,
  rowCount,
  sensorCount,
  isLoading,
  errorMessage,
  truncated,
  onUploadCsv,
  onResetDemo,
  onDownloadSample,
}: DataSourceBarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onUploadCsv(file)
    }
    e.target.value = ''
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file && file.name.toLowerCase().endsWith('.csv')) {
      onUploadCsv(file)
    }
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`rounded-2xl border px-4 py-3 shadow-xs transition ${
        isDragging
          ? 'border-indigo-400 bg-indigo-50/70 ring-2 ring-indigo-200'
          : 'border-slate-200/90 bg-white'
      }`}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div
            className={`mt-0.5 sm:mt-0 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
              sourceMode === 'demo'
                ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                : 'bg-emerald-50 border-emerald-200 text-emerald-600'
            }`}
          >
            {sourceMode === 'demo' ? <Database className="h-4.5 w-4.5" /> : <CheckCircle2 className="h-4.5 w-4.5" />}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-900 truncate">
                {sourceMode === 'demo' && 'Jeu de démonstration — Bloc 6 (calibré GRU-12h)'}
                {sourceMode === 'local' && 'Artéfact détecté : saved_model_gru/predictions_bloc6_gru.csv'}
                {sourceMode === 'uploaded' && `Fichier CSV chargé : ${fileName}`}
              </span>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                  sourceMode === 'demo'
                    ? 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200'
                    : 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200'
                }`}
              >
                {sourceMode === 'demo' ? 'Démo prête' : 'Données réelles'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              <span className="font-mono-num font-medium text-slate-700">{formatCompactInt(rowCount)}</span> observations
              {' · '}
              <span className="font-mono-num font-medium text-slate-700">{formatCompactInt(sensorCount)}</span> capteurs
              {' · '}
              <span>Glisser-déposer un CSV supporté</span>
              {truncated && ' · Limité aux 150 000 premières lignes pour garder l’interface fluide'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            onChange={handleChange}
            className="sr-only"
            aria-label="Importer un fichier predictions_bloc6_gru.csv"
          />
          <button
            type="button"
            disabled={isLoading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            {isLoading ? 'Lecture du CSV...' : 'Importer un CSV (Bloc 6)'}
          </button>

          {sourceMode === 'demo' ? (
            <button
              type="button"
              onClick={onDownloadSample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 cursor-pointer"
              title="Télécharger le jeu de démonstration au format CSV"
            >
              <Download className="h-3.5 w-3.5" />
              CSV exemple
            </button>
          ) : (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Revenir à la démo
            </button>
          )}
        </div>
      </div>

      {errorMessage && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  )
}
