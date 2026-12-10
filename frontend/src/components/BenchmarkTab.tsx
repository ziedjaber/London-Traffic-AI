import { AlertCircle, ArrowDownUp, Award, BarChart3, Clock, Layers, Network, ZoomIn } from 'lucide-react'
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
import { BENCHMARK_MODELS, MULTI_HORIZON_METRICS } from '../data/projectConstants'
import type { ModelBenchmarkRow } from '../types/traffic'
import { formatNumber } from '../utils/metrics'

type BenchmarkMetric = 'rmse' | 'mae' | 'r2'
type FamilyFilter = 'ALL' | ModelBenchmarkRow['family']

export function BenchmarkTab() {
  const [metric, setMetric] = useState<BenchmarkMetric>('rmse')
  const [familyFilter, setFamilyFilter] = useState<FamilyFilter>('ALL')
  const [zoomTop8, setZoomTop8] = useState(false)

  const filteredModels = useMemo(() => {
    let base =
      familyFilter === 'ALL'
        ? BENCHMARK_MODELS
        : BENCHMARK_MODELS.filter((m) => m.family === familyFilter)

    if (zoomTop8 && familyFilter === 'ALL') {
      base = base.filter((m) => m.family !== 'Graph Neural Network')
    }

    return [...base].sort((a, b) => {
      if (metric === 'r2') return b.r2 - a.r2
      return a[metric] - b[metric]
    })
  }, [metric, familyFilter, zoomTop8])

  const xAxisDomain = useMemo((): [number, number | 'auto'] => {
    if (metric === 'r2') {
      return zoomTop8 && familyFilter === 'ALL' ? [0.92, 0.97] : [0, 1]
    }
    return [0, 'auto']
  }, [metric, zoomTop8, familyFilter])

  const getBarColor = (row: ModelBenchmarkRow) => {
    if (row.isSelected) return '#4f46e5' // Indigo for selected GRU-12h
    if (row.family === 'Graph Neural Network') return '#e11d48' // Rose for GNN underperformance
    if (row.family === 'Deep Learning (RNN)') return '#0ea5e9' // Sky for other RNNs
    return '#64748b' // Slate for classical ML
  }

  return (
    <div className="space-y-6">
      {/* Benchmark Chart Section */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              Benchmark des 10 modèles sur le Bloc 6 (Test figé)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Comparaison homogène des modèles Deep Learning (RNN), Machine Learning tabulaire et GNN.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Metric switcher */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              {(
                [
                  { id: 'rmse', label: 'RMSE' },
                  { id: 'mae', label: 'MAE' },
                  { id: 'r2', label: 'R²' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetric(m.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    metric === m.id
                      ? 'bg-white text-indigo-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Zoom Top 8 button */}
            {familyFilter === 'ALL' && (
              <button
                type="button"
                onClick={() => setZoomTop8((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  zoomTop8
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
                title="Masquer les 2 GNN pour mieux distinguer les écarts entre les 8 meilleurs modèles"
              >
                <ZoomIn className="h-3.5 w-3.5" />
                {zoomTop8 ? 'Top 8 actif (sans GNN)' : 'Zoom Top 8'}
              </button>
            )}

            {/* Family filter */}
            <select
              aria-label="Filtrer par famille de modèles"
              value={familyFilter}
              onChange={(e) => {
                setFamilyFilter(e.target.value as FamilyFilter)
                if (e.target.value !== 'ALL') setZoomTop8(false)
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-400 focus:outline-none"
            >
              <option value="ALL">Toutes les familles (10)</option>
              <option value="Deep Learning (RNN)">Deep Learning — RNN (4)</option>
              <option value="Machine Learning">Machine Learning (4)</option>
              <option value="Graph Neural Network">Graph Neural Network (2)</option>
            </select>
          </div>
        </div>

        {/* Color Legend */}
        <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-indigo-600" />
            Modèle retenu (GRU-12h Sans pluie)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" />
            Autres RNN (GRU / LSTM)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-slate-500" />
            Machine Learning tabulaire
          </span>
          {!zoomTop8 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-rose-600" />
              GNN (sous-performance)
            </span>
          )}
        </div>

        <div className={zoomTop8 ? 'h-80 w-full' : 'h-96 w-full'}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={filteredModels}
              layout="vertical"
              margin={{ top: 4, right: 28, left: 12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={false}
                domain={xAxisDomain}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={195}
                tick={{ fontSize: 11, fill: '#1e293b', fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderColor: '#e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px -5px rgb(15 23 42 / 0.1)',
                  fontSize: '12px',
                }}
                formatter={(value) => {
                  const num = Number(value)
                  if (metric === 'r2') return [formatNumber(num, 4), 'R²']
                  return [`${formatNumber(num, 2)} véh/h`, metric.toUpperCase()]
                }}
              />
              <Bar dataKey={metric} radius={[0, 6, 6, 0]} maxBarSize={24}>
                {filteredModels.map((entry) => (
                  <Cell key={entry.id} fill={getBarColor(entry)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Complete Comparative Table */}
      <section className="rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Tableau comparatif complet (Bloc 6)</h3>
            <p className="text-xs text-slate-500">
              Clique sur MAE, RMSE ou R² pour trier · {filteredModels.length} modèles affichés
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <Award className="h-3.5 w-3.5" />
            10 modèles évalués
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200/80">
                <th className="px-4 py-3 font-semibold">Modèle</th>
                <th className="px-4 py-3 font-semibold">Famille</th>
                <th className="px-4 py-3 font-semibold text-right">
                  <button
                    type="button"
                    onClick={() => setMetric('mae')}
                    className={`inline-flex items-center gap-1 cursor-pointer ${
                      metric === 'mae' ? 'text-indigo-700' : 'hover:text-slate-900'
                    }`}
                  >
                    MAE
                    <ArrowDownUp className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold text-right">
                  <button
                    type="button"
                    onClick={() => setMetric('rmse')}
                    className={`inline-flex items-center gap-1 cursor-pointer ${
                      metric === 'rmse' ? 'text-indigo-700' : 'hover:text-slate-900'
                    }`}
                  >
                    RMSE
                    <ArrowDownUp className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold text-right">
                  <button
                    type="button"
                    onClick={() => setMetric('r2')}
                    className={`inline-flex items-center gap-1 cursor-pointer ${
                      metric === 'r2' ? 'text-indigo-700' : 'hover:text-slate-900'
                    }`}
                  >
                    R²
                    <ArrowDownUp className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold">Analyse</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredModels.map((row) => (
                <tr
                  key={row.id}
                  className={
                    row.isSelected
                      ? 'bg-indigo-50/50 hover:bg-indigo-50/80'
                      : row.family === 'Graph Neural Network'
                        ? 'bg-rose-50/30 hover:bg-rose-50/60'
                        : 'hover:bg-slate-50/70'
                  }
                >
                  <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span>{row.name}</span>
                      {row.isSelected && (
                        <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          Retenu
                        </span>
                      )}
                      {row.id === 'gru-24h-rain' && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          Best MAE
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        row.family === 'Deep Learning (RNN)'
                          ? 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200'
                          : row.family === 'Machine Learning'
                            ? 'bg-slate-100 text-slate-700'
                            : 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
                      }`}
                    >
                      {row.family}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num font-semibold text-slate-800">
                    {formatNumber(row.mae, 2)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono-num font-semibold text-slate-800">
                    {formatNumber(row.rmse, 2)}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-mono-num font-bold ${
                      row.r2 >= 0.95
                        ? 'text-emerald-700'
                        : row.r2 >= 0.9
                          ? 'text-slate-700'
                          : 'text-rose-600'
                    }`}
                  >
                    {formatNumber(row.r2, 4)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Multi-Horizon & GNN Analysis Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Multi-Horizon Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <Clock className="h-5 w-5 text-indigo-600" />
                Évolution Multi-horizon (H+1 → H+3 → H+6)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Dégradation progressive de la précision à mesure que l’horizon de prévision s’éloigne.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-5">
            {MULTI_HORIZON_METRICS.map((h) => (
              <div key={h.horizon} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                <div className="text-xs font-bold text-indigo-700">{h.horizon}</div>
                <div className="mt-2 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">MAE</span>
                    <span className="font-mono-num font-semibold text-slate-900">{formatNumber(h.mae, 2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">RMSE</span>
                    <span className="font-mono-num font-semibold text-slate-900">{formatNumber(h.rmse, 2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">R²</span>
                    <span className="font-mono-num font-bold text-emerald-700">{formatNumber(h.r2, 4)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={MULTI_HORIZON_METRICS} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="horizon" tick={{ fontSize: 12, fill: '#1e293b', fontWeight: 600 }} axisLine={false} tickLine={false} />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0.65, 0.95]}
                  tick={{ fontSize: 11, fill: '#059669' }}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(value, name) => {
                    const num = Number(value)
                    if (name === 'R²') return [formatNumber(num, 4), 'R²']
                    return [`${formatNumber(num, 2)} véh/h`, name]
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar yAxisId="left" dataKey="mae" name="MAE" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={36} />
                <Bar yAxisId="left" dataKey="rmse" name="RMSE" fill="#cbd5e1" radius={[6, 6, 0, 0]} maxBarSize={36} />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="r2"
                  name="R²"
                  stroke="#059669"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#059669' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GNN Underperformance Analysis Note */}
        <div className="lg:col-span-5 rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/50 via-white to-white p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700">
              <Network className="h-3.5 w-3.5" />
              Diagnostic GNN
            </div>
            <h3 className="mt-3 text-lg font-bold text-slate-900">
              Pourquoi <code className="font-mono text-base">GNN_LSTM</code> et{' '}
              <code className="font-mono text-base">SpatialGNN</code> ont sous-performé ?
            </h3>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600">
              Avec un R² d’environ <strong className="font-mono-num text-rose-700">0,49</strong> (MAE &gt; 1 389), les
              architectures à graphes restent nettement en retrait face au GRU-12h (R²{' '}
              <span className="font-mono-num font-semibold text-slate-900">0,9582</span>) et aux modèles tabulaires
              classiques. Deux facteurs structurels expliquent cet écart :
            </p>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-rose-200/70 bg-white p-3.5 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-900">1. Absence de topologie routière réelle</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    Le jeu de données ne fournit pas le graphe orienté des axes routiers (sens de circulation,
                    connectivité amont/aval, échangeurs). Une matrice d’adjacence approximée par proximité géographique
                    connecte des capteurs qui ne partagent pas le même flux routier.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-rose-200/70 bg-white p-3.5 flex items-start gap-2.5">
                <Layers className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-slate-900">2. Faible nombre de snapshots spatio-temporels</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    Contrairement au GRU entraîné capteur par capteur (des millions de séquences locales), un GNN
                    consomme un instantané complet du réseau de 4 782 nœuds par pas de temps, ce qui réduit fortement le
                    nombre d’exemples d’entraînement disponibles et limite la convergence.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-rose-100 text-xs text-slate-500">
            <strong className="text-slate-700">Conclusion :</strong> sans graphe routier réel (OpenStreetMap / TfL) ni
            historique multi-années dense, la modélisation temporelle par capteur (
            <strong className="text-indigo-700">GRU-12h</strong>) reste nettement supérieure.
          </div>
        </div>
      </section>
    </div>
  )
}
