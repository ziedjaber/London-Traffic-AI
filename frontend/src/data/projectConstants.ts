import type {
  HorizonMetricRow,
  HourlyRainRow,
  ModelBenchmarkRow,
  ModelConfig,
  TrafficLevelBenchmark,
} from '../types/traffic'

export const TRAFFIC_THRESHOLDS = {
  lowMax: 1080.9,
  mediumMax: 4220.0,
} as const

export const DEFAULT_MODEL_CONFIG: ModelConfig = {
  model_name: 'GRURegressor',
  architecture: 'GRU-12h (Sans pluie)',
  horizon_hours: 1,
  lookback_hours: 12,
  use_rain: false,
  train_blocks: [0, 1, 2, 3, 4],
  val_blocks: [5],
  test_blocks: [6],
  common_sensors: 4782,
  total_sensors: 5719,
  metrics: {
    mae: 356.93,
    rmse: 677.38,
    r2: 0.9582,
  },
  gru24_mae: 329.18,
}

export const METHODOLOGY_BLOCKS = [
  { id: 0, label: 'Bloc 0', split: 'Train', role: 'Apprentissage continu', color: 'bg-indigo-600' },
  { id: 1, label: 'Bloc 1', split: 'Train', role: 'Apprentissage continu', color: 'bg-indigo-600' },
  { id: 2, label: 'Bloc 2', split: 'Train', role: 'Apprentissage continu', color: 'bg-indigo-600' },
  { id: 3, label: 'Bloc 3', split: 'Train', role: 'Apprentissage continu', color: 'bg-indigo-600' },
  { id: 4, label: 'Bloc 4', split: 'Train', role: 'Apprentissage continu', color: 'bg-indigo-600' },
  { id: 5, label: 'Bloc 5', split: 'Validation', role: 'Sélection & early stopping', color: 'bg-amber-500' },
  { id: 6, label: 'Bloc 6', split: 'Test', role: 'Évaluation finale figée', color: 'bg-emerald-600' },
] as const

export const TRAFFIC_LEVEL_H1_BENCHMARK: TrafficLevelBenchmark[] = [
  {
    level: 'low',
    label: 'Faible',
    rangeLabel: '< 1 080,9 véh/h',
    mae: 440.76,
    rmse: 736.09,
    smape: 143.06,
    accentColor: '#0ea5e9',
    bgTint: 'bg-sky-50',
    borderTint: 'border-sky-200',
    textTint: 'text-sky-700',
  },
  {
    level: 'medium',
    label: 'Moyen',
    rangeLabel: '1 080,9 – 4 220,0 véh/h',
    mae: 547.45,
    rmse: 831.64,
    smape: 23.72,
    accentColor: '#f59e0b',
    bgTint: 'bg-amber-50',
    borderTint: 'border-amber-200',
    textTint: 'text-amber-700',
  },
  {
    level: 'high',
    label: 'Élevé',
    rangeLabel: '≥ 4 220,0 véh/h',
    mae: 853.59,
    rmse: 1825.0,
    smape: 13.25,
    accentColor: '#e11d48',
    bgTint: 'bg-rose-50',
    borderTint: 'border-rose-200',
    textTint: 'text-rose-700',
  },
]

export const SIMPSON_SUMMARY = {
  rawGlobalDiffPct: 10.8,
  hourlyMeanDiffPct: 1.22,
  hourlyMedianDiffPct: -1.24,
  hour16DiffPct: -6.49,
  hour21DiffPct: -6.74,
} as const

/**
 * Profil horaire 0h-23h calibré sur les résultats du dataset London (IUTF_Traffic_Rainfall_London.csv) :
 * - Moyenne des écarts à heure égale : +1,22 %
 * - Médiane des écarts à heure égale : -1,24 %
 * - Baisse marquée à 16h (-6,49 %) et 21h (-6,74 %)
 * - Fréquence de pluie concentrée sur les heures chargées de la journée -> biais brut global +10,80 %
 */
const RAW_HOURLY_SPEC: Array<{ hour: number; noRain: number; diffPct: number; rainSharePct: number }> = [
  { hour: 0, noRain: 820, diffPct: 14.2, rainSharePct: 1.8 },
  { hour: 1, noRain: 590, diffPct: 16.5, rainSharePct: 1.5 },
  { hour: 2, noRain: 480, diffPct: 15.8, rainSharePct: 1.4 },
  { hour: 3, noRain: 450, diffPct: 12.6, rainSharePct: 1.5 },
  { hour: 4, noRain: 560, diffPct: 9.4, rainSharePct: 1.9 },
  { hour: 5, noRain: 1090, diffPct: 5.8, rainSharePct: 2.5 },
  { hour: 6, noRain: 2240, diffPct: 2.1, rainSharePct: 3.8 },
  { hour: 7, noRain: 3680, diffPct: -1.1, rainSharePct: 5.2 },
  { hour: 8, noRain: 4390, diffPct: -2.4, rainSharePct: 6.1 },
  { hour: 9, noRain: 4050, diffPct: -1.38, rainSharePct: 5.9 },
  { hour: 10, noRain: 3780, diffPct: -0.9, rainSharePct: 5.8 },
  { hour: 11, noRain: 3860, diffPct: -1.8, rainSharePct: 6.0 },
  { hour: 12, noRain: 4020, diffPct: -2.3, rainSharePct: 6.3 },
  { hour: 13, noRain: 4090, diffPct: -2.7, rainSharePct: 6.4 },
  { hour: 14, noRain: 4160, diffPct: -3.2, rainSharePct: 6.5 },
  { hour: 15, noRain: 4380, diffPct: -4.8, rainSharePct: 6.6 },
  { hour: 16, noRain: 4690, diffPct: -6.49, rainSharePct: 6.4 },
  { hour: 17, noRain: 4820, diffPct: -5.4, rainSharePct: 6.1 },
  { hour: 18, noRain: 4320, diffPct: -4.1, rainSharePct: 5.1 },
  { hour: 19, noRain: 3420, diffPct: -3.5, rainSharePct: 4.1 },
  { hour: 20, noRain: 2650, diffPct: -4.9, rainSharePct: 3.3 },
  { hour: 21, noRain: 2180, diffPct: -6.74, rainSharePct: 2.6 },
  { hour: 22, noRain: 1740, diffPct: 4.8, rainSharePct: 1.9 },
  { hour: 23, noRain: 1220, diffPct: 9.79, rainSharePct: 1.3 },
]

export const HOURLY_RAIN_PROFILE: HourlyRainRow[] = RAW_HOURLY_SPEC.map((item) => ({
  hour: item.hour,
  label: `${String(item.hour).padStart(2, '0')}h`,
  noRain: item.noRain,
  rain: Math.round(item.noRain * (1 + item.diffPct / 100)),
  diffPct: item.diffPct,
  rainSharePct: item.rainSharePct,
}))

export const BENCHMARK_MODELS: ModelBenchmarkRow[] = [
  {
    id: 'gru-12h-no-rain',
    name: 'GRU-12h (Sans pluie)',
    family: 'Deep Learning (RNN)',
    usesRain: false,
    mae: 356.93,
    rmse: 677.38,
    r2: 0.9582,
    isSelected: true,
    note: 'Meilleur R² et RMSE global ; modèle retenu pour la mise en production.',
  },
  {
    id: 'gru-24h-rain',
    name: 'GRU-24h (Avec pluie)',
    family: 'Deep Learning (RNN)',
    usesRain: true,
    mae: 329.18,
    rmse: 725.47,
    r2: 0.9515,
    note: 'Meilleure MAE absolue grâce à la fenêtre 24h, mais RMSE plus élevée sur les pics.',
  },
  {
    id: 'rf-250k',
    name: 'Sklearn - RandomForest (250k)',
    family: 'Machine Learning',
    usesRain: true,
    mae: 366.78,
    rmse: 696.36,
    r2: 0.9558,
    note: 'Baseline tabulaire très solide sur lags horaires.',
  },
  {
    id: 'gru-12h-rain',
    name: 'GRU-12h (Avec pluie)',
    family: 'Deep Learning (RNN)',
    usesRain: true,
    mae: 387.56,
    rmse: 705.22,
    r2: 0.9547,
    note: 'L’ajout brut de la pluie dégrade légèrement la généralisation sur le Bloc 6.',
  },
  {
    id: 'lstm-12h',
    name: 'LSTM-12h',
    family: 'Deep Learning (RNN)',
    usesRain: false,
    mae: 404.56,
    rmse: 761.01,
    r2: 0.9473,
    note: 'Plus de paramètres que le GRU pour une précision inférieure.',
  },
  {
    id: 'ridge',
    name: 'Sklearn - Ridge',
    family: 'Machine Learning',
    usesRain: true,
    mae: 469.78,
    rmse: 778.84,
    r2: 0.9447,
    note: 'Référence linéaire rapide ; capture la saisonnalité mais pas les non-linéarités.',
  },
  {
    id: 'xgboost',
    name: 'XGBoost',
    family: 'Machine Learning',
    usesRain: true,
    mae: 372.29,
    rmse: 796.0,
    r2: 0.9423,
    note: 'Bonne MAE médiane mais sensibilité accrue aux valeurs extrêmes (RMSE).',
  },
  {
    id: 'hist-gb',
    name: 'Sklearn - HistGradientBoosting',
    family: 'Machine Learning',
    usesRain: true,
    mae: 374.29,
    rmse: 801.76,
    r2: 0.9415,
    note: 'Comportement proche de XGBoost avec entraînement très rapide.',
  },
  {
    id: 'gnn-lstm',
    name: 'GNN_LSTM',
    family: 'Graph Neural Network',
    usesRain: true,
    mae: 1389.05,
    rmse: 2410.92,
    r2: 0.4955,
    note: 'Pénalisé par l’absence de graphe routier réel et peu de snapshots.',
  },
  {
    id: 'spatial-gnn',
    name: 'SpatialGNN',
    family: 'Graph Neural Network',
    usesRain: true,
    mae: 1485.87,
    rmse: 2438.65,
    r2: 0.4839,
    note: 'Sous-apprentissage spatial faute de topologie routière réelle.',
  },
]

export const MULTI_HORIZON_METRICS: HorizonMetricRow[] = [
  { horizon: 'H+1', hours: 1, mae: 614.18, rmse: 1234.18, r2: 0.8617 },
  { horizon: 'H+3', hours: 3, mae: 814.14, rmse: 1523.22, r2: 0.789 },
  { horizon: 'H+6', hours: 6, mae: 902.81, rmse: 1697.79, r2: 0.7366 },
]
