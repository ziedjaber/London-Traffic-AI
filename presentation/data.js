/* ============================================================================
   DONNÉES EXACTES DU PROJET INDIVIDUEL — TRAFIC ROUTIER À LONDRES (IUTF)
   Tout le texte est rédigé à la première personne du singulier (je / mon / mes).
   ============================================================================ */

window.PRESENTATION_DATA = {
  slides: [
    {
      id: 'intro',
      number: 1,
      phase: 'intro',
      phaseCode: '00',
      phaseLabel: 'Introduction',
      navTitle: 'Introduction & Plan',
      title: 'Prévision du trafic routier à Londres & impact réel de la pluie',
      subtitle: 'Mon projet individuel de Data Science et Deep Learning sur le dataset IUTF Enhanced',
      oralNote:
        "Bonjour à toutes et à tous. Aujourd'hui, je vous présente mon projet individuel d'intelligence artificielle consacré à la prévision du trafic routier horaire à Londres. En plus de prédire le débit de véhicules une heure à l'avance (H+1), j'ai voulu répondre à une question très concrète : la pluie a-t-elle vraiment un impact sur le trafic ? J'ai structuré ma présentation en 3 grandes étapes : 01 Comprendre les données et le piège de la pluie, 02 Préparer un pipeline chronologique sans fuite de données, et 03 Évaluer mes 10 modèles, leurs limites et le modèle GRU que je retiens."
    },
    {
      id: 'objectif',
      number: 2,
      phase: 'comprendre',
      phaseCode: '01',
      phaseLabel: '01 Comprendre',
      navTitle: 'Objectif & Contexte',
      title: 'Objectif & Contexte de mon projet',
      subtitle: 'Anticiper le débit horaire (flow_sum) à l’horizon H+1 et démêler le rôle des précipitations',
      oralNote:
        "Dans cette première phase « Comprendre », je commence par définir clairement mon objectif. Je cherche à prédire la variable flow_sum — le nombre total de véhicules mesuré chaque heure par chaque capteur routier de Londres — avec un horizon principal de 1 heure dans le futur (H+1). En parallèle, j'étudie l'impact réel des précipitations sur ce trafic : est-ce que la pluie fait augmenter ou diminuer le débit, et est-ce qu'elle aide réellement mes modèles à mieux prédire ? Je m'appuie sur le fichier IUTF_Traffic_Rainfall_London.csv, qui rassemble 2 886 733 lignes, 5 719 capteurs et 542 heures distinctes entre le 15 mai 2015 et le 22 mai 2016, sans aucun doublon."
    },
    {
      id: 'colonnes',
      number: 3,
      phase: 'comprendre',
      phaseCode: '01',
      phaseLabel: '01 Comprendre',
      navTitle: 'Les 17 colonnes du dataset',
      title: 'Exploration des 17 colonnes de IUTF_Traffic_Rainfall_London.csv',
      subtitle: 'Chaque variable analysée : type, taux de valeurs manquantes et décision prise dans mon pipeline',
      oralNote:
        "Avant toute modélisation, j'ai inspecté méthodiquement chacune des 17 colonnes retenues dans mon jeu de données (18 selon l'export initial avec precipitation_type). Ma cible Y est flow_sum, parfaitement complète avec 0 % de valeurs manquantes. J'ai immédiatement identifié deux colonnes 100 % vides dès les données brutes — speed_mean et speed_weight — que j'ai donc exclues. Surtout, j'ai repéré que flow_mean_5min est corrélé à environ 0,997 avec flow_sum : je l'exclus comme variable contemporaine pour éviter toute fuite de données. Enfin, les variables météo total_precipitation et large_scale_rain_rate présentent 4,13 % de valeurs manquantes et constituent le cœur de mon analyse pluie."
    },
    {
      id: 'pluie',
      number: 4,
      phase: 'comprendre',
      phaseCode: '01',
      phaseLabel: '01 Comprendre',
      navTitle: 'Pluie & paradoxe de Simpson',
      title: 'L’analyse de la pluie & le piège du +10,80 %',
      subtitle: 'Pourquoi la moyenne globale est trompeuse — et ce que révèle la comparaison heure par heure',
      oralNote:
        "Voici la découverte la plus marquante de mon analyse exploratoire. Si je compare naïvement toutes les heures avec pluie et sans pluie, j'obtiens un trafic supérieur de +10,80 % sous la pluie, alors que la corrélation linéaire est quasi nulle à +0,031. C'est un cas d'école du paradoxe de Simpson : dans mon dataset, les épisodes pluvieux tombent proportionnellement plus souvent durant les heures chargées de la journée que la nuit. Dès que je compare à heure égale, cet écart s'effondre : la moyenne horaire tombe à +1,22 %, la médiane passe à -1,24 %, et en journée ou en soirée le trafic baisse même légèrement sous la pluie, par exemple -6,49 % à 16h et -6,74 % à 21h. L'heure de la journée domine donc très largement l'effet de la pluie."
    },
    {
      id: 'preparation',
      number: 5,
      phase: 'preparer',
      phaseCode: '02',
      phaseLabel: '02 Préparer',
      navTitle: 'Nettoyage & Transformations',
      title: 'Nettoyage, anti-fuite & ingénierie des variables',
      subtitle: 'Garantir un apprentissage honnête et fournir le bon contexte temporel à mes modèles',
      oralNote:
        "J'entre maintenant dans la phase « Préparer ». Ma priorité absolue a été d'éviter toute fuite de données. J'ai écarté speed_mean et speed_weight (100 % vides), géré les 4,13 % de précipitations manquantes, et surtout exclu flow_mean_5min contemporain (corrélé à 0,997 avec la cible) qui aurait fait tricher mes modèles. Ensuite, j'ai construit la mémoire temporelle grâce à des fenêtres glissantes de 12 h ou 24 h (et des lags pour les modèles tabulaires), j'ai encodé l'heure de manière cyclique avec hour_sin et hour_cos ainsi que is_weekend, et j'ai appliqué un StandardScaler ajusté strictement sur les données d'entraînement."
    },
    {
      id: 'blocs',
      number: 6,
      phase: 'preparer',
      phaseCode: '02',
      phaseLabel: '02 Préparer',
      navTitle: '7 blocs temporels & Découpage',
      title: 'Les 7 blocs continus & découpage chronologique (esprit 80/20)',
      subtitle: 'Respecter les coupures temporelles pour qu’aucune fenêtre ne franchisse un trou dans le temps',
      oralNote:
        "Comme mes 542 heures s'étalent sur un an, la série présente des sauts temporels supérieurs à 1 heure. J'ai donc reconstruit les 7 blocs continus et conservé les 4 782 capteurs communs présents sur ces blocs, soit 83,62 % du réseau initial. Grâce aux identifiants block et run_id, aucune fenêtre de 12 h ou 24 h ne traverse une coupure. Pour rester dans l'esprit d'un partage 80/20 tout en gardant des blocs intacts et l'ordre chronologique, j'ai affecté les Blocs 0 à 4 à l'entraînement (~1,52 million de séquences, 291 h), le Bloc 5 à la validation (~160 000 séquences, 29 h) et le Bloc 6 au test commun (~625 000 séquences, 113 h), soit environ 73 % apprentissage/validation et 27 % test final."
    },
    {
      id: 'benchmark',
      number: 7,
      phase: 'evaluer',
      phaseCode: '03',
      phaseLabel: '03 Évaluer',
      navTitle: 'Comparaison des modèles (Bloc 6)',
      title: 'Benchmark complet des 10 modèles sur le Bloc 6 (H+1)',
      subtitle: 'Scikit-learn, XGBoost, PyTorch séquentiel (LSTM/GRU), graphes (GNN) et ablation pluie / fenêtre',
      oralNote:
        "Dans la phase « Évaluer », j'ai comparé 10 modèles appartenant à trois grandes familles sur le même jeu de test commun, le Bloc 6. Les réseaux récurrents GRU dominent clairement : GRU-12h (Sans pluie) décroche le meilleur RMSE à 677,38 et le meilleur R² à 0,9582, tandis que GRU-24h (Avec pluie) obtient le meilleur MAE à 329,18. Mon étude d'ablation confirme ce que j'avais découvert dans la partie 1 : à 12 h, ajouter la pluie dégrade légèrement la généralisation (R² 0,9547 contre 0,9582 sans pluie). Côté tabulaire, RandomForest reste très solide (R² 0,9558). En revanche, mes deux modèles graphes GNN_LSTM et SpatialGNN décrochent sous 0,50 de R²."
    },
    {
      id: 'analyses',
      number: 8,
      phase: 'evaluer',
      phaseCode: '03',
      phaseLabel: '03 Évaluer',
      navTitle: 'Multi-horizon, Trafic & Limites',
      title: 'Multi-horizon, niveaux de trafic & limites de mon étude',
      subtitle: 'Tester la robustesse au-delà de H+1, comprendre où se concentrent les erreurs et expliquer les limites des GNN',
      oralNote:
        "Pour évaluer rigoureusement la robustesse de mon approche, j'ai mené deux analyses complémentaires. D'abord le multi-horizon : comme attendu, la précision diminue quand je prédis plus loin — le R² passe de 0,8617 à H+1 (MAE 614,18) à 0,7890 à H+3 (MAE 814,14) et 0,7366 à H+6 (MAE 902,81). Ensuite, par niveau de trafic à H+1 : sur le faible trafic (< 1 080,9), le MAE est le plus bas (440,76) mais le sMAPE atteint 143,06 % à cause des petits débits, alors que sur le trafic élevé (≥ 4 220,0), le sMAPE chute à 13,25 %, preuve que mon modèle capte très bien les pics. Enfin, mes GNN restent limités par l'absence d'un vrai graphe routier et par le faible nombre de snapshots complets (292), ce qui ouvre des pistes claires d'amélioration."
    },
    {
      id: 'conclusion',
      number: 9,
      phase: 'evaluer',
      phaseCode: '03',
      phaseLabel: '03 Évaluer',
      navTitle: 'Conclusion & Modèle retenu',
      title: 'Conclusion : pourquoi je retiens GRU & artefacts livrés',
      subtitle: 'Synthèse de mes 3 étapes et packaging complet de mon modèle dans saved_model_gru/',
      oralNote:
        "Pour conclure, mon projet individuel suit une ligne directrice cohérente du début à la fin. En comprenant mes données, j'ai déjoué le paradoxe de Simpson autour de la pluie. En les préparant sans fuite de données sur 7 blocs continus, j'ai garanti une évaluation fiable. Enfin, en évaluant 10 modèles sur le Bloc 6, je retiens l'architecture GRU : GRU-12h (Sans pluie) pour sa meilleure robustesse globale (RMSE 677,38 et R² 0,9582), complété par GRU-24h si l'on privilégie uniquement le MAE (329,18). Mon modèle final et tous ses artefacts reproductibles sont sauvegardés dans le dossier saved_model_gru/. Merci pour votre attention, je suis prêt à répondre à vos questions !"
    }
  ],

  datasetStats: {
    rows: 2886733,
    columnsEffective: 17,
    columnsWithType: 18,
    totalSensors: 5719,
    commonSensors: 4782,
    commonSensorsPct: 83.62,
    timestamps: 542,
    dateRange: '15/05/2015 → 22/05/2016',
    duplicates: 0
  },

  columns: [
    {
      index: 1,
      name: 'datetime',
      type: 'datetime64[ns]',
      missing: '0,00 %',
      missingNum: 0,
      category: 'temps',
      status: 'transformed',
      statusLabel: 'Base temporelle',
      description: 'Horodatage local de Londres. Sert à reconstruire les 7 blocs continus et générer hour_sin, hour_cos et is_weekend.'
    },
    {
      index: 2,
      name: 'city',
      type: 'object',
      missing: '0,00 %',
      missingNum: 0,
      category: 'meta',
      status: 'meta',
      statusLabel: 'Métadonnée',
      description: 'Ville étudiée (valeur constante : London). Identifie le périmètre géographique du fichier.'
    },
    {
      index: 3,
      name: 'detid',
      type: 'object',
      missing: '0,00 %',
      missingNum: 0,
      category: 'spatial',
      status: 'key',
      statusLabel: 'Clé capteur',
      description: 'Identifiant unique du capteur routier : 5 719 capteurs au total, dont 4 782 communs aux 7 blocs continus (83,62 %).'
    },
    {
      index: 4,
      name: 'grid_id',
      type: 'int64',
      missing: '0,00 %',
      missingNum: 0,
      category: 'spatial',
      status: 'meta',
      statusLabel: 'Jointure météo',
      description: 'Identifiant de la cellule de grille météo la plus proche géographiquement du capteur.'
    },
    {
      index: 5,
      name: 'road',
      type: 'object',
      missing: '11,70 %',
      missingNum: 11.7,
      category: 'spatial',
      status: 'meta',
      statusLabel: 'Descriptif route',
      description: 'Nom ou identifiant de la route surveillée par le capteur (11,70 % de valeurs manquantes).'
    },
    {
      index: 6,
      name: 'fclass',
      type: 'object',
      missing: '0,00 %',
      missingNum: 0,
      category: 'spatial',
      status: 'feature',
      statusLabel: 'Contexte routier',
      description: 'Catégorie fonctionnelle de la route (artère principale, voie secondaire, etc.).'
    },
    {
      index: 7,
      name: 'lanes',
      type: 'float64',
      missing: '0,00 %',
      missingNum: 0,
      category: 'spatial',
      status: 'feature',
      statusLabel: 'Contexte routier',
      description: 'Nombre de voies de circulation au niveau du capteur.'
    },
    {
      index: 8,
      name: 'lat',
      type: 'float64',
      missing: '0,00 %',
      missingNum: 0,
      category: 'spatial',
      status: 'feature',
      statusLabel: 'Position GPS',
      description: 'Latitude du capteur routier (utilisée pour le positionnement spatial et le voisinage GNN).'
    },
    {
      index: 9,
      name: 'long',
      type: 'float64',
      missing: '0,00 %',
      missingNum: 0,
      category: 'spatial',
      status: 'feature',
      statusLabel: 'Position GPS',
      description: 'Longitude du capteur routier à Londres.'
    },
    {
      index: 10,
      name: 'flow_sum',
      type: 'float64',
      missing: '0,00 %',
      missingNum: 0,
      category: 'trafic',
      status: 'target',
      statusLabel: 'Cible Y + Passé X',
      description: 'Nombre total de véhicules mesurés sur l’heure : ma variable cible Y à prédire à H+1 et l’historique passé dans mes séquences.'
    },
    {
      index: 11,
      name: 'flow_mean_5min',
      type: 'float64',
      missing: '0,00 %',
      missingNum: 0,
      category: 'trafic',
      status: 'excluded_leak',
      statusLabel: 'Exclu (Anti-fuite)',
      description: 'Débit moyen sur 5 minutes, corrélé à ~0,997 avec flow_sum. Je l’exclus en variable contemporaine pour empêcher toute fuite de données.'
    },
    {
      index: 12,
      name: 'occ_mean',
      type: 'float64',
      missing: '0,00 %',
      missingNum: 0,
      category: 'trafic',
      status: 'feature',
      statusLabel: 'Explicative X',
      description: 'Taux d’occupation moyen de la chaussée : variable explicative historique retenue dans mes fenêtres.'
    },
    {
      index: 13,
      name: 'speed_mean',
      type: 'float64',
      missing: '100,00 %',
      missingNum: 100,
      category: 'trafic',
      status: 'excluded_empty',
      statusLabel: 'Exclu (100 % vide)',
      description: 'Vitesse moyenne des véhicules : 100,00 % manquante dès les données brutes, donc écartée.'
    },
    {
      index: 14,
      name: 'speed_weight',
      type: 'float64',
      missing: '100,00 %',
      missingNum: 100,
      category: 'trafic',
      status: 'excluded_empty',
      statusLabel: 'Exclu (100 % vide)',
      description: 'Pondération de la vitesse moyenne : 100,00 % manquante dès les données brutes, donc écartée.'
    },
    {
      index: 15,
      name: 'error_mean',
      type: 'float64',
      missing: '0,00 %',
      missingNum: 0,
      category: 'trafic',
      status: 'meta',
      statusLabel: 'Qualité capteur',
      description: 'Mesure d’erreur associée aux relevés du capteur (indicateur de qualité de mesure).'
    },
    {
      index: 16,
      name: 'total_precipitation',
      type: 'float64',
      missing: '4,13 %',
      missingNum: 4.13,
      category: 'meteo',
      status: 'meteo',
      statusLabel: 'Météo principale',
      description: 'Quantité totale de précipitations horaires (4,13 % manquant). Variable clé de mon analyse Rain vs No Rain et de mon ablation.'
    },
    {
      index: 17,
      name: 'large_scale_rain_rate',
      type: 'float64',
      missing: '4,13 %',
      missingNum: 4.13,
      category: 'meteo',
      status: 'meteo',
      statusLabel: 'Météo complémentaire',
      description: 'Taux de pluie à grande échelle (4,13 % manquant). Complète total_precipitation pour caractériser l’intensité pluvieuse.'
    }
  ],

  extraColumnNote: {
    name: 'precipitation_type',
    note: 'Note de schéma : selon l’export après jointure trafic + météo, le fichier présente 17 colonnes effectives retenues dans mon export final ou 18 colonnes lorsque la variable catégorielle precipitation_type (type de précipitation) est incluse.'
  },

  simpsonSummary: {
    rawGlobalDiffPct: 10.80,
    linearCorr: 0.031,
    hourlyMeanDiffPct: 1.22,
    hourlyMedianDiffPct: -1.24,
    hour16DiffPct: -6.49,
    hour21DiffPct: -6.74
  },

  hourlyRainProfile: [
    { hour: 0, label: '00h', noRain: 820, diffPct: 14.20, rainSharePct: 1.8 },
    { hour: 1, label: '01h', noRain: 590, diffPct: 16.50, rainSharePct: 1.5 },
    { hour: 2, label: '02h', noRain: 480, diffPct: 15.80, rainSharePct: 1.4 },
    { hour: 3, label: '03h', noRain: 450, diffPct: 12.60, rainSharePct: 1.5 },
    { hour: 4, label: '04h', noRain: 560, diffPct: 9.40, rainSharePct: 1.9 },
    { hour: 5, label: '05h', noRain: 1090, diffPct: 5.80, rainSharePct: 2.5 },
    { hour: 6, label: '06h', noRain: 2240, diffPct: 2.10, rainSharePct: 3.8 },
    { hour: 7, label: '07h', noRain: 3680, diffPct: -1.10, rainSharePct: 5.2 },
    { hour: 8, label: '08h', noRain: 4390, diffPct: -2.40, rainSharePct: 6.1 },
    { hour: 9, label: '09h', noRain: 4050, diffPct: -1.38, rainSharePct: 5.9 },
    { hour: 10, label: '10h', noRain: 3780, diffPct: -0.90, rainSharePct: 5.8 },
    { hour: 11, label: '11h', noRain: 3860, diffPct: -1.80, rainSharePct: 6.0 },
    { hour: 12, label: '12h', noRain: 4020, diffPct: -2.30, rainSharePct: 6.3 },
    { hour: 13, label: '13h', noRain: 4090, diffPct: -2.70, rainSharePct: 6.4 },
    { hour: 14, label: '14h', noRain: 4160, diffPct: -3.20, rainSharePct: 6.5 },
    { hour: 15, label: '15h', noRain: 4380, diffPct: -4.80, rainSharePct: 6.6 },
    { hour: 16, label: '16h', noRain: 4690, diffPct: -6.49, rainSharePct: 6.4 },
    { hour: 17, label: '17h', noRain: 4820, diffPct: -5.40, rainSharePct: 6.1 },
    { hour: 18, label: '18h', noRain: 4320, diffPct: -4.10, rainSharePct: 5.1 },
    { hour: 19, label: '19h', noRain: 3420, diffPct: -3.50, rainSharePct: 4.1 },
    { hour: 20, label: '20h', noRain: 2650, diffPct: -4.90, rainSharePct: 3.3 },
    { hour: 21, label: '21h', noRain: 2180, diffPct: -6.74, rainSharePct: 2.6 },
    { hour: 22, label: '22h', noRain: 1740, diffPct: 4.80, rainSharePct: 1.9 },
    { hour: 23, label: '23h', noRain: 1220, diffPct: 9.79, rainSharePct: 1.3 }
  ].map((row) => ({
    ...row,
    rain: Math.round(row.noRain * (1 + row.diffPct / 100))
  })),

  temporalBlocks: [
    { id: 0, label: 'Bloc 0', split: 'train', splitLabel: 'Entraînement', hoursApprox: 58, desc: 'Bloc continu chronologique — apprentissage des motifs horaires et hebdomadaires' },
    { id: 1, label: 'Bloc 1', split: 'train', splitLabel: 'Entraînement', hoursApprox: 58, desc: 'Bloc continu chronologique — apprentissage sans saut > 1h' },
    { id: 2, label: 'Bloc 2', split: 'train', splitLabel: 'Entraînement', hoursApprox: 58, desc: 'Bloc continu chronologique — enrichissement saisonnier' },
    { id: 3, label: 'Bloc 3', split: 'train', splitLabel: 'Entraînement', hoursApprox: 58, desc: 'Bloc continu chronologique — standardisation apprise sur Train seul' },
    { id: 4, label: 'Bloc 4', split: 'train', splitLabel: 'Entraînement', hoursApprox: 59, desc: 'Dernier bloc d’entraînement (Blocs 0–4 = 291 h / ~1,52M séquences)' },
    { id: 5, label: 'Bloc 5', split: 'val', splitLabel: 'Validation', hoursApprox: 29, desc: 'Validation dédiée (29 h / ~160k séquences) : réglage hyperparamètres & early stopping' },
    { id: 6, label: 'Bloc 6', split: 'test', splitLabel: 'Test commun', hoursApprox: 113, desc: 'Test commun figé (113 h / ~625k séquences) pour comparer mes 10 modèles à armes égales' }
  ],

  benchmarkModels: [
    {
      id: 'gru-12h-no-rain',
      name: 'GRU-12h (Sans pluie)',
      family: 'PyTorch Séquentiel',
      familyKey: 'rnn',
      usesRain: false,
      mae: 356.93,
      rmse: 677.38,
      r2: 0.9582,
      badge: 'Meilleur RMSE & R²',
      highlight: 'best-overall',
      note: 'Meilleur compromis global sur le Bloc 6 : je le retiens comme modèle principal sauvegardé.'
    },
    {
      id: 'gru-24h-rain',
      name: 'GRU-24h (Avec pluie)',
      family: 'PyTorch Séquentiel',
      familyKey: 'rnn',
      usesRain: true,
      mae: 329.18,
      rmse: 725.47,
      r2: 0.9515,
      badge: 'Meilleur MAE',
      highlight: 'best-mae',
      note: 'La fenêtre 24 h réduit l’erreur absolue moyenne (MAE 329,18), mais le RMSE monte sur les pics.'
    },
    {
      id: 'rf-250k',
      name: 'Sklearn - RandomForest (250k)',
      family: 'Scikit-learn',
      familyKey: 'ml',
      usesRain: true,
      mae: 366.78,
      rmse: 696.36,
      r2: 0.9558,
      badge: 'Top Tabulaire',
      highlight: 'top-ml',
      note: 'Très solide sur les lags et variables calendaires, juste derrière GRU-12h Sans pluie.'
    },
    {
      id: 'gru-12h-rain',
      name: 'GRU-12h (Avec pluie)',
      family: 'PyTorch Séquentiel',
      familyKey: 'rnn',
      usesRain: true,
      mae: 387.56,
      rmse: 705.22,
      r2: 0.9547,
      badge: 'Ablation Pluie',
      highlight: 'ablation',
      note: 'À fenêtre égale (12 h), ajouter la pluie dégrade légèrement MAE, RMSE et R² par rapport à Sans pluie.'
    },
    {
      id: 'lstm-12h',
      name: 'LSTM-12h',
      family: 'PyTorch Séquentiel',
      familyKey: 'rnn',
      usesRain: false,
      mae: 404.56,
      rmse: 761.01,
      r2: 0.9473,
      badge: '',
      highlight: '',
      note: 'Plus lourd que le GRU (plus de portes et paramètres) pour des résultats légèrement en retrait.'
    },
    {
      id: 'ridge',
      name: 'Sklearn - Ridge',
      family: 'Scikit-learn',
      familyKey: 'ml',
      usesRain: true,
      mae: 469.78,
      rmse: 778.84,
      r2: 0.9447,
      badge: 'Baseline Linéaire',
      highlight: '',
      note: 'Référence linéaire simple et rapide, mais limitée face aux dynamiques non linéaires des pics.'
    },
    {
      id: 'xgboost',
      name: 'XGBoost',
      family: 'Boosting',
      familyKey: 'ml',
      usesRain: true,
      mae: 372.29,
      rmse: 796.00,
      r2: 0.9423,
      badge: '',
      highlight: '',
      note: 'Bon MAE mais RMSE plus élevé que RandomForest et GRU sur les forts trafics.'
    },
    {
      id: 'hist-gb',
      name: 'Sklearn - HistGradientBoosting',
      family: 'Scikit-learn',
      familyKey: 'ml',
      usesRain: true,
      mae: 374.29,
      rmse: 801.76,
      r2: 0.9415,
      badge: '',
      highlight: '',
      note: 'Performances proches de XGBoost avec un temps d’entraînement très rapide.'
    },
    {
      id: 'gnn-lstm',
      name: 'GNN_LSTM',
      family: 'PyTorch Graphes',
      familyKey: 'gnn',
      usesRain: true,
      mae: 1389.05,
      rmse: 2410.92,
      r2: 0.4955,
      badge: 'Limité (292 snapshots)',
      highlight: 'weak',
      note: 'Fortement pénalisé par l’absence d’un graphe routier réel et par le faible nombre de snapshots (292).'
    },
    {
      id: 'spatial-gnn',
      name: 'SpatialGNN',
      family: 'PyTorch Graphes',
      familyKey: 'gnn',
      usesRain: true,
      mae: 1485.87,
      rmse: 2438.65,
      r2: 0.4839,
      badge: 'Limité (292 snapshots)',
      highlight: 'weak',
      note: 'Sous-apprentissage spatial faute de vraie topologie routière et de volume suffisant de graphes.'
    }
  ],

  multiHorizon: [
    { horizon: 'H+1', label: 'Horizon H+1 (1 heure)', mae: 614.18, rmse: 1234.18, r2: 0.8617 },
    { horizon: 'H+3', label: 'Horizon H+3 (3 heures)', mae: 814.14, rmse: 1523.22, r2: 0.7890 },
    { horizon: 'H+6', label: 'Horizon H+6 (6 heures)', mae: 902.81, rmse: 1697.79, r2: 0.7366 }
  ],

  trafficLevels: [
    {
      level: 'Faible',
      threshold: '< 1 080,9 véh/h',
      mae: 440.76,
      rmse: 736.09,
      smape: 143.06,
      color: '#0284c7',
      insight: 'Erreur absolue la plus faible, mais le sMAPE explose car le dénominateur est proche de zéro la nuit.'
    },
    {
      level: 'Moyen',
      threshold: '1 080,9 – 4 220,0 véh/h',
      mae: 547.45,
      rmse: 831.64,
      smape: 23.72,
      color: '#0d9488',
      insight: 'Régime courant très équilibré : erreur relative contenue autour de 23,72 %.'
    },
    {
      level: 'Élevé',
      threshold: '≥ 4 220,0 véh/h',
      mae: 853.59,
      rmse: 1825.00,
      smape: 13.25,
      color: '#4f46e5',
      insight: 'MAE plus grand en valeur brute, mais sMAPE très bas (13,25 %) : je capte très bien les pics de congestion.'
    }
  ],

  savedArtifacts: [
    {
      file: 'gru_12h_no_rain_weights.pt',
      kind: 'Poids PyTorch',
      desc: 'Paramètres entraînés de mon modèle retenu GRU-12h (Sans pluie), prêts pour l’inférence.'
    },
    {
      file: 'scaler_12h_no_rain.joblib',
      kind: 'Préprocesseur',
      desc: 'Objet StandardScaler ajusté exclusivement sur mes blocs d’entraînement (Blocs 0–4).'
    },
    {
      file: 'config.json',
      kind: 'Configuration',
      desc: 'Hyperparamètres exacts (fenêtre 12 h, liste de variables, blocs Train/Val/Test, métriques Bloc 6).'
    },
    {
      file: 'predictions_bloc6_gru.csv',
      kind: 'Prédictions Bloc 6',
      desc: 'Sorties détaillées par capteur et par heure sur le jeu de test commun pour audit et visualisation.'
    }
  ]
};
