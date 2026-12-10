import { AlertTriangle, Clock, CloudRain, Info, TrendingDown } from 'lucide-react'
import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { HOURLY_RAIN_PROFILE, SIMPSON_SUMMARY } from '../data/projectConstants'
import { formatCompactInt, formatNumber } from '../utils/metrics'

const QUICK_HOURS = [2, 8, 12, 16, 21] as const

export function RainAnalysisTab() {
  const [selectedHour, setSelectedHour] = useState<number>(16)
  const activeHourRow = HOURLY_RAIN_PROFILE[selectedHour] ?? HOURLY_RAIN_PROFILE[16]

  return (
    <div className="space-y-6">
      {/* Paradox Header & Summary KPIs */}
      <section className="rounded-2xl border border-amber-200/90 bg-gradient-to-br from-amber-50/70 via-white to-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/80 bg-amber-100/70 px-3 py-1 text-xs font-semibold text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" />
              Biais de confusion — Paradoxe de Simpson
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Pourquoi la pluie semble augmenter le trafic de +10,80 %… alors qu’elle le réduit en journée
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              En moyenne brute sur l’ensemble du jeu de données, le débit routier sous la pluie est supérieur de{' '}
              <strong className="text-amber-700 font-mono-num">
                +{formatNumber(SIMPSON_SUMMARY.rawGlobalDiffPct, 2)} %
              </strong>{' '}
              au débit par temps sec. Cet effet est un{' '}
              <strong className="text-slate-900">biais de confusion lié à l’heure de la journée</strong> : les épisodes
              pluvieux observés tombaient proportionnellement plus souvent durant les heures chargées de la journée que
              durant la nuit. Une fois l’heure contrôlée, l’effet disparaît ou s’inverse.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-amber-200 bg-white p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
              Écart brut global (biaisé)
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-amber-600 font-mono-num">
              +{formatNumber(SIMPSON_SUMMARY.rawGlobalDiffPct, 2)} %
            </div>
            <p className="mt-1 text-xs text-slate-500">Sans contrôle de l’heure de la journée</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Moyenne à heure égale
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-slate-900 font-mono-num">
              +{formatNumber(SIMPSON_SUMMARY.hourlyMeanDiffPct, 2)} %
            </div>
            <p className="mt-1 text-xs text-slate-500">Effet global quasi nul une fois stratifié</p>
          </div>

          <div className="rounded-xl border border-sky-200 bg-white p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-700">
              Médiane à heure égale
            </div>
            <div className="mt-1.5 text-2xl font-extrabold text-sky-700 font-mono-num">
              {formatNumber(SIMPSON_SUMMARY.hourlyMedianDiffPct, 2)} %
            </div>
            <p className="mt-1 text-xs text-slate-500">Légère baisse sur la majorité des créneaux</p>
          </div>

          <div className="rounded-xl border border-rose-200 bg-white p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-700">
              Baisses notables (16h &amp; 21h)
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedHour(16)}
                className={`rounded-lg px-2 py-1 text-left transition cursor-pointer ${
                  selectedHour === 16 ? 'bg-rose-100/80 ring-1 ring-rose-300' : 'bg-rose-50/70 hover:bg-rose-100/60'
                }`}
              >
                <div className="text-[10px] font-semibold text-rose-700">À 16h</div>
                <div className="text-base font-extrabold text-rose-600 font-mono-num">
                  {formatNumber(SIMPSON_SUMMARY.hour16DiffPct, 2)} %
                </div>
              </button>
              <button
                type="button"
                onClick={() => setSelectedHour(21)}
                className={`rounded-lg px-2 py-1 text-left transition cursor-pointer ${
                  selectedHour === 21 ? 'bg-rose-100/80 ring-1 ring-rose-300' : 'bg-rose-50/70 hover:bg-rose-100/60'
                }`}
              >
                <div className="text-[10px] font-semibold text-rose-700">À 21h</div>
                <div className="text-base font-extrabold text-rose-600 font-mono-num">
                  {formatNumber(SIMPSON_SUMMARY.hour21DiffPct, 2)} %
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Hour Inspector */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Inspecter une heure :
            </span>
            <div className="flex items-center gap-1.5">
              {QUICK_HOURS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setSelectedHour(h)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold font-mono-num transition cursor-pointer ${
                    selectedHour === h
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                  }`}
                >
                  {String(h).padStart(2, '0')}h
                </button>
              ))}
            </div>
            <input
              type="range"
              min={0}
              max={23}
              value={selectedHour}
              onChange={(e) => setSelectedHour(Number(e.target.value))}
              aria-label="Sélectionner l’heure à inspecter"
              className="w-32 sm:w-40 accent-indigo-600 cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-semibold text-slate-900 font-mono-num">
              {activeHourRow.label}
            </span>
            <span className="text-slate-600">
              Temps sec : <strong className="font-mono-num text-amber-700">{formatCompactInt(activeHourRow.noRain)}</strong> véh/h
            </span>
            <span className="text-slate-600">
              Pluie : <strong className="font-mono-num text-sky-700">{formatCompactInt(activeHourRow.rain)}</strong> véh/h
            </span>
            <span
              className={`rounded-full px-2.5 py-1 font-bold font-mono-num ${
                activeHourRow.diffPct < 0
                  ? 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200'
                  : 'bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200'
              }`}
            >
              {activeHourRow.diffPct >= 0 ? '+' : ''}
              {formatNumber(activeHourRow.diffPct, 2)} %
            </span>
            <span className="text-slate-500">
              Part pluie : <strong className="font-mono-num text-indigo-700">{formatNumber(activeHourRow.rainSharePct, 1)} %</strong>
            </span>
          </div>
        </div>
      </section>

      {/* Main Chart: 0h-23h Rain vs No Rain */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CloudRain className="h-5 w-5 text-sky-600" />
              Profil horaire moyen (0h–23h) : Rain vs No Rain
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Comparaison heure par heure du débit moyen à Londres. En journée chargée (7h–21h), la courbe Pluie passe
              sous la courbe Temps sec.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
              <TrendingDown className="h-3.5 w-3.5" />
              16h : -6,49 % · 21h : -6,74 %
            </span>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={HOURLY_RAIN_PROFILE} margin={{ top: 18, right: 16, left: 4, bottom: 4 }}>
              <defs>
                <linearGradient id="noRainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="rainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} width={52} />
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
                  if (name === 'noRain') return [`${formatCompactInt(num)} véh/h`, 'Temps sec (No Rain)']
                  return [`${formatCompactInt(num)} véh/h`, 'Pluie (Rain)']
                }}
                labelFormatter={(label) => {
                  const row = HOURLY_RAIN_PROFILE.find((r) => r.label === label)
                  const diffStr = row
                    ? ` (écart : ${row.diffPct >= 0 ? '+' : ''}${formatNumber(row.diffPct, 2)} %)`
                    : ''
                  return `Heure : ${label}${diffStr}`
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                formatter={(val) => (val === 'noRain' ? 'Temps sec (No Rain)' : 'Pluie (Rain)')}
              />
              <ReferenceLine
                x={activeHourRow.label}
                stroke="#4f46e5"
                strokeWidth={2}
                strokeDasharray="4 3"
                label={{
                  value: `${activeHourRow.label} (${activeHourRow.diffPct >= 0 ? '+' : ''}${formatNumber(activeHourRow.diffPct, 2)}%)`,
                  position: 'top',
                  fill: '#4338ca',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              />
              <Area
                type="monotone"
                dataKey="noRain"
                stroke="#d97706"
                strokeWidth={2.4}
                fill="url(#noRainGrad)"
                activeDot={{ r: 4, fill: '#d97706' }}
              />
              <Area
                type="monotone"
                dataKey="rain"
                stroke="#0284c7"
                strokeWidth={2.4}
                fill="url(#rainGrad)"
                activeDot={{ r: 4, fill: '#0284c7' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Bottom 2-column charts: Relative Diff by Hour + Rain Distribution by Hour */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">
              Écart relatif Rain vs No Rain à heure égale (%)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              En rose : créneaux où le débit baisse sous la pluie (journée et soirée). En bleu : heures creuses
              nocturnes où les faibles volumes amplifient les écarts relatifs.
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HOURLY_RAIN_PROFILE} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  unit="%"
                  width={44}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(val) => {
                    const num = Number(val)
                    return [`${num >= 0 ? '+' : ''}${formatNumber(num, 2)} %`, 'Écart Rain vs No Rain']
                  }}
                />
                <ReferenceLine y={0} stroke="#475569" strokeWidth={1.2} />
                <ReferenceLine y={SIMPSON_SUMMARY.hourlyMedianDiffPct} stroke="#0284c7" strokeDasharray="3 3" />
                <Bar dataKey="diffPct" radius={[4, 4, 0, 0]} maxBarSize={18}>
                  {HOURLY_RAIN_PROFILE.map((entry) => (
                    <Cell
                      key={entry.hour}
                      fill={
                        entry.hour === selectedHour
                          ? '#4f46e5'
                          : entry.hour === 16 || entry.hour === 21
                            ? '#be123c'
                            : entry.diffPct < 0
                              ? '#fb7185'
                              : '#38bdf8'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="h-4.5 w-4.5 text-indigo-600" />
              Mécanisme du biais de confusion
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Part des heures pluvieuses par créneau horaire : la pluie est sur-représentée entre 8h et 18h (heures à
              fort trafic).
            </p>
            <div className="h-48 w-full mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={HOURLY_RAIN_PROFILE} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} interval={2} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} axisLine={false} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#e2e8f0',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`${formatNumber(Number(val), 1)} %`, 'Part des épisodes pluvieux']}
                  />
                  <Bar dataKey="rainSharePct" fill="#6366f1" radius={[3, 3, 0, 0]} maxBarSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5 flex items-start gap-2.5">
            <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed text-slate-700">
              <strong className="text-slate-900">Impact modélisation :</strong> comme l’effet direct de la pluie à heure
              égale est faible par rapport à l’inertie temporelle (12h), le modèle{' '}
              <strong>GRU-12h (Sans pluie)</strong> généralise mieux sur le Bloc 6 (R²{' '}
              <span className="font-mono-num font-semibold">0,9582</span> vs{' '}
              <span className="font-mono-num font-semibold">0,9547</span> avec pluie).
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
