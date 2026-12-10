# London Traffic AI — Prévision du trafic routier sous la pluie

Application web analytique interactive dédiée à la présentation et à l'exploration des résultats d'un projet **Data Science & Deep Learning** sur la prévision du trafic routier à Londres (`IUTF_Traffic_Rainfall_London.csv`).

## Aperçu des résultats clés

### Modèle retenu : `GRU-12h (Sans pluie)`
| Métrique | GRU-12h (Sans pluie) | GRU-24h (Avec pluie) |
| :--- | :---: | :---: |
| **R²** | **0,9582** | 0,9515 |
| **RMSE** | **677,38** | 725,47 |
| **MAE** | 356,93 | **329,18** |

### Méthodologie sans fuite temporelle
- **7 blocs continus** : aucune séquence d'entrée ne traverse une interruption temporelle.
- **4 782 capteurs communs** retenus sur **5 719** (`83,62 %`).
- **Découpage chronologique figé** :
  - **Train** : Blocs `0–4`
  - **Validation** : Bloc `5`
  - **Test** : Bloc `6`

### Résultats marquants
- **Paradoxe de Simpson (Pluie vs Trafic)** : l'écart brut global de **+10,80 %** est un biais de confusion lié à l'heure de la journée (les épisodes pluvieux surviennent plus fréquemment aux heures chargées). À heure égale, l'écart moyen tombe à **+1,22 %** (médiane **-1,24 %**), avec une baisse marquée en journée et soirée (**-6,49 % à 16h**, **-6,74 % à 21h**).
- **Analyse par niveau de trafic (H+1)** :
  - **Faible (`< 1 080,9`)** : MAE `440,76` | RMSE `736,09` | sMAPE `143,06 %`
  - **Moyen (`1 080,9 – 4 220,0`)** : MAE `547,45` | RMSE `831,64` | sMAPE `23,72 %`
  - **Élevé (`≥ 4 220,0`)** : MAE `853,59` | RMSE `1 825,00` | sMAPE `13,25 %`
- **Multi-horizon** : `H+1` (R² `0,8617`) → `H+3` (R² `0,7890`) → `H+6` (R² `0,7366`).
- **Benchmark des 10 modèles** : les RNN (`GRU-12h`, `GRU-24h`, `LSTM-12h`) et les modèles tabulaires (`RandomForest`, `XGBoost`, `HistGradientBoosting`, `Ridge`) dominent nettement les GNN (`GNN_LSTM`, `SpatialGNN`, R² ≈ `0,49`), pénalisés par l'absence de topologie routière réelle et le faible nombre de snapshots spatio-temporels.

---

## Fonctionnalités du dashboard

1. **Vue d'ensemble & Méthodologie** : KPIs du modèle retenu, schéma des 7 blocs continus et couverture des capteurs.
2. **Explorateur par capteur (`detid`)** :
   - Recherche instantanée et filtrage par niveau de trafic (`Faible`, `Moyen`, `Élevé`).
   - Graphique interactif **Trafic réel (`y_true`) vs Prédiction GRU (`y_pred`)** et recalcul en direct des métriques (`MAE`, `RMSE`, `sMAPE`, `R²`).
   - Tableau triable, paginé et exportable en CSV + analyse officielle à `H+1`.
3. **Pluie vs Trafic (Paradoxe de Simpson)** : profil horaire `0h–23h`, inspecteur horaire interactif, écarts relatifs et distribution des heures pluvieuses.
4. **Benchmark & Multi-horizon** : graphique interactif des 10 modèles avec **Zoom Top 8 (sans GNN)**, tableau triable, évolution `H+1 → H+6` et diagnostic GNN.
5. **Import CSV & détection locale** :
   - Jeu de démonstration calibré Bloc 6 inclus au démarrage.
   - Import par bouton ou glisser-déposer de `predictions_bloc6_gru.csv` (colonnes : `block, detid, datetime, y_true, y_pred, error, abs_error`).
   - Détection automatique si le dossier `saved_model_gru/` (`predictions_bloc6_gru.csv` et `config.json`) est placé à la racine du projet.

---

## Structure du projet

```text
.
├── frontend/                       # Application React + TypeScript + Vite + Tailwind + Recharts
│   ├── src/
│   │   ├── components/             # Onglets du dashboard & barre de source CSV
│   │   ├── data/                   # Constantes du projet & jeu de démonstration Bloc 6
│   │   ├── types/                  # Interfaces TypeScript
│   │   └── utils/                  # Calcul des métriques & parseur/exporteur CSV
│   └── vite.config.ts              # Configuration Vite + détection locale saved_model_gru/
├── test_predictions_bloc6_gru.csv  # Fichier CSV de test (1 152 lignes, 12 capteurs)
└── README.md
```

---

## Installation et lancement

### Prérequis
- Node.js `>= 18`
- npm `>= 9`

### Démarrer en mode développement
```bash
cd frontend
npm install
npm run dev
```
L'application est accessible par défaut sur `http://localhost:5173`.

### Générer le build de production
```bash
cd frontend
npm run build
npm run preview
```

---

## Stack technique
- **Frontend** : React 19, TypeScript, Vite
- **UI & Style** : Tailwind CSS v4, Lucide React
- **Visualisation** : Recharts
- **Parsing CSV** : PapaParse
