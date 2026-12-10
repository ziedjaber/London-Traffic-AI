import { Activity, BarChart3, CloudRain, Compass, LayoutDashboard } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { BenchmarkTab } from './components/BenchmarkTab'
import { DataSourceBar } from './components/DataSourceBar'
import { OverviewTab } from './components/OverviewTab'
import { RainAnalysisTab } from './components/RainAnalysisTab'
import { SensorExplorerTab } from './components/SensorExplorerTab'
import { generateDemoBloc6Predictions } from './data/demoPredictions'
import { DEFAULT_MODEL_CONFIG } from './data/projectConstants'
import type { ModelConfig, PredictionRow } from './types/traffic'
import { exportPredictionsToCsv, parsePredictionsCsvFile, tryLoadLocalArtifacts } from './utils/csvLoader'
import { summarizeSensors } from './utils/metrics'

type TabId = 'overview' | 'explorer' | 'rain' | 'benchmark'

const NAV_TABS: Array<{ id: TabId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Vue d’ensemble', icon: LayoutDashboard },
  { id: 'explorer', label: 'Explorateur capteurs', icon: Compass },
  { id: 'rain', label: 'Pluie vs Trafic (Simpson)', icon: CloudRain },
  { id: 'benchmark', label: 'Benchmark & Multi-horizon', icon: BarChart3 },
]

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const [demoRows] = useState<PredictionRow[]>(() => generateDemoBloc6Predictions())
  const [rows, setRows] = useState<PredictionRow[]>(demoRows)
  const [config, setConfig] = useState<ModelConfig>(DEFAULT_MODEL_CONFIG)
  const [sourceMode, setSourceMode] = useState<'demo' | 'local' | 'uploaded'>('demo')
  const [fileName, setFileName] = useState<string | null>(null)
  const [isLoadingCsv, setIsLoadingCsv] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [truncated, setTruncated] = useState(false)

  // Auto-detect saved_model_gru/ artifacts if served locally by Vite dev middleware
  useEffect(() => {
    let active = true
    tryLoadLocalArtifacts().then(({ rows: localRows, config: localCfg }) => {
      if (!active) return
      if (localCfg) {
        setConfig((prev) => ({
          ...prev,
          ...localCfg,
          metrics: {
            ...prev.metrics,
            ...(localCfg.metrics ?? {}),
          },
        }))
      }
      if (localRows && localRows.length > 0) {
        setRows(localRows)
        setSourceMode('local')
        setFileName('predictions_bloc6_gru.csv')
      }
    })
    return () => {
      active = false
    }
  }, [])

  const sensors = useMemo(() => summarizeSensors(rows), [rows])

  const handleUploadCsv = async (file: File) => {
    setIsLoadingCsv(true)
    setErrorMessage(null)
    try {
      const result = await parsePredictionsCsvFile(file)
      setRows(result.rows)
      setSourceMode('uploaded')
      setFileName(file.name)
      setTruncated(result.truncated)
      setActiveTab('explorer')
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erreur lors du chargement du fichier CSV.')
    } finally {
      setIsLoadingCsv(false)
    }
  }

  const handleResetDemo = () => {
    setRows(demoRows)
    setSourceMode('demo')
    setFileName(null)
    setErrorMessage(null)
    setTruncated(false)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Sticky Unified Header — single always-visible navigation bar across all browsers & viewports */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            {/* Brand */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
                    London Traffic AI
                  </span>
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 whitespace-nowrap">
                    Bloc 6 · GRU-12h
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 whitespace-nowrap">
                  Prévision du trafic routier à Londres sous la pluie
                </p>
              </div>
            </div>

            {/* Unified Navigation Bar (never uses `hidden`, never wraps text awkwardly) */}
            <nav
              className="flex items-center gap-1.5 overflow-x-auto pb-0.5 xl:pb-0"
              aria-label="Navigation principale"
            >
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/70 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    {tab.label}
                  </button>
                )
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <DataSourceBar
          sourceMode={sourceMode}
          fileName={fileName}
          rowCount={rows.length}
          sensorCount={sensors.length}
          isLoading={isLoadingCsv}
          errorMessage={errorMessage}
          truncated={truncated}
          onUploadCsv={handleUploadCsv}
          onResetDemo={handleResetDemo}
          onDownloadSample={() => exportPredictionsToCsv(demoRows, 'predictions_bloc6_gru_demo.csv')}
        />

        {activeTab === 'overview' && (
          <OverviewTab config={config} onNavigate={(tab) => setActiveTab(tab)} />
        )}
        {activeTab === 'explorer' && <SensorExplorerTab rows={rows} sensors={sensors} />}
        {activeTab === 'rain' && <RainAnalysisTab />}
        {activeTab === 'benchmark' && <BenchmarkTab />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white mt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Projet Data Science &amp; Deep Learning —{' '}
            <code className="font-mono text-slate-700">IUTF_Traffic_Rainfall_London.csv</code>
          </span>
          <span>Protocole anti-fuite : 7 blocs continus · 4 782 capteurs communs · Test Bloc 6</span>
        </div>
      </footer>
    </div>
  )
}
