import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Info,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { TRAFFIC_LEVEL_H1_BENCHMARK, TRAFFIC_THRESHOLDS } from '../data/projectConstants'
import type { PredictionRow, SensorSummary, TrafficLevel } from '../types/traffic'
import { exportPredictionsToCsv } from '../utils/csvLoader'
import {
  computeDynamicMetrics,
  formatCompactInt,
  formatNumber,
  formatShortDatetime,
  getTrafficLevel,
  getTrafficLevelLabel,
} from '../utils/metrics'

interface SensorExplorerTabProps {
  rows: PredictionRow[]
  sensors: SensorSummary[]
}

const PAGE_SIZE = 15

export function SensorExplorerTab({ rows, sensors }: SensorExplorerTabProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSensor, setSelectedSensor] = useState<string>(() => sensors[0]?.detid ?? 'ALL')
  const [trafficLevel, setTrafficLevel] = useState<TrafficLevel>('all')
  const [showErrorBars, setShowErrorBars] = useState(true)
  const [sortBy, setSortBy] = useState<'datetime' | 'y_true' | 'abs_error'>('datetime')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)

  // Sensors matching both the search query and the chosen traffic level (dominant level first, or having rows in that level)
  const sensorsInLevel = useMemo(() => {
    if (trafficLevel === 'all') return sensors
    const dominant = sensors.filter((s) => s.dominantLevel === trafficLevel)
    if (dominant.length > 0) return dominant
    const detidsWithRows = new Set<string>()
    for (const r of rows) {
      if (getTrafficLevel(r.y_true) === trafficLevel) detidsWithRows.add(r.detid)
    }
    return sensors.filter((s) => detidsWithRows.has(s.detid))
  }, [sensors, rows, trafficLevel])

  const matchingSensors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return sensorsInLevel
    return sensorsInLevel.filter((s) => s.detid.toLowerCase().includes(q))
  }, [sensorsInLevel, searchQuery])

  // Smart effectiveSensor: always stays synchronized with searchQuery and trafficLevel so user never sees a broken/empty state
  const effectiveSensor = useMemo(() => {
    if (selectedSensor === 'ALL') return 'ALL'
    const stillValid = matchingSensors.some((s) => s.detid === selectedSensor)
    if (stillValid) return selectedSensor
    return matchingSensors[0]?.detid ?? 'ALL'
  }, [selectedSensor, matchingSensors])

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return rows.filter((r) => {
      if (effectiveSensor !== 'ALL' && r.detid !== effectiveSensor) return false
      if (effectiveSensor === 'ALL' && q && !r.detid.toLowerCase().includes(q)) return false
      if (trafficLevel !== 'all' && getTrafficLevel(r.y_true) !== trafficLevel) return false
      return true
    })
  }, [rows, effectiveSensor, searchQuery, trafficLevel])

  const metrics = useMemo(() => computeDynamicMetrics(filteredRows), [filteredRows])

  // Aggregate by datetime if viewing ALL sensors, otherwise plot direct sensor series
  const chartData = useMemo(() => {
    if (filteredRows.length === 0) return []

    if (effectiveSensor !== 'ALL') {
      const sorted = [...filteredRows].sort((a, b) => a.datetime.localeCompare(b.datetime))
      const step = Math.max(1, Math.floor(sorted.length / 240))
      return sorted
        .filter((_, idx) => idx % step === 0)
        .map((r) => ({
          datetime: r.datetime,
          label: formatShortDatetime(r.datetime),
          y_true: r.y_true,
          y_pred: r.y_pred,
          abs_error: r.abs_error,
          error: r.error,
        }))
    }

    const byTime = new Map<string, { sumTrue: number; sumPred: number; sumAbs: number; count: number }>()
    for (const r of filteredRows) {
      const entry = byTime.get(r.datetime)
      if (entry) {
        entry.sumTrue += r.y_true
        entry.sumPred += r.y_pred
        entry.sumAbs += r.abs_error
        entry.count += 1
      } else {
        byTime.set(r.datetime, { sumTrue: r.y_true, sumPred: r.y_pred, sumAbs: r.abs_error, count: 1 })
      }
    }

    const aggregated = Array.from(byTime.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dt, v]) => ({
        datetime: dt,
        label: formatShortDatetime(dt),
        y_true: Math.round((v.sumTrue / v.count) * 10) / 10,
        y_pred: Math.round((v.sumPred / v.count) * 10) / 10,
        abs_error: Math.round((v.sumAbs / v.count) * 10) / 10,
        error: Math.round(((v.sumPred - v.sumTrue) / v.count) * 10) / 10,
      }))

    const step = Math.max(1, Math.floor(aggregated.length / 240))
    return aggregated.filter((_, idx) => idx % step === 0)
  }, [filteredRows, effectiveSensor])

  const sortedTableRows = useMemo(() => {
    const copy = [...filteredRows]
    copy.sort((a, b) => {
      let cmp = 0
      if (sortBy === 'datetime') cmp = a.datetime.localeCompare(b.datetime)
      else if (sortBy === 'y_true') cmp = a.y_true - b.y_true
      else cmp = a.abs_error - b.abs_error
      return sortDir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [filteredRows, sortBy, sortDir])

  const totalPages = Math.max(1, Math.ceil(sortedTableRows.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pagedRows = useMemo(
    () => sortedTableRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [sortedTableRows, safePage],
  )

  const toggleSort = (col: 'datetime' | 'y_true' | 'abs_error') => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(col)
      setSortDir(col === 'abs_error' ? 'desc' : 'asc')
    }
    setPage(1)
  }

  const handleSelectSensorFromList = (detid: string) => {
    setSelectedSensor(detid)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      {/* Filters Card */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
            {/* Search input */}
            <div>
              <label htmlFor="sensor-search" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Rechercher un capteur (<code className="font-mono">detid</code>)
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="sensor-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setPage(1)
                  }}
                  placeholder="Ex. WEST_A40, CNTR_N00, EAST..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      setPage(1)
                    }}
                    aria-label="Effacer la recherche"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Sensor dropdown */}
            <div>
              <label htmlFor="sensor-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Capteur actif ({matchingSensors.length} correspondant{matchingSensors.length > 1 ? 's' : ''})
              </label>
              <select
                id="sensor-select"
                value={effectiveSensor}
                onChange={(e) => {
                  setSelectedSensor(e.target.value)
                  setPage(1)
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm font-medium text-slate-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
                <option value="ALL">Tous les capteurs (moyenne horaire agrégée)</option>
                {matchingSensors.slice(0, 300).map((s) => (
                  <option key={s.detid} value={s.detid}>
                    {s.detid} — {getTrafficLevelLabel(s.dominantLevel)} (moy. {formatCompactInt(s.meanTrue)} véh/h)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Traffic level filter pills */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              Niveau de trafic (<code className="font-mono">y_true</code>)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'Tous' },
                  { id: 'low', label: `Faible < ${formatNumber(TRAFFIC_THRESHOLDS.lowMax, 1)}` },
                  { id: 'medium', label: `Moyen < ${formatNumber(TRAFFIC_THRESHOLDS.mediumMax, 1)}` },
                  { id: 'high', label: `Élevé ≥ ${formatNumber(TRAFFIC_THRESHOLDS.mediumMax, 1)}` },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTrafficLevel(opt.id)
                    setPage(1)
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                    trafficLevel === opt.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quick-select sensor chips */}
        {matchingSensors.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
              Accès rapide :
            </span>
            <button
              type="button"
              onClick={() => handleSelectSensorFromList('ALL')}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                effectiveSensor === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              Vue agrégée
            </button>
            {matchingSensors.slice(0, 6).map((s) => (
              <button
                key={s.detid}
                type="button"
                onClick={() => handleSelectSensorFromList(s.detid)}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs transition cursor-pointer ${
                  effectiveSensor === s.detid
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                {s.detid}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Dynamic Metrics Row */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">MAE dynamique</div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 font-mono-num">
            {metrics.count > 0 ? formatNumber(metrics.mae, 2) : '—'}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">véh/h</div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">RMSE dynamique</div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 font-mono-num">
            {metrics.count > 0 ? formatNumber(metrics.rmse, 2) : '—'}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">véh/h</div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">sMAPE dynamique</div>
          <div className="mt-1.5 text-2xl font-extrabold text-indigo-600 font-mono-num">
            {metrics.count > 0 ? `${formatNumber(metrics.smape, 2)} %` : '—'}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">erreur relative symétrique</div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">R² sélection</div>
          <div className="mt-1.5 text-2xl font-extrabold text-emerald-600 font-mono-num">
            {metrics.r2 !== null ? formatNumber(metrics.r2, 4) : '—'}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">coefficient de détermination</div>
        </div>

        <div className="col-span-2 lg:col-span-1 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Observations</div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 font-mono-num">
            {formatCompactInt(metrics.count)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            moy. réelle : {metrics.count > 0 ? formatCompactInt(metrics.meanTrue) : '—'}
          </div>
        </div>
      </section>

      {/* Time Series Chart */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Trafic réel (<code className="font-mono text-sm">y_true</code>) vs Prédiction GRU (
              <code className="font-mono text-sm">y_pred</code>)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {effectiveSensor === 'ALL'
                ? 'Moyenne horaire agrégée sur les capteurs filtrés'
                : `Capteur ${effectiveSensor} — Bloc 6 (Test)`}
              {trafficLevel !== 'all' ? ` · Filtre : ${getTrafficLevelLabel(trafficLevel)}` : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowErrorBars((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              showErrorBars
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {showErrorBars ? 'Masquer erreur absolue' : 'Afficher erreur absolue'}
          </button>
        </div>

        {chartData.length === 0 ? (
          <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 text-center p-6">
            <p className="text-sm font-semibold text-slate-700">
              Aucune observation ne correspond à ce filtre.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setTrafficLevel('all')
                setSelectedSensor(sensors[0]?.detid ?? 'ALL')
              }}
              className="mt-3 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={{ stroke: '#cbd5e1' }}
                  minTickGap={28}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  width={56}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px -5px rgb(15 23 42 / 0.1)',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => {
                    const num = Number(value)
                    if (name === 'y_true') return [`${formatNumber(num, 1)} véh/h`, 'Trafic réel (y_true)']
                    if (name === 'y_pred') return [`${formatNumber(num, 1)} véh/h`, 'Prédiction GRU (y_pred)']
                    return [`${formatNumber(num, 1)} véh/h`, 'Erreur absolue (|err|)']
                  }}
                  labelFormatter={(label) => `Horodatage : ${label}`}
                />
                <Legend
                  wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                  formatter={(value) => {
                    if (value === 'y_true') return 'Trafic réel (y_true)'
                    if (value === 'y_pred') return 'Prédiction GRU (y_pred)'
                    return 'Erreur absolue (|y_pred - y_true|)'
                  }}
                />
                {showErrorBars && (
                  <Bar dataKey="abs_error" fill="#cbd5e1" opacity={0.55} radius={[3, 3, 0, 0]} maxBarSize={14} />
                )}
                <Line
                  type="monotone"
                  dataKey="y_true"
                  stroke="#0f172a"
                  strokeWidth={2.2}
                  dot={false}
                  activeDot={{ r: 4, fill: '#0f172a' }}
                />
                <Line
                  type="monotone"
                  dataKey="y_pred"
                  stroke="#4f46e5"
                  strokeWidth={2.2}
                  strokeDasharray="5 3"
                  dot={false}
                  activeDot={{ r: 4, fill: '#4f46e5' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* H+1 Traffic Level Analysis (Exact Project Findings) */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Analyse des performances par niveau de trafic à H+1
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Résultats officiels du projet selon les quantiles de débit routier sur le Bloc 6. Clique sur un niveau pour
              filtrer l’explorateur.
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            Horizon H+1
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {TRAFFIC_LEVEL_H1_BENCHMARK.map((item) => {
              const isSelected = trafficLevel === item.level
              return (
                <button
                  key={item.level}
                  type="button"
                  onClick={() => {
                    setTrafficLevel((curr) => (curr === item.level ? 'all' : item.level))
                    setPage(1)
                  }}
                  className={`text-left rounded-2xl border p-4 transition cursor-pointer ${item.borderTint} ${item.bgTint} ${
                    isSelected ? 'ring-2 ring-indigo-500 shadow-xs' : 'hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className={`text-sm font-bold ${item.textTint}`}>{item.label}</span>
                    <span className="text-[11px] font-medium text-slate-600">{item.rangeLabel}</span>
                  </div>
                  <div className="mt-4 space-y-2.5">
                    <div className="flex items-baseline justify-between border-b border-black/5 pb-1.5">
                      <span className="text-xs text-slate-600">MAE</span>
                      <span className="text-base font-bold text-slate-900 font-mono-num">
                        {formatNumber(item.mae, 2)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between border-b border-black/5 pb-1.5">
                      <span className="text-xs text-slate-600">RMSE</span>
                      <span className="text-base font-bold text-slate-900 font-mono-num">
                        {formatNumber(item.rmse, 2)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-slate-600">sMAPE</span>
                      <span className={`text-base font-extrabold font-mono-num ${item.textTint}`}>
                        {formatNumber(item.smape, 2)} %
                      </span>
                    </div>
                  </div>
                </button>
              )
            })}

            <div className="sm:col-span-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 flex items-start gap-3">
              <Info className="h-4.5 w-4.5 text-indigo-600 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700">
                <strong className="text-slate-900">Lecture clé :</strong> sur les axes à{' '}
                <strong className="text-rose-700">trafic élevé (≥ 4 220,0)</strong>, l’erreur absolue est logiquement
                plus forte (MAE <span className="font-mono-num font-semibold">853,59</span>, RMSE{' '}
                <span className="font-mono-num font-semibold">1 825,00</span>), mais l’erreur relative (
                <strong className="text-rose-700">sMAPE = 13,25 %</strong>) est nettement plus faible que sur le trafic
                faible (<strong className="text-sky-700">143,06 %</strong>), où des débits nocturnes proches de zéro
                amplifient mécaniquement les pourcentages.
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={TRAFFIC_LEVEL_H1_BENCHMARK}
                margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={48} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => [
                    name === 'sMAPE (%)' ? `${formatNumber(Number(value), 2)} %` : `${formatNumber(Number(value), 2)} véh/h`,
                    name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="mae" name="MAE" radius={[6, 6, 0, 0]} maxBarSize={32}>
                  {TRAFFIC_LEVEL_H1_BENCHMARK.map((entry) => (
                    <Cell key={entry.level} fill={entry.accentColor} />
                  ))}
                </Bar>
                <Bar dataKey="rmse" name="RMSE" fill="#94a3b8" radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Observations Table */}
      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Tableau des observations</h3>
            <p className="text-xs text-slate-500">
              {formatCompactInt(sortedTableRows.length)} lignes filtrées · Page {safePage} / {totalPages}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={sortedTableRows.length === 0}
              onClick={() =>
                exportPredictionsToCsv(
                  sortedTableRows,
                  effectiveSensor === 'ALL' ? 'predictions_bloc6_filtre.csv' : `predictions_${effectiveSensor.replace(/[^a-zA-Z0-9_-]/g, '_')}.csv`,
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Exporter CSV
            </button>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Préc.
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Suiv.
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50/90 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200/80">
                <th className="px-4 py-3 font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleSort('datetime')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    Datetime
                    <ArrowDownUp className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold">Capteur (detid)</th>
                <th className="px-4 py-3 font-semibold">Niveau</th>
                <th className="px-4 py-3 font-semibold text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('y_true')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    y_true
                    <ArrowDownUp className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold text-right">y_pred</th>
                <th className="px-4 py-3 font-semibold text-right">error</th>
                <th className="px-4 py-3 font-semibold text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('abs_error')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    abs_error
                    <ArrowDownUp className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pagedRows.map((row, idx) => {
                const lvl = getTrafficLevel(row.y_true)
                const badgeClass =
                  lvl === 'low'
                    ? 'bg-sky-50 text-sky-700 ring-sky-200'
                    : lvl === 'medium'
                      ? 'bg-amber-50 text-amber-700 ring-amber-200'
                      : 'bg-rose-50 text-rose-700 ring-rose-200'

                return (
                  <tr key={`${row.detid}-${row.datetime}-${idx}`} className="hover:bg-slate-50/70 transition">
                    <td className="px-4 py-2.5 font-mono-num text-xs text-slate-600 whitespace-nowrap">
                      {row.datetime}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs font-medium whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSelectSensorFromList(row.detid)}
                        className="text-indigo-700 hover:underline cursor-pointer"
                        title="Filtrer sur ce capteur"
                      >
                        {row.detid}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${badgeClass}`}
                      >
                        {getTrafficLevelLabel(lvl)}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                      {formatNumber(row.y_true, 1)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-medium text-indigo-700">
                      {formatNumber(row.y_pred, 1)}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right font-mono-num text-xs ${
                        row.error >= 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {row.error >= 0 ? '+' : ''}
                      {formatNumber(row.error, 1)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono-num font-semibold text-slate-700">
                      {formatNumber(row.abs_error, 1)}
                    </td>
                  </tr>
                )
              })}
              {pagedRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-500">
                    Aucune observation à afficher pour ce filtre.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
