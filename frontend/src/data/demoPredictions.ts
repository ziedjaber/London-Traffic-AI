import type { PredictionRow } from '../types/traffic'

interface DemoSensorSpec {
  detid: string
  baseFlow: number
  amplitude: number
  morningBoost: number
  eveningBoost: number
  noiseScale: number
  phaseOffset: number
}

const DEMO_SENSORS: DemoSensorSpec[] = [
  // Capteurs à débit élevé (grands axes / rocades de Londres)
  { detid: 'WEST_A40/088a1', baseFlow: 3200, amplitude: 2900, morningBoost: 1350, eveningBoost: 1550, noiseScale: 420, phaseOffset: 0.1 },
  { detid: 'NORT_M01/311d2', baseFlow: 3450, amplitude: 3100, morningBoost: 1480, eveningBoost: 1620, noiseScale: 460, phaseOffset: -0.2 },
  { detid: 'EAST_A13/204c1', baseFlow: 2950, amplitude: 2700, morningBoost: 1220, eveningBoost: 1400, noiseScale: 390, phaseOffset: 0.3 },
  { detid: 'SOUT_A02/156b2', baseFlow: 3100, amplitude: 2800, morningBoost: 1290, eveningBoost: 1490, noiseScale: 430, phaseOffset: -0.1 },
  { detid: 'CNTR_A04/012e1', baseFlow: 2750, amplitude: 2550, morningBoost: 1180, eveningBoost: 1320, noiseScale: 370, phaseOffset: 0.2 },

  // Capteurs à débit moyen (artères urbaines & inner ring)
  { detid: 'CNTR_N00/017e1', baseFlow: 1480, amplitude: 1450, morningBoost: 720, eveningBoost: 810, noiseScale: 280, phaseOffset: 0.0 },
  { detid: 'CNTR_N04/122b2', baseFlow: 1650, amplitude: 1580, morningBoost: 690, eveningBoost: 850, noiseScale: 310, phaseOffset: 0.15 },
  { detid: 'SOUT_A23/045f1', baseFlow: 1320, amplitude: 1280, morningBoost: 620, eveningBoost: 740, noiseScale: 265, phaseOffset: -0.25 },
  { detid: 'WEST_A31/094c3', baseFlow: 1540, amplitude: 1420, morningBoost: 760, eveningBoost: 790, noiseScale: 295, phaseOffset: 0.25 },
  { detid: 'EAST_A12/178a2', baseFlow: 1210, amplitude: 1180, morningBoost: 590, eveningBoost: 680, noiseScale: 250, phaseOffset: -0.15 },
  { detid: 'NORT_A10/209d1', baseFlow: 1410, amplitude: 1350, morningBoost: 670, eveningBoost: 730, noiseScale: 275, phaseOffset: 0.05 },

  // Capteurs à débit faible (voirie secondaire / quartiers résidentiels)
  { detid: 'CNTR_N11/034a1', baseFlow: 310, amplitude: 390, morningBoost: 240, eveningBoost: 260, noiseScale: 165, phaseOffset: 0.2 },
  { detid: 'SOUT_B21/077c2', baseFlow: 245, amplitude: 330, morningBoost: 190, eveningBoost: 225, noiseScale: 145, phaseOffset: -0.2 },
  { detid: 'WEST_B45/112f1', baseFlow: 380, amplitude: 430, morningBoost: 260, eveningBoost: 290, noiseScale: 175, phaseOffset: 0.1 },
  { detid: 'EAST_B14/063e2', baseFlow: 280, amplitude: 350, morningBoost: 210, eveningBoost: 240, noiseScale: 155, phaseOffset: -0.1 },
]

function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (1664525 * state + 1013904223) >>> 0
    return state / 4294967296
  }
}

function gaussian(rand: () => number): number {
  const u1 = Math.max(rand(), 1e-7)
  const u2 = rand()
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
}

function formatIsoHour(baseUtcMs: number, offsetHours: number): string {
  const d = new Date(baseUtcMs + offsetHours * 3600 * 1000)
  const yyyy = d.getUTCFullYear()
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(d.getUTCDate()).padStart(2, '0')
  const hh = String(d.getUTCHours()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd} ${hh}:00:00`
}

/**
 * Génère un jeu de démonstration déterministe et réaliste simulant
 * `saved_model_gru/predictions_bloc6_gru.csv` (Bloc 6 — Test figé)
 * sur 72 heures consécutives pour 15 capteurs représentatifs des 3 niveaux de trafic.
 */
export function generateDemoBloc6Predictions(): PredictionRow[] {
  const rand = seededRandom(20260606)
  const startUtc = Date.UTC(2015, 4, 18, 0, 0, 0) // Lundi 18 mai 2015 00:00 UTC (Bloc 6)
  const totalHours = 72
  const rows: PredictionRow[] = []

  for (const sensor of DEMO_SENSORS) {
    let prevResidual = 0

    for (let h = 0; h < totalHours; h++) {
      const hourOfDay = h % 24
      const dayIndex = Math.floor(h / 24)
      const dayFactor = dayIndex === 2 ? 1.03 : dayIndex === 1 ? 0.99 : 1.0

      // Profil diurne bimodal typique de Londres (pics 8h et 17h)
      const nightTrough = Math.max(0.14, 0.52 - 0.42 * Math.cos(((hourOfDay - 3) / 24) * 2 * Math.PI))
      const morningPeak = Math.exp(-Math.pow((hourOfDay - (8.1 + sensor.phaseOffset)) / 2.1, 2))
      const eveningPeak = Math.exp(-Math.pow((hourOfDay - (17.2 + sensor.phaseOffset)) / 2.4, 2))
      const middayPlateau = Math.exp(-Math.pow((hourOfDay - 12.8) / 3.2, 2)) * 0.48

      const deterministicFlow =
        (sensor.baseFlow * nightTrough +
          sensor.amplitude * (0.28 * middayPlateau) +
          sensor.morningBoost * morningPeak +
          sensor.eveningBoost * eveningPeak) *
        dayFactor

      // Variation réelle de trafic + événements ponctuels (incidents / averses)
      const isSpike = rand() < 0.038
      const eventShock = isSpike ? (rand() < 0.55 ? -1 : 1) * sensor.noiseScale * (1.8 + rand() * 1.4) : 0
      const trueNoise = gaussian(rand) * (sensor.noiseScale * 0.42) + eventShock
      const yTrue = Math.max(25, Math.round((deterministicFlow + trueNoise) * 10) / 10)

      // Prédiction GRU-12h : suit finement la dynamique mais amortit légèrement les chocs soudains
      const modelNoise = gaussian(rand) * (sensor.noiseScale * 0.62) + prevResidual * 0.28
      const shockLag = eventShock * 0.68
      const yPredRaw = yTrue - shockLag + modelNoise
      const yPred = Math.max(20, Math.round(yPredRaw * 10) / 10)

      const error = Math.round((yPred - yTrue) * 100) / 100
      const absError = Math.round(Math.abs(error) * 100) / 100
      prevResidual = error * 0.35

      rows.push({
        block: 6,
        detid: sensor.detid,
        datetime: formatIsoHour(startUtc, h),
        y_true: yTrue,
        y_pred: yPred,
        error,
        abs_error: absError,
      })
    }
  }

  return rows
}
