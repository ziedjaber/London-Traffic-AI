/* ============================================================================
   MOTEUR DIAPORAMA POWERPOINT INTERACTIF — 9 DIAPOSITIVES 16:9 SANS SCROLL
   Rédigé intégralement à la première personne du singulier (je / mon / mes)
   ============================================================================ */

(function () {
  const D = window.PRESENTATION_DATA;
  const C = window.PresentationCharts;

  const state = {
    currentIndex: 0,
    direction: 'next',
    oralOpen: false,
    menuOpen: false,
    instantMode: false,
    // Slide 3
    colFilter: 'all',
    colView: 'cards',
    selectedColIndex: 10, // flow_sum highlighted by default
    // Slide 4
    rainMode: 'profile',
    // Slide 5
    windowHours: 12,
    // Slide 6
    selectedBlockId: null,
    // Slide 7
    benchMetric: 'r2',
    benchFamily: 'all'
  };

  /* --------------------------------------------------------------------------
     SLIDE CHROME (HEADER & FOOTER INSIDE 16:9 FRAME)
     -------------------------------------------------------------------------- */
  function pptHeader(slide) {
    return `
      <header class="ppt-header">
        <div>
          <div class="ppt-eyebrow">${slide.phaseLabel}</div>
          <h1 class="ppt-title">${slide.title}</h1>
          <p class="ppt-subtitle">${slide.subtitle}</p>
        </div>
        <div class="ppt-slide-num num">Slide ${String(slide.number).padStart(2, '0')} / 09</div>
      </header>
    `;
  }

  function pptFooter(slide) {
    return `
      <footer class="ppt-footer">
        <span>Mon projet individuel · Prévision du trafic routier à Londres (<span class="mono">IUTF_Traffic_Rainfall_London.csv</span>)</span>
        <button type="button" class="seg-btn" data-open-oral="1" style="padding:2px 8px;color:var(--accent);">🎤 Lire ma note orale (O)</button>
      </footer>
    `;
  }

  function animateCounters(root) {
    if (state.instantMode) return;
    root.querySelectorAll('[data-count-to]').forEach((el) => {
      const target = parseFloat(el.getAttribute('data-count-to'));
      const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const duration = 420;
      const start = performance.now();
      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        el.textContent = decimals > 0 ? C.fmtFr(val, decimals) : C.fmtInt(val);
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* --------------------------------------------------------------------------
     SLIDE 1 — DIAPOSITIVE DE TITRE & PLAN (COVER POWERPOINT)
     -------------------------------------------------------------------------- */
  function renderSlide1(slide) {
    return `
      <div class="ppt-slide dir-${state.direction}">
        <div class="cover-hero reveal" style="--delay:0ms">
          <div>
            <span class="cover-tag">Projet individuel · Data Science &amp; Deep Learning</span>
            <h1 class="cover-title">
              Prévision du trafic routier à Londres à <span>H+1</span> &amp; impact réel de la pluie
            </h1>
            <p class="cover-lead">
              Étude complète menée seul sur <strong class="num">2&nbsp;886&nbsp;733</strong> relevés horaires (<span class="mono">IUTF_Traffic_Rainfall_London.csv</span>) :
              compréhension des 17 colonnes et du paradoxe de Simpson, préparation anti-fuite sur 7 blocs continus, et évaluation de 10 modèles jusqu’au choix final <strong>GRU</strong>.
            </p>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="cover-cta" data-goto="1">
                <span>Démarrer la présentation</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
              <span class="pill pill-emerald num">Meilleur R² Bloc 6 : 0,9582</span>
              <span class="pill pill-slate num">5&nbsp;719 capteurs · 542 h</span>
            </div>
          </div>

          <div class="chart-stage" style="max-height:275px;">
            ${C.renderLondonRainIllustration()}
          </div>
        </div>

        <!-- Bandeau Plan en 3 étapes en bas de la cover -->
        <div class="row row-3 reveal" style="--delay:90ms;flex-shrink:0;">
          <div class="box box-hover tint-blue agenda-card" data-goto="1">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <span class="agenda-num num" style="color:var(--c-comprendre)">01 Comprendre</span>
              <span class="pill pill-blue">Slides 2–4</span>
            </div>
            <p class="box-sub" style="margin:0;color:var(--text-body);">
              Objectif <span class="mono">flow_sum</span> à H+1, les 17 colonnes du dataset, analyse pluie &amp; paradoxe de Simpson (+10,80&nbsp;% vs heure égale).
            </p>
          </div>

          <div class="box box-hover tint-teal agenda-card" data-goto="4">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <span class="agenda-num num" style="color:var(--c-preparer)">02 Préparer</span>
              <span class="pill pill-teal">Slides 5–6</span>
            </div>
            <p class="box-sub" style="margin:0;color:var(--text-body);">
              Nettoyage, anti-fuite (<span class="mono">flow_mean_5min</span> exclu), variables cycliques, 7 blocs continus &amp; découpage chronologique (esprit 80/20).
            </p>
          </div>

          <div class="box box-hover tint-indigo agenda-card" data-goto="6">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
              <span class="agenda-num num" style="color:var(--c-evaluer)">03 Évaluer</span>
              <span class="pill pill-indigo">Slides 7–9</span>
            </div>
            <p class="box-sub" style="margin:0;color:var(--text-body);">
              Benchmark 10 modèles sur Bloc 6, ablation pluie, multi-horizon (H+3 / H+6), niveaux de trafic, limites GNN &amp; livraison <span class="mono">saved_model_gru/</span>.
            </p>
          </div>
        </div>

        ${pptFooter(slide)}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SLIDE 2 — 01 COMPRENDRE : OBJECTIF & CONTEXTE
     -------------------------------------------------------------------------- */
  function renderSlide2(slide) {
    return `
      <div class="ppt-slide dir-${state.direction}">
        ${pptHeader(slide)}
        <div class="ppt-body">
          <div class="row row-4 reveal" style="--delay:30ms">
            <div class="kpi" style="--kpi-c:#2563eb">
              <div class="kpi-lbl">Observations brutes</div>
              <div class="kpi-val num" data-count-to="2886733" data-decimals="0">2&nbsp;886&nbsp;733</div>
              <div class="kpi-note">0 doublon détecté</div>
            </div>
            <div class="kpi" style="--kpi-c:#0d9488">
              <div class="kpi-lbl">Capteurs londoniens</div>
              <div class="kpi-val num" data-count-to="5719" data-decimals="0">5&nbsp;719</div>
              <div class="kpi-note">4&nbsp;782 communs aux 7 blocs (83,62&nbsp;%)</div>
            </div>
            <div class="kpi" style="--kpi-c:#4f46e5">
              <div class="kpi-lbl">Heures distinctes</div>
              <div class="kpi-val num" data-count-to="542" data-decimals="0">542</div>
              <div class="kpi-note">15/05/2015 → 22/05/2016</div>
            </div>
            <div class="kpi" style="--kpi-c:#059669">
              <div class="kpi-lbl">Variables du fichier</div>
              <div class="kpi-val num">17 colonnes</div>
              <div class="kpi-note">Trafic routier + météo horaire</div>
            </div>
          </div>

          <div class="row row-12 flex-1">
            <div class="box box-white span-7 reveal" style="--delay:80ms;justify-content:space-between;">
              <div>
                <h2 class="box-title" style="color:var(--c-comprendre)">Double objectif de mon projet individuel</h2>
                <p class="box-sub">Allier performance prédictive à court terme et rigueur statistique sur l’effet de la pluie.</p>
                <ul class="ppt-list" style="margin-top:10px;gap:12px;">
                  <li>
                    <strong>Prédire le trafic horaire à <span class="mono">H+1</span> :</strong>
                    estimer la variable cible <span class="mono">flow_sum</span> (nombre total de véhicules sur l’heure suivante) pour chaque capteur <span class="mono">detid</span> de Londres.
                  </li>
                  <li>
                    <strong>Évaluer l’impact réel des précipitations :</strong>
                    démêler la corrélation apparente entre pluie et trafic du cycle horaire quotidien, et mesurer l’apport réel de la pluie dans mes modèles.
                  </li>
                  <li>
                    <strong>Garantir un protocole sans fuite de données :</strong>
                    gérer les 542 heures discontinues sur un an en reconstruisant des blocs continus strictement chronologiques.
                  </li>
                </ul>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid #f1f5f9;">
                <span class="pill pill-emerald">Cible Y : flow_sum</span>
                <span class="pill pill-blue">Horizon principal : H+1</span>
                <span class="pill pill-indigo">Extensions : H+3 &amp; H+6</span>
              </div>
            </div>

            <div class="box tint-blue span-5 reveal" style="--delay:120ms">
              <h2 class="box-title">Architecture spatiale du dataset</h2>
              <p class="box-sub">Chaque capteur routier est associé à sa cellule météo la plus proche (<span class="mono">grid_id</span>).</p>
              <div class="chart-stage">
                ${C.renderLondonRainIllustration()}
              </div>
            </div>
          </div>
        </div>
        ${pptFooter(slide)}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SLIDE 3 — 01 COMPRENDRE : LES 17 COLONNES DU DATASET (ZERO SCROLL!)
     -------------------------------------------------------------------------- */
  function getFilteredCols() {
    return D.columns.filter((col) => {
      if (state.colFilter === 'trafic') return col.category === 'trafic';
      if (state.colFilter === 'meteo') return col.category === 'meteo';
      if (state.colFilter === 'spatiotemp') return col.category === 'temps' || col.category === 'spatial' || col.category === 'meta';
      if (state.colFilter === 'excluded') return col.status === 'excluded_empty' || col.status === 'excluded_leak';
      return true;
    });
  }

  function pillCls(status) {
    if (status === 'target') return 'pill-emerald';
    if (status.startsWith('excluded')) return 'pill-rose';
    if (status === 'meteo') return 'pill-blue';
    if (status === 'transformed' || status === 'key') return 'pill-indigo';
    if (status === 'feature') return 'pill-teal';
    return 'pill-slate';
  }

  function renderSlide3(slide) {
    const cols = getFilteredCols();
    const activeCol = D.columns.find((c) => c.index === state.selectedColIndex) || D.columns[9];

    return `
      <div class="ppt-slide dir-${state.direction}">
        ${pptHeader(slide)}
        <div class="ppt-body">
          <!-- Barre de filtres compacte -->
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;flex-shrink:0;">
            <div class="seg">
              <button type="button" class="seg-btn ${state.colFilter === 'all' ? 'active' : ''}" data-col-filter="all">Toutes (17)</button>
              <button type="button" class="seg-btn ${state.colFilter === 'trafic' ? 'active' : ''}" data-col-filter="trafic">Trafic &amp; Cible (6)</button>
              <button type="button" class="seg-btn ${state.colFilter === 'meteo' ? 'active' : ''}" data-col-filter="meteo">Météo (2)</button>
              <button type="button" class="seg-btn ${state.colFilter === 'spatiotemp' ? 'active' : ''}" data-col-filter="spatiotemp">Temps &amp; Espace (9)</button>
              <button type="button" class="seg-btn ${state.colFilter === 'excluded' ? 'active' : ''}" data-col-filter="excluded">Exclues / Fuite (3)</button>
            </div>
            <div class="seg">
              <button type="button" class="seg-btn ${state.colView === 'cards' ? 'active' : ''}" data-col-view="cards">Grille 17 cartes</button>
              <button type="button" class="seg-btn ${state.colView === 'table' ? 'active' : ''}" data-col-view="table">Tableau</button>
            </div>
          </div>

          ${
            state.colView === 'cards'
              ? `
                <div class="cols-grid-compact reveal" style="--delay:40ms">
                  ${cols
                    .map(
                      (col) => `
                    <div class="col-tile ${col.status === 'target' ? 'is-target' : col.status.startsWith('excluded') ? 'is-excluded' : ''} ${col.index === activeCol.index ? 'is-selected' : ''}" data-col-select="${col.index}">
                      <div class="col-tile-top">
                        <span class="col-tile-name">${col.index}. ${col.name}</span>
                        <span class="pill ${pillCls(col.status)}" style="font-size:0.61rem;padding:1.5px 6px;">${col.statusLabel}</span>
                      </div>
                      <div class="col-tile-meta">
                        <span class="mono">${col.type}</span>
                        <span class="num" style="font-weight:700;color:${col.missingNum === 100 ? '#be123c' : col.missingNum > 0 ? '#b45309' : '#047857'}">${col.missing} manq.</span>
                      </div>
                      <div class="col-tile-role">${col.description}</div>
                    </div>`
                    )
                    .join('')}
                </div>
                <div class="col-detail-strip">
                  <div>
                    <strong class="mono">${activeCol.index}. ${activeCol.name}</strong>
                    <span class="pill ${pillCls(activeCol.status)}" style="margin:0 6px;">${activeCol.statusLabel}</span>
                    <span>${activeCol.description}</span>
                  </div>
                  <span style="font-size:0.7rem;color:var(--text-muted);white-space:nowrap;">Schéma : 17 col. finales (18 avec <span class="mono">precipitation_type</span>)</span>
                </div>
              `
              : `
                <div class="tbl-box reveal" style="--delay:40ms">
                  <table class="ppt-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Colonne</th>
                        <th>Type</th>
                        <th class="r">Manquant</th>
                        <th>Statut</th>
                        <th>Rôle dans mon pipeline</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${cols
                        .map(
                          (col) => `
                        <tr class="${col.status === 'target' ? 'row-best' : col.status.startsWith('excluded') ? 'row-weak' : ''}">
                          <td class="num">${col.index}</td>
                          <td><strong class="mono">${col.name}</strong></td>
                          <td class="mono" style="color:var(--text-muted)">${col.type}</td>
                          <td class="r num" style="font-weight:700;color:${col.missingNum === 100 ? '#be123c' : col.missingNum > 0 ? '#b45309' : '#047857'}">${col.missing}</td>
                          <td><span class="pill ${pillCls(col.status)}">${col.statusLabel}</span></td>
                          <td style="white-space:normal;">${col.description}</td>
                        </tr>`
                        )
                        .join('')}
                    </tbody>
                  </table>
                </div>
              `
          }
        </div>
        ${pptFooter(slide)}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SLIDE 4 — 01 COMPRENDRE : ANALYSE DE LA PLUIE & PARADOXE DE SIMPSON
     -------------------------------------------------------------------------- */
  function renderSlide4(slide) {
    return `
      <div class="ppt-slide dir-${state.direction}">
        ${pptHeader(slide)}
        <div class="ppt-body">
          <div class="row row-4 reveal" style="--delay:30ms">
            <div class="kpi tint-amber" style="--kpi-c:#d97706">
              <div class="kpi-lbl">Écart brut global (biaisé)</div>
              <div class="kpi-val num">+10,80&nbsp;%</div>
              <div class="kpi-note">Corrélation linéaire faible : <strong>+0,031</strong></div>
            </div>
            <div class="kpi" style="--kpi-c:#2563eb">
              <div class="kpi-lbl">Moyenne à heure égale</div>
              <div class="kpi-val num">+1,22&nbsp;%</div>
              <div class="kpi-note">L’illusion disparaît dès que je contrôle l’heure</div>
            </div>
            <div class="kpi" style="--kpi-c:#0d9488">
              <div class="kpi-lbl">Médiane à heure égale</div>
              <div class="kpi-val num">-1,24&nbsp;%</div>
              <div class="kpi-note">Légère baisse sur la majorité des créneaux</div>
            </div>
            <div class="kpi tint-rose" style="--kpi-c:#e11d48">
              <div class="kpi-lbl">Baisses journée / soirée</div>
              <div class="kpi-val num" style="font-size:1.18rem;">-6,49&nbsp;% · -6,74&nbsp;%</div>
              <div class="kpi-note">Mesurées à <strong>16h</strong> et <strong>21h</strong> sous la pluie</div>
            </div>
          </div>

          <div class="row row-12 flex-1">
            <div class="box box-white span-8 reveal" style="--delay:70ms">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                <h2 class="box-title" style="margin:0;">Comparaison heure par heure (00h–23h)</h2>
                <div class="seg">
                  <button type="button" class="seg-btn ${state.rainMode === 'profile' ? 'active' : ''}" data-rain-mode="profile">Rain vs No Rain</button>
                  <button type="button" class="seg-btn ${state.rainMode === 'diff' ? 'active' : ''}" data-rain-mode="diff">Écart relatif (%)</button>
                  <button type="button" class="seg-btn ${state.rainMode === 'share' ? 'active' : ''}" data-rain-mode="share">Biais horaire</button>
                </div>
              </div>
              <div id="rain-chart-container" class="chart-stage"></div>
            </div>

            <div class="span-4" style="display:flex;flex-direction:column;gap:11px;min-height:0;">
              <div class="box tint-amber flex-1 reveal" style="--delay:110ms;justify-content:center;">
                <span class="pill pill-amber" style="width:fit-content;margin-bottom:6px;">Paradoxe de Simpson</span>
                <h3 class="box-title" style="color:#b45309;">Pourquoi le +10,80&nbsp;% est un piège</h3>
                <p style="margin:0;font-size:0.8rem;line-height:1.48;">
                  Dans mes données, il pleut proportionnellement plus souvent durant les <strong>heures chargées (08h–18h)</strong> que la nuit.
                  Sans stratifier par heure, j’attribue à tort le trafic de pointe à la pluie.
                </p>
              </div>
              <div class="box tint-blue flex-1 reveal" style="--delay:150ms;justify-content:center;">
                <span class="pill pill-blue" style="width:fit-content;margin-bottom:6px;">Impact modélisation</span>
                <h3 class="box-title" style="color:#1d4ed8;">Ce que j’en déduis pour mes modèles</h3>
                <p style="margin:0;font-size:0.8rem;line-height:1.48;">
                  Le cycle horaire et l’historique récent dominent largement la météo : mon modèle <strong>GRU-12h (Sans pluie)</strong> généralisera mieux sur le Bloc 6 que la version avec pluie.
                </p>
              </div>
            </div>
          </div>
        </div>
        ${pptFooter(slide)}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SLIDE 5 — 02 PRÉPARER : NETTOYAGE & TRANSFORMATIONS
     -------------------------------------------------------------------------- */
  function renderSlide5(slide) {
    return `
      <div class="ppt-slide dir-${state.direction}">
        ${pptHeader(slide)}
        <div class="ppt-body">
          <div class="row row-4 reveal" style="--delay:30ms">
            <div class="kpi tint-emerald" style="--kpi-c:#059669">
              <div class="kpi-lbl">Cible flow_sum</div>
              <div class="kpi-val num">0,00&nbsp;%</div>
              <div class="kpi-note">Aucune valeur manquante</div>
            </div>
            <div class="kpi tint-rose" style="--kpi-c:#e11d48">
              <div class="kpi-lbl">speed_mean &amp; weight</div>
              <div class="kpi-val num">100&nbsp;% vides</div>
              <div class="kpi-note">Colonnes exclues dès le nettoyage</div>
            </div>
            <div class="kpi tint-rose" style="--kpi-c:#be123c">
              <div class="kpi-lbl">Anti-fuite (Leakage)</div>
              <div class="kpi-val num">r ≈ 0,997</div>
              <div class="kpi-note"><span class="mono">flow_mean_5min</span> contemporain exclu</div>
            </div>
            <div class="kpi tint-teal" style="--kpi-c:#0d9488">
              <div class="kpi-lbl">Précipitations</div>
              <div class="kpi-val num">4,13&nbsp;%</div>
              <div class="kpi-note">Valeurs manquantes météo gérées</div>
            </div>
          </div>

          <div class="box box-white flex-1 reveal" style="--delay:80ms">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
              <h2 class="box-title" style="margin:0;">Schéma de ma fenêtre glissante temporelle → prédiction H+1</h2>
              <div class="seg">
                <button type="button" class="seg-btn ${state.windowHours === 12 ? 'active' : ''}" data-win-hours="12">Fenêtre 12 h</button>
                <button type="button" class="seg-btn ${state.windowHours === 24 ? 'active' : ''}" data-win-hours="24">Fenêtre 24 h</button>
              </div>
            </div>
            <div id="sliding-window-stage" class="chart-stage">
              ${C.renderSlidingWindowIllustration(state.windowHours)}
            </div>
          </div>

          <div class="row row-3 reveal" style="--delay:120ms;flex-shrink:0;">
            <div class="box tint-teal" style="padding:10px 13px;">
              <h3 class="box-title" style="font-size:0.84rem;color:#0f766e;">Variables calendaires cycliques</h3>
              <p style="margin:0;font-size:0.76rem;line-height:1.4;">
                <span class="mono">hour_sin</span>, <span class="mono">hour_cos</span> (23h proche de 00h) et <span class="mono">is_weekend</span> capturent les rythmes urbains.
              </p>
            </div>
            <div class="box tint-blue" style="padding:10px 13px;">
              <h3 class="box-title" style="font-size:0.84rem;color:#1d4ed8;">Séquences 12 h / 24 h &amp; Lags</h3>
              <p style="margin:0;font-size:0.76rem;line-height:1.4;">
                Séquences temporelles pour mes modèles GRU/LSTM et variables décalées (<span class="mono">lags</span>) pour Scikit-learn &amp; XGBoost.
              </p>
            </div>
            <div class="box tint-indigo" style="padding:10px 13px;">
              <h3 class="box-title" style="font-size:0.84rem;color:#4338ca;">StandardScaler sur Train seul</h3>
              <p style="margin:0;font-size:0.76rem;line-height:1.4;">
                Normalisation apprise exclusivement sur les Blocs 0–4, puis appliquée sans fuite à la Validation et au Test.
              </p>
            </div>
          </div>
        </div>
        ${pptFooter(slide)}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SLIDE 6 — 02 PRÉPARER : LES 7 BLOCS TEMPORELS & DÉCOUPAGE (ESPRIT 80/20)
     -------------------------------------------------------------------------- */
  function renderSlide6(slide) {
    const sel = state.selectedBlockId !== null ? D.temporalBlocks[state.selectedBlockId] : null;
    return `
      <div class="ppt-slide dir-${state.direction}">
        ${pptHeader(slide)}
        <div class="ppt-body">
          <div class="box box-white flex-1 reveal" style="--delay:40ms">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
              <h2 class="box-title" style="margin:0;">Reconstruction des 7 blocs continus (sauts &gt; 1 h isolés par <span class="mono">block / run_id</span>)</h2>
              <span class="pill pill-teal num">4&nbsp;782 capteurs communs (83,62&nbsp;%)</span>
            </div>
            <div id="blocks-svg-stage" class="chart-stage">
              ${C.renderSevenBlocksIllustration(state.selectedBlockId)}
            </div>
            ${
              sel
                ? `<div style="margin-top:6px;padding:6px 11px;border-radius:8px;background:var(--surface-muted);font-size:0.76rem;display:flex;justify-content:space-between;align-items:center;">
                    <span><strong>${sel.label} (${sel.splitLabel}) :</strong> ${sel.desc}</span>
                    <button type="button" class="seg-btn" id="btn-clear-block">Réinitialiser</button>
                  </div>`
                : ''
            }
          </div>

          <div class="row row-3 reveal" style="--delay:90ms;flex-shrink:0;">
            <div class="kpi tint-blue" style="--kpi-c:#2563eb">
              <div class="kpi-lbl">Entraînement · Blocs 0 à 4</div>
              <div class="kpi-val num">~1,52&nbsp;M séquences</div>
              <div class="kpi-note"><strong>291 heures</strong> continues · ajustement du <span class="mono">StandardScaler</span></div>
            </div>
            <div class="kpi tint-teal" style="--kpi-c:#0d9488">
              <div class="kpi-lbl">Validation · Bloc 5</div>
              <div class="kpi-val num">~160&nbsp;k séquences</div>
              <div class="kpi-note"><strong>29 heures</strong> continues · sélection &amp; early stopping</div>
            </div>
            <div class="kpi tint-indigo" style="--kpi-c:#4f46e5">
              <div class="kpi-lbl">Test commun · Bloc 6</div>
              <div class="kpi-val num">~625&nbsp;k séquences</div>
              <div class="kpi-note"><strong>113 heures</strong> continues · terrain d’évaluation unique</div>
            </div>
          </div>

          <div class="box tint-indigo reveal" style="--delay:130ms;padding:10px 14px;flex-direction:row;align-items:center;justify-content:space-between;gap:14px;flex-shrink:0;">
            <div style="font-size:0.8rem;line-height:1.42;color:var(--text-strong);">
              <strong>Dans l’esprit d’un partage 80/20 sans casser les blocs :</strong> environ <strong>73&nbsp;% apprentissage/validation</strong> et <strong>27&nbsp;% test final</strong> dans l’ordre chronologique strict, avec <strong>0 fenêtre à cheval</strong> sur une coupure.
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0;">
              <span class="pill pill-blue">~73&nbsp;% Train+Val</span>
              <span class="pill pill-indigo">~27&nbsp;% Test Bloc 6</span>
            </div>
          </div>
        </div>
        ${pptFooter(slide)}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SLIDE 7 — 03 ÉVALUER : COMPARAISON DES 10 MODÈLES SUR LE BLOC 6
     -------------------------------------------------------------------------- */
  function renderSlide7(slide) {
    return `
      <div class="ppt-slide dir-${state.direction}">
        ${pptHeader(slide)}
        <div class="ppt-body">
          <div class="row row-12 flex-1">
            <!-- Left: Interactive Chart -->
            <div class="box box-white span-7 reveal" style="--delay:40ms">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
                <div class="seg">
                  <button type="button" class="seg-btn ${state.benchMetric === 'r2' ? 'active' : ''}" data-bench-metric="r2">Score R²</button>
                  <button type="button" class="seg-btn ${state.benchMetric === 'rmse' ? 'active' : ''}" data-bench-metric="rmse">RMSE</button>
                  <button type="button" class="seg-btn ${state.benchMetric === 'mae' ? 'active' : ''}" data-bench-metric="mae">MAE</button>
                </div>
                <div class="seg">
                  <button type="button" class="seg-btn ${state.benchFamily === 'all' ? 'active' : ''}" data-bench-family="all">Tous (10)</button>
                  <button type="button" class="seg-btn ${state.benchFamily === 'rnn' ? 'active' : ''}" data-bench-family="rnn">RNN</button>
                  <button type="button" class="seg-btn ${state.benchFamily === 'ml' ? 'active' : ''}" data-bench-family="ml">ML</button>
                  <button type="button" class="seg-btn ${state.benchFamily === 'gnn' ? 'active' : ''}" data-bench-family="gnn">GNN</button>
                </div>
              </div>
              <div id="benchmark-chart-stage" class="chart-stage"></div>
            </div>

            <!-- Right: Exact 10-model table + Ablation Pluie & Fenêtre -->
            <div class="span-5" style="display:flex;flex-direction:column;gap:10px;min-height:0;">
              <div class="tbl-box reveal" style="--delay:80ms">
                <table class="ppt-table">
                  <thead>
                    <tr>
                      <th>Modèle (Bloc 6)</th>
                      <th class="r">MAE</th>
                      <th class="r">RMSE</th>
                      <th class="r">R²</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${D.benchmarkModels
                      .map(
                        (m) => `
                      <tr class="${m.highlight === 'best-overall' ? 'row-best' : m.highlight === 'best-mae' ? 'row-mae' : m.familyKey === 'gnn' ? 'row-weak' : ''}">
                        <td><strong>${m.name}</strong></td>
                        <td class="r num" style="font-weight:${m.id === 'gru-24h-rain' ? '800' : '600'};color:${m.id === 'gru-24h-rain' ? '#0f766e' : 'inherit'}">${C.fmtFr(m.mae, 2)}</td>
                        <td class="r num" style="font-weight:${m.id === 'gru-12h-no-rain' ? '800' : '600'};color:${m.id === 'gru-12h-no-rain' ? '#047857' : 'inherit'}">${C.fmtFr(m.rmse, 2)}</td>
                        <td class="r num" style="font-weight:${m.id === 'gru-12h-no-rain' ? '800' : '600'};color:${m.id === 'gru-12h-no-rain' ? '#047857' : m.familyKey === 'gnn' ? '#be123c' : 'inherit'}">${C.fmtFr(m.r2, 4)}</td>
                      </tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>

              <div class="box tint-emerald reveal" style="--delay:120ms;padding:10px 13px;flex-shrink:0;">
                <h3 class="box-title" style="font-size:0.82rem;color:#047857;margin-bottom:4px;">Ablation Pluie &amp; 12 h vs 24 h</h3>
                <p style="margin:0;font-size:0.75rem;line-height:1.42;color:var(--text-strong);">
                  • <strong>GRU-12h Sans pluie</strong> (R² <strong>0,9582</strong>, RMSE <strong>677,38</strong>) bat <strong>GRU-12h Avec pluie</strong> (R² 0,9547).<br/>
                  • <strong>GRU-24h Avec pluie</strong> décroche le meilleur MAE (<strong>329,18</strong>), tandis que <strong>RandomForest</strong> (R² 0,9558) domine le tabulaire.
                </p>
              </div>
            </div>
          </div>
        </div>
        ${pptFooter(slide)}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SLIDE 8 — 03 ÉVALUER : MULTI-HORIZON, NIVEAUX DE TRAFIC & LIMITES
     -------------------------------------------------------------------------- */
  function renderSlide8(slide) {
    return `
      <div class="ppt-slide dir-${state.direction}">
        ${pptHeader(slide)}
        <div class="ppt-body">
          <div class="row row-2 flex-1">
            <div class="box box-white reveal" style="--delay:40ms">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px;">
                <h2 class="box-title" style="margin:0;">Multi-horizon : H+1, H+3, H+6</h2>
                <span class="pill pill-indigo">Dégradation progressive</span>
              </div>
              <div id="multi-horizon-stage" class="chart-stage"></div>
              <div class="num" style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--text-muted);padding-top:4px;border-top:1px solid #f1f5f9;">
                <span style="white-space:nowrap;">H+1 : RMSE <strong>1&nbsp;234,18</strong></span>
                <span style="white-space:nowrap;">H+3 : RMSE <strong>1&nbsp;523,22</strong></span>
                <span style="white-space:nowrap;">H+6 : RMSE <strong>1&nbsp;697,79</strong></span>
              </div>
            </div>

            <div class="box box-white reveal" style="--delay:80ms">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:2px;">
                <h2 class="box-title" style="margin:0;">Niveaux de trafic à H+1 (MAE vs sMAPE)</h2>
                <span class="pill pill-teal">Fort trafic : sMAPE 13,25&nbsp;%</span>
              </div>
              <div id="traffic-levels-stage" class="chart-stage"></div>
              <div class="num" style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--text-muted);padding-top:4px;border-top:1px solid #f1f5f9;">
                <span style="white-space:nowrap;">Faible : RMSE <strong>736,09</strong></span>
                <span style="white-space:nowrap;">Moyen : RMSE <strong>831,64</strong></span>
                <span style="white-space:nowrap;">Élevé : RMSE <strong>1&nbsp;825,00</strong></span>
              </div>
            </div>
          </div>

          <div class="row row-2 reveal" style="--delay:120ms;flex-shrink:0;">
            <div class="box tint-rose" style="padding:11px 14px;">
              <h3 class="box-title" style="font-size:0.84rem;color:#be123c;">Limites identifiées (notamment mes GNN)</h3>
              <ul class="ppt-list" style="gap:5px;">
                <li style="font-size:0.76rem;"><strong>GNN pénalisés</strong> (<span class="mono">GNN_LSTM</span> 0,4955 ; <span class="mono">SpatialGNN</span> 0,4839) : <strong>absence de graphe routier réel</strong> et seulement <strong>292 snapshots</strong> complets.</li>
                <li style="font-size:0.76rem;"><strong>Faible trafic (&lt; 1&nbsp;080,9) :</strong> sMAPE élevé (<strong>143,06&nbsp;%</strong>) car les très petits débits nocturnes amplifient l’erreur relative.</li>
              </ul>
            </div>

            <div class="box tint-indigo" style="padding:11px 14px;">
              <h3 class="box-title" style="font-size:0.84rem;color:#4338ca;">Mes pistes d’amélioration</h3>
              <ul class="ppt-list" style="gap:5px;">
                <li style="font-size:0.76rem;"><strong>Graphe routier réel (OpenStreetMap)</strong> sur une série pluriannuelle continue pour exploiter la vraie connectivité spatiale.</li>
                <li style="font-size:0.76rem;"><strong>Multi-horizon direct + transformation <span class="mono">log1p</span></strong> pour améliorer H+3/H+6 et stabiliser les faibles volumes nocturnes.</li>
              </ul>
            </div>
          </div>
        </div>
        ${pptFooter(slide)}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SLIDE 9 — CONCLUSION & MODÈLE RETENU
     -------------------------------------------------------------------------- */
  function renderSlide9(slide) {
    return `
      <div class="ppt-slide dir-${state.direction}">
        ${pptHeader(slide)}
        <div class="ppt-body">
          <div class="row row-3 reveal" style="--delay:30ms;flex-shrink:0;">
            <div class="box tint-blue" style="padding:11px 14px;">
              <span class="pill pill-blue" style="width:fit-content;margin-bottom:5px;">01 Comprendre</span>
              <h3 class="box-title" style="font-size:0.86rem;">Paradoxe de Simpson déjoué</h3>
              <p style="margin:0;font-size:0.76rem;line-height:1.44;">
                +10,80&nbsp;% brut dû au biais horaire ; à heure égale l’écart moyen chute à <strong>+1,22&nbsp;%</strong> (médiane <strong>-1,24&nbsp;%</strong>) avec légère baisse en journée (-6,49&nbsp;% à 16h, -6,74&nbsp;% à 21h).
              </p>
            </div>

            <div class="box tint-teal" style="padding:11px 14px;">
              <span class="pill pill-teal" style="width:fit-content;margin-bottom:5px;">02 Préparer</span>
              <h3 class="box-title" style="font-size:0.86rem;">Pipeline chronologique sans fuite</h3>
              <p style="margin:0;font-size:0.76rem;line-height:1.44;">
                Exclusion de <span class="mono">speed_mean</span> et <span class="mono">flow_mean_5min</span>, <strong>7 blocs continus</strong>, <strong>4&nbsp;782 capteurs communs</strong> et <span class="mono">StandardScaler</span> sur Train seul.
              </p>
            </div>

            <div class="box tint-indigo" style="padding:11px 14px;">
              <span class="pill pill-indigo" style="width:fit-content;margin-bottom:5px;">03 Évaluer</span>
              <h3 class="box-title" style="font-size:0.86rem;">Architecture GRU en tête</h3>
              <p style="margin:0;font-size:0.76rem;line-height:1.44;">
                <strong>GRU-12h (Sans pluie)</strong> obtient le meilleur RMSE (<strong>677,38</strong>) et R² (<strong>0,9582</strong>) ; <strong>GRU-24h (Avec pluie)</strong> atteint le meilleur MAE (<strong>329,18</strong>).
              </p>
            </div>
          </div>

          <div class="row row-12 flex-1">
            <div class="box tint-emerald span-6 reveal" style="--delay:80ms;justify-content:space-between;">
              <div>
                <span class="pill pill-emerald" style="margin-bottom:7px;">Modèle retenu</span>
                <h2 class="box-title" style="font-size:0.98rem;">Pourquoi je retiens GRU pour mon projet</h2>
                <ul class="ppt-list" style="margin-top:8px;gap:10px;">
                  <li>
                    <strong>Choix principal — <span class="mono">GRU-12h (Sans pluie)</span> :</strong>
                    meilleure généralisation globale sur le Bloc 6 (R² <strong class="num">0,9582</strong>, RMSE <strong class="num">677,38</strong>), architecture plus légère qu’un LSTM et sans bruit météo superflu.
                  </li>
                  <li>
                    <strong>Alternative ciblée — <span class="mono">GRU-24h (Avec pluie)</span> :</strong>
                    intéressante si mon critère prioritaire est uniquement le MAE (<strong class="num">329,18</strong>), au prix d’un RMSE plus élevé (<strong class="num">725,47</strong>).
                  </li>
                </ul>
              </div>
              <div style="padding:10px 14px;border-radius:11px;background:#0f172a;color:#ffffff;display:flex;align-items:center;justify-content:space-between;">
                <span style="font-size:0.84rem;font-weight:700;">Merci pour votre attention !</span>
                <span class="pill pill-emerald" style="background:rgba(16,185,129,0.2);color:#6ee7b7;border-color:rgba(110,231,183,0.4);">Place aux questions</span>
              </div>
            </div>

            <div class="box box-white span-6 reveal" style="--delay:120ms;justify-content:space-between;">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
                <h2 class="box-title" style="margin:0;">Artefacts sauvegardés</h2>
                <span class="pill pill-emerald mono">saved_model_gru/</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:8px;flex:1;justify-content:center;">
                ${D.savedArtifacts
                  .map(
                    (art) => `
                  <div class="art-row">
                    <div class="art-ico" aria-hidden="true">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                      </svg>
                    </div>
                    <div style="min-width:0;">
                      <div style="display:flex;align-items:center;gap:6px;">
                        <strong class="mono" style="font-size:0.78rem;color:var(--text-strong);">${art.file}</strong>
                        <span class="pill pill-slate" style="font-size:0.62rem;">${art.kind}</span>
                      </div>
                      <div style="font-size:0.72rem;color:var(--text-muted);line-height:1.32;">${art.desc}</div>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
        ${pptFooter(slide)}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SOMMAIRE OVERLAY & CHROME UPDATES
     -------------------------------------------------------------------------- */
  function renderMenu() {
    const groups = [
      { label: 'Introduction', color: '#334155', slides: D.slides.filter((s) => s.phase === 'intro') },
      { label: '01 Comprendre', color: '#2563eb', slides: D.slides.filter((s) => s.phase === 'comprendre') },
      { label: '02 Préparer', color: '#0d9488', slides: D.slides.filter((s) => s.phase === 'preparer') },
      { label: '03 Évaluer', color: '#4f46e5', slides: D.slides.filter((s) => s.phase === 'evaluer') }
    ];
    const list = document.getElementById('menu-list');
    list.innerHTML = groups
      .map(
        (g) => `
        <div class="menu-group-lbl"><span class="menu-dot" style="background:${g.color}"></span>${g.label}</div>
        ${g.slides
          .map((s) => {
            const idx = s.number - 1;
            return `
              <button type="button" class="menu-item ${idx === state.currentIndex ? 'active' : ''}" data-goto="${idx}">
                <span class="menu-num num">${s.number}</span>
                <span>${s.navTitle}</span>
              </button>
            `;
          })
          .join('')}
      `
      )
      .join('');

    list.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        goToSlide(parseInt(btn.getAttribute('data-goto'), 10));
        setMenuOpen(false);
      });
    });
  }

  function updateChrome() {
    const slide = D.slides[state.currentIndex];
    document.body.setAttribute('data-phase', slide.phase);

    document.getElementById('progress-fill').style.width = `${((state.currentIndex + 1) / D.slides.length) * 100}%`;

    document.querySelectorAll('.phase-pill').forEach((p) => {
      p.classList.toggle('active', p.getAttribute('data-target-phase') === slide.phase);
    });

    const isFirst = state.currentIndex === 0;
    const isLast = state.currentIndex === D.slides.length - 1;
    document.getElementById('btn-prev').disabled = isFirst;
    document.getElementById('edge-prev').disabled = isFirst;
    document.getElementById('btn-next').disabled = isLast;
    document.getElementById('edge-next').disabled = isLast;
    document.getElementById('btn-next-label').textContent = isLast ? 'Terminé' : 'Suivante';
    document.getElementById('step-counter').textContent = `${state.currentIndex + 1} / ${D.slides.length}`;

    const dots = document.getElementById('step-dots');
    dots.innerHTML = D.slides
      .map(
        (s, idx) =>
          `<button type="button" class="step-dot ${idx === state.currentIndex ? 'active' : ''}" title="Diapositive ${s.number} : ${s.navTitle}" data-goto="${idx}"></button>`
      )
      .join('');
    dots.querySelectorAll('[data-goto]').forEach((b) => {
      b.addEventListener('click', () => goToSlide(parseInt(b.getAttribute('data-goto'), 10)));
    });

    // Update floating oral drawer text
    document.getElementById('oral-slide-ref').textContent = `Diapositive ${slide.number} / ${D.slides.length} — ${slide.navTitle}`;
    document.getElementById('oral-drawer-text').textContent = `« ${slide.oralNote} »`;
    document.getElementById('oral-drawer').classList.toggle('open', state.oralOpen);
    document.getElementById('btn-toggle-oral').classList.toggle('active', state.oralOpen);

    renderMenu();
  }

  /* --------------------------------------------------------------------------
     RENDER CURRENT SLIDE & INTERACTIVITY
     -------------------------------------------------------------------------- */
  function renderCurrentSlide() {
    const slide = D.slides[state.currentIndex];
    const stage = document.getElementById('slide-stage');
    const renderers = [
      renderSlide1,
      renderSlide2,
      renderSlide3,
      renderSlide4,
      renderSlide5,
      renderSlide6,
      renderSlide7,
      renderSlide8,
      renderSlide9
    ];

    stage.innerHTML = renderers[state.currentIndex](slide);

    stage.querySelectorAll('[data-goto]').forEach((el) => {
      el.addEventListener('click', () => goToSlide(parseInt(el.getAttribute('data-goto'), 10)));
    });

    stage.querySelectorAll('[data-open-oral]').forEach((el) => {
      el.addEventListener('click', () => setOralOpen(!state.oralOpen));
    });

    C.bindSvgTooltips(stage);

    if (slide.id === 'colonnes') {
      stage.querySelectorAll('[data-col-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.colFilter = btn.getAttribute('data-col-filter');
          renderCurrentSlide();
        });
      });
      stage.querySelectorAll('[data-col-view]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.colView = btn.getAttribute('data-col-view');
          renderCurrentSlide();
        });
      });
      stage.querySelectorAll('[data-col-select]').forEach((tile) => {
        tile.addEventListener('click', () => {
          state.selectedColIndex = parseInt(tile.getAttribute('data-col-select'), 10);
          renderCurrentSlide();
        });
      });
    }

    if (slide.id === 'pluie') {
      const box = document.getElementById('rain-chart-container');
      C.renderRainChart(box, state.rainMode);
      stage.querySelectorAll('[data-rain-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.rainMode = btn.getAttribute('data-rain-mode');
          stage.querySelectorAll('[data-rain-mode]').forEach((b) => b.classList.toggle('active', b === btn));
          C.renderRainChart(box, state.rainMode);
        });
      });
    }

    if (slide.id === 'preparation') {
      stage.querySelectorAll('[data-win-hours]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.windowHours = parseInt(btn.getAttribute('data-win-hours'), 10);
          stage.querySelectorAll('[data-win-hours]').forEach((b) => b.classList.toggle('active', b === btn));
          const winStage = document.getElementById('sliding-window-stage');
          winStage.innerHTML = C.renderSlidingWindowIllustration(state.windowHours);
          C.bindSvgTooltips(winStage);
        });
      });
    }

    if (slide.id === 'blocs') {
      stage.querySelectorAll('.block-node').forEach((g) => {
        g.addEventListener('click', () => {
          const bid = parseInt(g.getAttribute('data-block-id'), 10);
          state.selectedBlockId = state.selectedBlockId === bid ? null : bid;
          renderCurrentSlide();
        });
      });
      const clearBtn = document.getElementById('btn-clear-block');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          state.selectedBlockId = null;
          renderCurrentSlide();
        });
      }
    }

    if (slide.id === 'benchmark') {
      const benchBox = document.getElementById('benchmark-chart-stage');
      C.renderBenchmarkChart(benchBox, state.benchMetric, state.benchFamily);
      stage.querySelectorAll('[data-bench-metric]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.benchMetric = btn.getAttribute('data-bench-metric');
          stage.querySelectorAll('[data-bench-metric]').forEach((b) => b.classList.toggle('active', b === btn));
          C.renderBenchmarkChart(benchBox, state.benchMetric, state.benchFamily);
        });
      });
      stage.querySelectorAll('[data-bench-family]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.benchFamily = btn.getAttribute('data-bench-family');
          stage.querySelectorAll('[data-bench-family]').forEach((b) => b.classList.toggle('active', b === btn));
          C.renderBenchmarkChart(benchBox, state.benchMetric, state.benchFamily);
        });
      });
    }

    if (slide.id === 'analyses') {
      C.renderMultiHorizonChart(document.getElementById('multi-horizon-stage'));
      C.renderTrafficLevelsChart(document.getElementById('traffic-levels-stage'));
    }

    animateCounters(stage);
    updateChrome();
  }

  function goToSlide(idx) {
    const clamped = Math.max(0, Math.min(D.slides.length - 1, idx));
    state.direction = clamped >= state.currentIndex ? 'next' : 'prev';
    state.currentIndex = clamped;
    renderCurrentSlide();
  }

  function setOralOpen(open) {
    state.oralOpen = open;
    document.getElementById('oral-drawer').classList.toggle('open', open);
    document.getElementById('btn-toggle-oral').classList.toggle('active', open);
  }

  function setMenuOpen(open) {
    state.menuOpen = open;
    document.getElementById('menu-drawer').classList.toggle('open', open);
    document.getElementById('menu-backdrop').classList.toggle('open', open);
    document.getElementById('btn-toggle-menu').classList.toggle('active', open);
  }

  function toggleInstantMode() {
    state.instantMode = !state.instantMode;
    document.body.classList.toggle('instant-mode', state.instantMode);
    document.getElementById('btn-toggle-anim').classList.toggle('active', state.instantMode);
    document.getElementById('anim-label').textContent = state.instantMode ? 'Instantané' : 'Animations';
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  /* --------------------------------------------------------------------------
     INIT & SHORTCUTS
     -------------------------------------------------------------------------- */
  function init() {
    document.getElementById('btn-prev').addEventListener('click', () => goToSlide(state.currentIndex - 1));
    document.getElementById('edge-prev').addEventListener('click', () => goToSlide(state.currentIndex - 1));
    document.getElementById('btn-next').addEventListener('click', () => goToSlide(state.currentIndex + 1));
    document.getElementById('edge-next').addEventListener('click', () => goToSlide(state.currentIndex + 1));

    document.getElementById('btn-toggle-oral').addEventListener('click', () => setOralOpen(!state.oralOpen));
    document.getElementById('btn-close-oral').addEventListener('click', () => setOralOpen(false));
    document.getElementById('btn-toggle-menu').addEventListener('click', () => setMenuOpen(!state.menuOpen));
    document.getElementById('btn-close-menu').addEventListener('click', () => setMenuOpen(false));
    document.getElementById('menu-backdrop').addEventListener('click', () => setMenuOpen(false));
    document.getElementById('btn-toggle-anim').addEventListener('click', toggleInstantMode);
    document.getElementById('btn-fullscreen').addEventListener('click', toggleFullscreen);

    document.querySelectorAll('.phase-pill').forEach((pill) => {
      pill.addEventListener('click', () => goToSlide(parseInt(pill.getAttribute('data-goto'), 10)));
    });

    document.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        goToSlide(state.currentIndex + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goToSlide(state.currentIndex - 1);
      } else if (e.key === 'o' || e.key === 'O') {
        setOralOpen(!state.oralOpen);
      } else if (e.key === 'm' || e.key === 'M') {
        setMenuOpen(!state.menuOpen);
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      } else if (e.key === 'a' || e.key === 'A') {
        toggleInstantMode();
      } else if (e.key === 'Escape') {
        setMenuOpen(false);
        setOralOpen(false);
      }
    });

    renderCurrentSlide();
  }

  init();
})();
