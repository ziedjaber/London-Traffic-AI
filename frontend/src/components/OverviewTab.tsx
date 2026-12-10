import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  CloudRain,
  Cpu,
  GitBranch,
  Layers,
  Radar,
  ShieldCheck,
} from 'lucide-react'
import { METHODOLOGY_BLOCKS } from '../data/projectConstants'
import type { ModelConfig } from '../types/traffic'
import { formatCompactInt, formatNumber } from '../utils/metrics'

interface OverviewTabProps {
  config: ModelConfig
  onNavigate: (tab: 'explorer' | 'rain' | 'benchmark') => void
}

export function OverviewTab({ config, onNavigate }: OverviewTabProps) {
  const sensorRetentionPct = (config.common_sensors / config.total_sensors) * 100

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-50/80 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 right-32 h-48 w-48 rounded-full bg-sky-50/80 blur-2xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Award className="h-3.5 w-3.5" />
              Modèle retenu : {config.architecture}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Prévision du trafic routier à Londres sous la pluie
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              Étude Deep Learning &amp; Data Science sur le jeu{' '}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-800">
                IUTF_Traffic_Rainfall_London.csv
              </code>
              . Protocole strict sans fuite temporelle sur 7 blocs continus et 4 782 capteurs communs, évaluant
              l’apport réel de la pluviométrie face aux dynamiques temporelles du trafic urbain.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('explorer')}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 cursor-pointer"
            >
              Explorer les prédictions
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('rain')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              <CloudRain className="h-4 w-4 text-sky-600" />
              Paradoxe de Simpson
            </button>
          </div>
        </div>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-white to-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
              R² — GRU-12h (Sans pluie)
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-mono-num">
              {formatNumber(config.metrics.r2, 4)}
            </span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              Meilleur R²
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            95,82 % de la variance du débit routier expliquée sur le Bloc 6 figé.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              RMSE — GRU-12h (Sans pluie)
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Cpu className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-mono-num">
              {formatNumber(config.metrics.rmse, 2)}
            </span>
            <span className="text-xs font-medium text-slate-400">véh/h</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Meilleure robustesse globale aux pics de trafic parmi les 10 modèles testés.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              MAE — GRU-12h (Sans pluie)
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Layers className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-mono-num">
              {formatNumber(config.metrics.mae, 2)}
            </span>
            <span className="text-xs font-medium text-slate-400">véh/h</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Erreur absolue moyenne contenue sur l’ensemble des capteurs du Bloc 6.
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/60 via-white to-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              MAE — GRU-24h (Avec pluie)
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 font-mono-num">
              {formatNumber(config.gru24_mae ?? 329.18, 2)}
            </span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              Meilleure MAE
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Fenêtre 24h plus fine en MAE (-27,75), mais RMSE supérieure (725,47 vs 677,38).
          </p>
        </div>
      </section>

      {/* Methodology without Temporal Leakage */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-indigo-600" />
                Méthodologie anti-fuite temporelle (7 blocs continus)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Aucune fenêtre glissante ne traverse une interruption de mesure ; le découpage chronologique est figé.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
              <GitBranch className="h-3.5 w-3.5 text-slate-500" />
              Split figé : 0–4 / 5 / 6
            </span>
          </div>

          {/* 7 Blocks Visual Timeline */}
          <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
            {METHODOLOGY_BLOCKS.map((b) => (
              <div
                key={b.id}
                className={`rounded-xl border p-3 transition ${
                  b.split === 'Train'
                    ? 'border-indigo-200 bg-indigo-50/50'
                    : b.split === 'Validation'
                      ? 'border-amber-200 bg-amber-50/60'
                      : 'border-emerald-300 bg-emerald-50/70 ring-1 ring-emerald-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{b.label}</span>
                  <span className={`h-2 w-2 rounded-full ${b.color}`} />
                </div>
                <div
                  className={`mt-2 text-[11px] font-semibold uppercase tracking-wide ${
                    b.split === 'Train'
                      ? 'text-indigo-700'
                      : b.split === 'Validation'
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                  }`}
                >
                  {b.split}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-500">{b.role}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100">
            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="text-xs font-semibold text-indigo-700">1. Continuité stricte</div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Les séquences d’entrée (12h ou 24h) sont construites à l’intérieur de chaque bloc continu, sans jamais
                enjamber une coupure temporelle.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="text-xs font-semibold text-amber-700">2. Validation isolée (Bloc 5)</div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Le Bloc 5 sert exclusivement au réglage des hyperparamètres, au choix de la fenêtre temporelle et à
                l’early stopping.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5">
              <div className="text-xs font-semibold text-emerald-700">3. Test final figé (Bloc 6)</div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Tous les modèles (RNN, ML tabulaire, GNN) sont comparés sur le même Bloc 6 jamais vu à l’entraînement.
              </p>
            </div>
          </div>
        </div>

        {/* Sensor Coverage Card */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Radar className="h-5 w-5 text-sky-600" />
              Couverture des capteurs
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Sélection des capteurs présents de manière cohérente sur l’ensemble des blocs.
            </p>

            <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-slate-900 font-mono-num">
                  {formatCompactInt(config.common_sensors)}
                </span>
                <span className="text-sm font-bold text-indigo-600 font-mono-num">
                  {formatNumber(sensorRetentionPct, 2)} %
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                capteurs communs retenus sur{' '}
                <span className="font-mono-num font-semibold text-slate-700">
                  {formatCompactInt(config.total_sensors)}
                </span>{' '}
                capteurs initiaux
              </p>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-500"
                  style={{ width: `${Math.min(100, sensorRetentionPct)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 text-xs text-slate-600">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>Évite les biais liés à l’apparition ou la panne de boucles inductives entre Train et Test.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                Architecture retenue : <strong className="text-slate-800">{config.model_name}</strong> (lookback{' '}
                {config.lookback_hours}h, horizon H+{config.horizon_hours}).
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Navigation Highlights */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('explorer')}
          className="group text-left rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-indigo-300 hover:shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Onglet 2</span>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
          </div>
          <h3 className="mt-2 text-base font-bold text-slate-900">Explorateur par capteur (detid)</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Comparez <code className="font-mono">y_true</code> et <code className="font-mono">y_pred</code> dans le
            temps, filtrez par régime de trafic (Faible / Moyen / Élevé) et inspectez l’analyse H+1.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('rain')}
          className="group text-left rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-sky-300 hover:shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-600">Onglet 3</span>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-sky-600" />
          </div>
          <h3 className="mt-2 text-base font-bold text-slate-900">Pluie vs Trafic (Paradoxe de Simpson)</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Comprenez pourquoi un écart brut de +10,80 % masque en réalité une baisse à heure égale (-6,49 % à 16h,
            -6,74 % à 21h).
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('benchmark')}
          className="group text-left rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-emerald-300 hover:shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Onglet 4</span>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
          </div>
          <h3 className="mt-2 text-base font-bold text-slate-900">Benchmark &amp; Multi-horizon</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Comparez les 10 modèles sur le Bloc 6, la dégradation H+1 → H+6 et les limites des approches GNN.
          </p>
        </button>
      </section>
    </div>
  )
}
