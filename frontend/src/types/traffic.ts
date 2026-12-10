export type TrafficLevel = 'all' | 'low' | 'medium' | 'high'

export interface PredictionRow {
  block: number
  detid: string
  datetime: string
  y_true: number
  y_pred: number
  error: number
  abs_error: number
}

export interface ModelConfig {
  model_name: string
  architecture: string
  horizon_hours: number
  lookback_hours: number
  use_rain: boolean
  train_blocks: number[]
  val_blocks: number[]
  test_blocks: number[]
  common_sensors: number
  total_sensors: number
  metrics: {
    mae: number
    rmse: number
    r2: number
  }
  gru24_mae?: number
}

export interface DynamicMetrics {
  count: number
  mae: number
  rmse: number
  smape: number
  r2: number | null
  meanTrue: number
  meanPred: number
  bias: number
}

export interface SensorSummary {
  detid: string
  count: number
  meanTrue: number
  mae: number
  rmse: number
  smape: number
  dominantLevel: Exclude<TrafficLevel, 'all'>
}

export interface ModelBenchmarkRow {
  id: string
  name: string
  family: 'Deep Learning (RNN)' | 'Machine Learning' | 'Graph Neural Network'
  usesRain: boolean | null
  mae: number
  rmse: number
  r2: number
  isSelected?: boolean
  note?: string
}

export interface HorizonMetricRow {
  horizon: string
  hours: number
  mae: number
  rmse: number
  r2: number
}

export interface HourlyRainRow {
  hour: number
  label: string
  noRain: number
  rain: number
  diffPct: number
  rainSharePct: number
}

export interface TrafficLevelBenchmark {
  level: Exclude<TrafficLevel, 'all'>
  label: string
  rangeLabel: string
  mae: number
  rmse: number
  smape: number
  accentColor: string
  bgTint: string
  borderTint: string
  textTint: string
}
