/* ============================================================================
   GRAPHIQUES INTERACTIFS SVG & ILLUSTRATIONS THÉMATIQUES (100 % HORS-LIGNE)
   ============================================================================ */

window.PresentationCharts = (function () {
  const D = window.PRESENTATION_DATA;

  function fmtFr(num, decimals = 2) {
    const fixed = Number(num).toFixed(decimals);
    const parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    return parts.length > 1 ? `${parts[0]},${parts[1]}` : parts[0];
  }

  function escAttr(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function fmtInt(num) {
    return Math.round(Number(num))
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  }

  /* --------------------------------------------------------------------------
     SHARED FLOATING TOOLTIP
     -------------------------------------------------------------------------- */
  function getTooltip() {
    let el = document.getElementById('global-chart-tooltip');
    if (!el) {
      el = document.createElement('div');
      el.id = 'global-chart-tooltip';
      el.className = 'chart-tooltip';
      document.body.appendChild(el);
    }
    return el;
  }

  function showTooltip(evt, html) {
    const tip = getTooltip();
    tip.innerHTML = html;
    tip.classList.add('visible');
    const pad = 14;
    const rect = tip.getBoundingClientRect();
    let x = evt.clientX + pad;
    let y = evt.clientY - rect.height / 2;
    if (x + rect.width > window.innerWidth - 12) {
      x = evt.clientX - rect.width - pad;
    }
    if (y < 12) y = 12;
    if (y + rect.height > window.innerHeight - 12) {
      y = window.innerHeight - rect.height - 12;
    }
    tip.style.left = `${x}px`;
    tip.style.top = `${y}px`;
  }

  function hideTooltip() {
    const tip = getTooltip();
    tip.classList.remove('visible');
  }

  function bindSvgTooltips(container) {
    const items = container.querySelectorAll('[data-tip]');
    items.forEach((node) => {
      node.addEventListener('mousemove', (e) => {
        showTooltip(e, node.getAttribute('data-tip'));
      });
      node.addEventListener('mouseenter', (e) => {
        showTooltip(e, node.getAttribute('data-tip'));
      });
      node.addEventListener('mouseleave', hideTooltip);
    });
  }

  /* --------------------------------------------------------------------------
     ILLUSTRATION 1 — CAPTEURS ROUTIERS LONDONIENS SOUS LA PLUIE
     -------------------------------------------------------------------------- */
  function renderLondonRainIllustration() {
    const drops = [
      { x: 64, y: 24, d: '0s' }, { x: 112, y: 18, d: '0.4s' }, { x: 162, y: 28, d: '0.9s' },
      { x: 214, y: 16, d: '0.2s' }, { x: 268, y: 26, d: '0.7s' }, { x: 320, y: 20, d: '1.1s' },
      { x: 368, y: 28, d: '0.5s' }, { x: 90, y: 48, d: '1.2s' }, { x: 244, y: 46, d: '0.8s' },
      { x: 342, y: 50, d: '0.3s' }
    ];

    const sensors = [
      { x: 92, y: 122, label: 'detid #0412', flow: '4 120 véh/h', col: '#2563eb' },
      { x: 186, y: 98, label: 'detid #1894', flow: '4 690 véh/h', col: '#0d9488' },
      { x: 282, y: 132, label: 'detid #3207', flow: '2 840 véh/h', col: '#4f46e5' },
      { x: 356, y: 106, label: 'detid #4782', flow: '3 510 véh/h', col: '#2563eb' }
    ];

    return `
      <svg class="chart-svg" viewBox="0 0 430 250" role="img" aria-label="Illustration du réseau de capteurs routiers londoniens sous la pluie">
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#eff6ff"/>
            <stop offset="100%" stop-color="#f8fafc"/>
          </linearGradient>
          <linearGradient id="thamesGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#bfdbfe"/>
            <stop offset="50%" stop-color="#93c5fd"/>
            <stop offset="100%" stop-color="#bae6fd"/>
          </linearGradient>
        </defs>

        <rect x="4" y="4" width="422" height="242" rx="18" fill="url(#skyGrad)" stroke="#dbeafe" stroke-width="1.5"/>

        <!-- Nuages météo légers -->
        <g opacity="0.92">
          <path d="M55 44 C55 34, 67 28, 78 32 C84 22, 102 22, 108 32 C118 32, 125 38, 125 46 C125 53, 118 58, 110 58 L65 58 C59 58, 55 52, 55 44 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
          <path d="M225 40 C225 30, 238 24, 250 28 C258 16, 279 16, 287 28 C299 28, 307 35, 307 43 C307 51, 299 56, 290 56 L238 56 C230 56, 225 49, 225 40 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
          <path d="M325 46 C325 38, 335 33, 344 36 C350 28, 365 28, 370 36 C379 36, 385 42, 385 48 C385 54, 379 58, 372 58 L334 58 C328 58, 325 52, 325 46 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
        </g>

        <!-- Gouttes de pluie animées -->
        <g stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round">
          ${drops
            .map(
              (dr) =>
                `<line class="svg-raindrop" style="animation-delay:${dr.d}" x1="${dr.x}" y1="${dr.y + 34}" x2="${dr.x - 4}" y2="${dr.y + 44}"/>`
            )
            .join('')}
        </g>

        <!-- Tamise stylisée -->
        <path d="M16 178 C85 162, 140 198, 218 176 C284 158, 340 184, 414 166" fill="none" stroke="url(#thamesGrad)" stroke-width="18" stroke-linecap="round" opacity="0.65"/>

        <!-- Grille / artères routières de Londres -->
        <g stroke="#cbd5e1" stroke-width="2.4" fill="none" stroke-linecap="round">
          <path d="M36 126 Q115 118 186 98 T356 106 L402 100"/>
          <path d="M44 156 Q160 132 282 132 T398 142"/>
          <path d="M92 78 L92 182"/>
          <path d="M186 74 L212 192"/>
          <path d="M282 82 L268 190"/>
          <path d="M356 80 L348 184"/>
        </g>

        <!-- Flux routier actif -->
        <path d="M36 126 Q115 118 186 98 T356 106" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="6 6" opacity="0.55"/>

        <!-- Capteurs detid interactifs -->
        ${sensors
          .map(
            (s, i) => `
          <g data-tip="<strong>Capteur ${s.label}</strong><br/>Débit observé : ${s.flow}<br/>Intégré aux 4 782 capteurs communs" style="cursor:pointer">
            <circle class="svg-pulse" cx="${s.x}" cy="${s.y}" r="6" fill="none" stroke="${s.col}" stroke-width="2" style="animation-delay:${i * 0.45}s"/>
            <circle cx="${s.x}" cy="${s.y}" r="6.5" fill="${s.col}" stroke="#ffffff" stroke-width="2.2"/>
          </g>`
          )
          .join('')}

        <!-- Badge télémétrie en bas -->
        <g transform="translate(22, 198)">
          <rect x="0" y="0" width="386" height="36" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.2"/>
          <circle cx="18" cy="18" r="5" fill="#059669"/>
          <text x="31" y="22" font-size="11" font-weight="700" fill="#0f172a">5 719 capteurs Londres</text>
          <text x="166" y="22" font-size="10.5" fill="#64748b">•</text>
          <text x="178" y="22" font-size="11" font-weight="700" fill="#2563eb">flow_sum → H+1</text>
          <rect x="292" y="7" width="84" height="22" rx="7" fill="#eef2ff"/>
          <text x="334" y="21.5" text-anchor="middle" font-size="10.5" font-weight="800" fill="#4f46e5">R² 0,9582</text>
        </g>
      </svg>
    `;
  }

  /* --------------------------------------------------------------------------
     ILLUSTRATION 2 — FENÊTRE GLISSANTE 12h / 24h -> H+1 + ANTI-FUITE
     -------------------------------------------------------------------------- */
  function renderSlidingWindowIllustration(windowHours = 12) {
    const stepsShown = windowHours === 12
      ? ['t-11', 't-10', 't-9', '…', 't-2', 't-1', 't']
      : ['t-23', 't-22', 't-21', '…', 't-2', 't-1', 't'];
    const boxW = 54;
    const gap = 8;
    const startX = 24;

    return `
      <svg class="chart-svg" viewBox="0 0 760 218" role="img" aria-label="Schéma de la fenêtre glissante temporelle vers H+1">
        <!-- Cadre Fenêtre passée -->
        <rect x="12" y="14" width="458" height="134" rx="14" fill="#f0fdfa" stroke="#5eead4" stroke-width="1.6" stroke-dasharray="6 4"/>
        <text x="26" y="36" font-size="12" font-weight="800" fill="#0f766e">FENÊTRE D’ENTRÉE X (${windowHours} HEURES CONSÉCUTIVES — SANS COUPURE)</text>

        <!-- Cellules temporelles -->
        ${stepsShown
          .map((lbl, idx) => {
            const x = startX + idx * (boxW + gap);
            const isDots = lbl === '…';
            const fill = isDots ? '#ffffff' : idx === stepsShown.length - 1 ? '#0d9488' : '#ffffff';
            const txtCol = idx === stepsShown.length - 1 ? '#ffffff' : '#0f172a';
            const stroke = isDots ? '#cbd5e1' : '#0d9488';
            return `
              <g data-tip="<strong>Instant ${lbl}</strong><br/>Variables normalisées sur Train seul :<br/>flow_sum (passé), occ_mean, hour_sin, hour_cos, is_weekend${windowHours === 24 ? ', pluie' : ''}" style="cursor:pointer">
                <rect x="${x}" y="50" width="${boxW}" height="52" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>
                <text x="${x + boxW / 2}" y="80" text-anchor="middle" font-size="13" font-weight="800" fill="${txtCol}">${lbl}</text>
              </g>
            `;
          })
          .join('')}

        <!-- Variables dans la fenêtre -->
        <text x="26" y="128" font-size="10.8" font-weight="600" fill="#334155">
          Features : <tspan font-weight="800" fill="#0f172a">flow_sum (passé)</tspan> · <tspan font-weight="800" fill="#0f172a">occ_mean</tspan> · <tspan font-weight="800" fill="#0f766e">hour_sin / hour_cos / is_weekend</tspan>
        </text>

        <!-- Flèche vers Modèle -->
        <line x1="478" y1="80" x2="526" y2="80" stroke="#0f172a" stroke-width="2.4"/>
        <polygon points="524,74 536,80 524,86" fill="#0f172a"/>

        <!-- Bloc Modèle GRU -->
        <rect x="542" y="42" width="90" height="76" rx="14" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
        <text x="587" y="75" text-anchor="middle" font-size="14" font-weight="800" fill="#4f46e5">GRU</text>
        <text x="587" y="96" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4338ca">${windowHours} h → H+1</text>

        <!-- Flèche vers Cible -->
        <line x1="638" y1="80" x2="664" y2="80" stroke="#059669" stroke-width="2.4"/>
        <polygon points="662,74 674,80 662,86" fill="#059669"/>

        <!-- Cible Y -->
        <g data-tip="<strong>Cible Y prédite à t+1</strong><br/>Débit horaire flow_sum 1 heure dans le futur (horizon H+1)." style="cursor:pointer">
          <rect x="678" y="38" width="70" height="84" rx="14" fill="#ecfdf5" stroke="#059669" stroke-width="2.2"/>
          <text x="713" y="68" text-anchor="middle" font-size="13.5" font-weight="800" fill="#047857">t+1</text>
          <text x="713" y="88" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065f46">flow_sum</text>
          <text x="713" y="105" text-anchor="middle" font-size="9.5" font-weight="700" fill="#059669">Cible Y</text>
        </g>

        <!-- Bandeau Anti-fuite en bas -->
        <rect x="12" y="162" width="736" height="44" rx="11" fill="#fff1f2" stroke="#fecdd3" stroke-width="1.3"/>
        <rect x="24" y="172" width="110" height="24" rx="7" fill="#e11d48"/>
        <text x="79" y="188" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ffffff">ANTI-FUITE STRICT</text>
        <text x="148" y="188" font-size="11.2" font-weight="600" fill="#881337">
          <tspan font-weight="800">flow_mean_5min</tspan> contemporain (r ≈ 0,997) bloqué  •  <tspan font-weight="800">StandardScaler</tspan> ajusté uniquement sur les Blocs 0–4 (Train)
        </text>
      </svg>
    `;
  }

  /* --------------------------------------------------------------------------
     ILLUSTRATION 3 — LES 7 BLOCS TEMPORELS CONTINUS (SANS COUPURE TRAVERSÉE)
     -------------------------------------------------------------------------- */
  function renderSevenBlocksIllustration(selectedBlockId = null) {
    const blocks = [
      { id: 0, label: 'Bloc 0', w: 94, col: '#2563eb', soft: '#eff6ff', split: 'Train' },
      { id: 1, label: 'Bloc 1', w: 94, col: '#2563eb', soft: '#eff6ff', split: 'Train' },
      { id: 2, label: 'Bloc 2', w: 94, col: '#2563eb', soft: '#eff6ff', split: 'Train' },
      { id: 3, label: 'Bloc 3', w: 94, col: '#2563eb', soft: '#eff6ff', split: 'Train' },
      { id: 4, label: 'Bloc 4', w: 94, col: '#2563eb', soft: '#eff6ff', split: 'Train' },
      { id: 5, label: 'Bloc 5', w: 78, col: '#0d9488', soft: '#f0fdfa', split: 'Val' },
      { id: 6, label: 'Bloc 6', w: 196, col: '#4f46e5', soft: '#eef2ff', split: 'Test commun' }
    ];
    const gap = 22;
    let x = 22;
    const coords = blocks.map((b) => {
      const item = { ...b, x0: x, x1: x + b.w };
      x += b.w + gap;
      return item;
    });
    const totalW = x + 4;

    const trainX0 = coords[0].x0;
    const trainX1 = coords[4].x1;
    const valX0 = coords[5].x0;
    const valX1 = coords[5].x1;
    const testX0 = coords[6].x0;
    const testX1 = coords[6].x1;

    return `
      <svg class="chart-svg" viewBox="0 0 ${totalW} 225" role="img" aria-label="Schéma des 7 blocs continus chronologiques Train Validation Test">
        <!-- Légende haute -->
        <text x="${totalW / 2}" y="22" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f172a">
          Ordre chronologique strict (mai 2015 → mai 2016)  —  Sauts &gt; 1 h isolés par block / run_id
        </text>

        <!-- Mini illustration d'une fenêtre qui s'arrête avant la coupure -->
        <rect x="${coords[1].x0 + 10}" y="42" width="66" height="18" rx="6" fill="#ecfdf5" stroke="#059669" stroke-width="1.3"/>
        <text x="${coords[1].x0 + 43}" y="54.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#047857">Fenêtre 12 h ✓</text>

        <rect x="${coords[4].x1 - 22}" y="42" width="66" height="18" rx="6" fill="#fff1f2" stroke="#e11d48" stroke-width="1.3" stroke-dasharray="3 2"/>
        <text x="${coords[4].x1 + 11}" y="54.5" text-anchor="middle" font-size="9.5" font-weight="800" fill="#be123c">Interdit ✕</text>

        <!-- Blocs -->
        ${coords
          .map((b) => {
            const info = D.temporalBlocks[b.id];
            const isSel = selectedBlockId === b.id;
            return `
              <g class="block-node" data-block-id="${b.id}" data-tip="<strong>${b.label} — ${info.splitLabel}</strong><br/>${info.desc}" style="cursor:pointer">
                <rect x="${b.x0}" y="70" width="${b.w}" height="64" rx="12" fill="${b.col}" stroke="${isSel ? '#0f172a' : '#ffffff'}" stroke-width="${isSel ? '3' : '1.5'}" opacity="${selectedBlockId !== null && !isSel ? '0.68' : '1'}"/>
                <text x="${b.x0 + b.w / 2}" y="98" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">${b.label}</text>
                <text x="${b.x0 + b.w / 2}" y="117" text-anchor="middle" font-size="10.5" font-weight="600" fill="rgba(255,255,255,0.9)">${b.split}</text>
              </g>
            `;
          })
          .join('')}

        <!-- Coupures rouges entre blocs -->
        ${coords
          .slice(0, -1)
          .map((b, i) => {
            const gx = (b.x1 + coords[i + 1].x0) / 2;
            return `
              <g data-tip="<strong>Coupure temporelle (saut &gt; 1 h)</strong><br/>Aucune fenêtre glissante ne traverse cette frontière." style="cursor:help">
                <line x1="${gx}" y1="62" x2="${gx}" y2="142" stroke="#e11d48" stroke-width="2" stroke-dasharray="5 4"/>
                <circle cx="${gx}" cy="102" r="7" fill="#fff1f2" stroke="#e11d48" stroke-width="1.5"/>
                <text x="${gx}" y="105.5" text-anchor="middle" font-size="9" font-weight="800" fill="#e11d48">✂</text>
              </g>
            `;
          })
          .join('')}

        <!-- Accolades Train / Val / Test -->
        <path d="M${trainX0} 148 L${trainX0} 159 L${trainX1} 159 L${trainX1} 148" fill="none" stroke="#2563eb" stroke-width="2.2"/>
        <text x="${(trainX0 + trainX1) / 2}" y="180" text-anchor="middle" font-size="12.5" font-weight="800" fill="#2563eb">ENTRAÎNEMENT (Blocs 0–4)</text>
        <text x="${(trainX0 + trainX1) / 2}" y="198" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">~1,52M séquences • 291 h</text>

        <path d="M${valX0} 148 L${valX0} 159 L${valX1} 159 L${valX1} 148" fill="none" stroke="#0d9488" stroke-width="2.2"/>
        <text x="${(valX0 + valX1) / 2}" y="180" text-anchor="middle" font-size="12" font-weight="800" fill="#0d9488">VALIDATION</text>
        <text x="${(valX0 + valX1) / 2}" y="198" text-anchor="middle" font-size="10.5" font-weight="600" fill="#475569">~160k • 29 h</text>

        <path d="M${testX0} 148 L${testX0} 159 L${testX1} 159 L${testX1} 148" fill="none" stroke="#4f46e5" stroke-width="2.2"/>
        <text x="${(testX0 + testX1) / 2}" y="180" text-anchor="middle" font-size="12.5" font-weight="800" fill="#4f46e5">TEST COMMUN (Bloc 6)</text>
        <text x="${(testX0 + testX1) / 2}" y="198" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">~625k séquences • 113 h (~27 %)</text>
      </svg>
    `;
  }

  /* --------------------------------------------------------------------------
     CHART 1 — COURBE HORAIRE RAIN VS NO RAIN (0h–23h) + 3 VUES INTERACTIVES
     -------------------------------------------------------------------------- */
  function renderRainChart(container, mode = 'profile') {
    const data = D.hourlyRainProfile;
    const W = 780;
    const H = 325;
    const pad = { top: 34, right: 24, bottom: 44, left: 58 };
    const cw = W - pad.left - pad.right;
    const ch = H - pad.top - pad.bottom;

    if (mode === 'profile') {
      const maxY = 5400;
      const xAt = (i) => pad.left + (i / (data.length - 1)) * cw;
      const yAt = (v) => pad.top + ch - (v / maxY) * ch;

      const noRainPts = data.map((d, i) => `${xAt(i).toFixed(1)},${yAt(d.noRain).toFixed(1)}`).join(' ');
      const rainPts = data.map((d, i) => `${xAt(i).toFixed(1)},${yAt(d.rain).toFixed(1)}`).join(' ');

      const noRainArea = `M${xAt(0).toFixed(1)},${(pad.top + ch).toFixed(1)} L${noRainPts.replace(/ /g, ' L')} L${xAt(data.length - 1).toFixed(1)},${(pad.top + ch).toFixed(1)} Z`;
      const rainArea = `M${xAt(0).toFixed(1)},${(pad.top + ch).toFixed(1)} L${rainPts.replace(/ /g, ' L')} L${xAt(data.length - 1).toFixed(1)},${(pad.top + ch).toFixed(1)} Z`;

      const yTicks = [0, 1000, 2000, 3000, 4000, 5000];
      const x16 = xAt(16);
      const x21 = xAt(21);

      container.innerHTML = `
        <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe horaire Rain vs No Rain de 0h à 23h">
          <defs>
            <linearGradient id="gNoRain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#f59e0b" stop-opacity="0.02"/>
            </linearGradient>
            <linearGradient id="gRain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0284c7" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#0284c7" stop-opacity="0.02"/>
            </linearGradient>
          </defs>

          <!-- Grid Y -->
          ${yTicks
            .map((t) => {
              const y = yAt(t);
              return `
                <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="4 4"/>
                <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748b">${fmtInt(t)}</text>
              `;
            })
            .join('')}

          <text x="16" y="${pad.top + ch / 2}" transform="rotate(-90 16 ${pad.top + ch / 2})" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">Débit moyen (véh/h)</text>

          <!-- Highlight 16h & 21h -->
          <line x1="${x16}" y1="${pad.top}" x2="${x16}" y2="${pad.top + ch}" stroke="#e11d48" stroke-width="1.4" stroke-dasharray="4 4"/>
          <rect x="${x16 - 46}" y="8" width="92" height="21" rx="7" fill="#fff1f2" stroke="#fecdd3"/>
          <text x="${x16}" y="22" text-anchor="middle" font-size="10.5" font-weight="800" fill="#be123c">16h : -6,49 %</text>

          <line x1="${x21}" y1="${pad.top}" x2="${x21}" y2="${pad.top + ch}" stroke="#e11d48" stroke-width="1.4" stroke-dasharray="4 4"/>
          <rect x="${x21 - 46}" y="8" width="92" height="21" rx="7" fill="#fff1f2" stroke="#fecdd3"/>
          <text x="${x21}" y="22" text-anchor="middle" font-size="10.5" font-weight="800" fill="#be123c">21h : -6,74 %</text>

          <!-- Aires & Courbes -->
          <path d="${noRainArea}" fill="url(#gNoRain)"/>
          <path d="${rainArea}" fill="url(#gRain)"/>
          <polyline points="${noRainPts}" fill="none" stroke="#d97706" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>
          <polyline points="${rainPts}" fill="none" stroke="#0284c7" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>

          <!-- Points & zones de survol -->
          ${data
            .map((d, i) => {
              const x = xAt(i);
              const colW = cw / data.length;
              const sign = d.diffPct >= 0 ? '+' : '';
              const tip = escAttr(`<strong>Créneau ${d.label}</strong><br/>Temps sec : <strong>${fmtInt(d.noRain)} véh/h</strong><br/>Sous la pluie : <strong>${fmtInt(d.rain)} véh/h</strong><br/>Écart à heure égale : <strong style='color:${d.diffPct < 0 ? '#fda4af' : '#7dd3fc'}'>${sign}${fmtFr(d.diffPct, 2)} %</strong><br/>Part d’épisodes pluvieux : ${fmtFr(d.rainSharePct, 1)} %`);
              const isKey = d.hour === 16 || d.hour === 21;
              return `
                <g data-tip="${tip}" style="cursor:pointer">
                  <rect x="${x - colW / 2}" y="${pad.top}" width="${colW}" height="${ch}" fill="transparent"/>
                  <circle cx="${x}" cy="${yAt(d.noRain)}" r="${isKey ? 4.5 : 3}" fill="#d97706" stroke="#ffffff" stroke-width="1.4"/>
                  <circle cx="${x}" cy="${yAt(d.rain)}" r="${isKey ? 4.5 : 3}" fill="#0284c7" stroke="#ffffff" stroke-width="1.4"/>
                </g>
                ${i % 2 === 0 || i === 23 ? `<text x="${x}" y="${pad.top + ch + 18}" text-anchor="middle" font-size="10.5" font-weight="${isKey ? '800' : '600'}" fill="${isKey ? '#be123c' : '#64748b'}">${d.label}</text>` : ''}
              `;
            })
            .join('')}

          <!-- Légende -->
          <g transform="translate(${pad.left}, ${H - 14})">
            <line x1="0" y1="0" x2="18" y2="0" stroke="#d97706" stroke-width="3"/>
            <text x="24" y="4" font-size="11" font-weight="700" fill="#334155">Temps sec (No Rain)</text>
            <line x1="168" y1="0" x2="186" y2="0" stroke="#0284c7" stroke-width="3"/>
            <text x="192" y="4" font-size="11" font-weight="700" fill="#334155">Pluie (Rain)</text>
            <text x="315" y="4" font-size="10.5" fill="#64748b">• Survolez chaque heure pour comparer les débits</text>
          </g>
        </svg>
      `;
    } else if (mode === 'diff') {
      const minY = -10;
      const maxY = 20;
      const yAt = (v) => pad.top + ((maxY - v) / (maxY - minY)) * ch;
      const yZero = yAt(0);
      const barStep = cw / data.length;
      const barW = Math.max(12, barStep - 6);
      const yTicks = [-10, -5, 0, 5, 10, 15, 20];

      container.innerHTML = `
        <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Écart relatif Rain vs No Rain heure par heure en pourcentage">
          ${yTicks
            .map((t) => {
              const y = yAt(t);
              return `
                <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="${t === 0 ? '#475569' : '#e2e8f0'}" stroke-width="${t === 0 ? 1.5 : 1}" stroke-dasharray="${t === 0 ? '' : '4 4'}"/>
                <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748b">${t > 0 ? '+' : ''}${t} %</text>
              `;
            })
            .join('')}

          <!-- Référence écart brut biaisé +10,80 % -->
          <line x1="${pad.left}" y1="${yAt(10.80)}" x2="${W - pad.right}" y2="${yAt(10.80)}" stroke="#d97706" stroke-width="1.6" stroke-dasharray="6 4"/>
          <rect x="${W - pad.right - 210}" y="${yAt(10.80) - 23}" width="210" height="20" rx="6" fill="#fffbeb" stroke="#fde68a"/>
          <text x="${W - pad.right - 105}" y="${yAt(10.80) - 9.5}" text-anchor="middle" font-size="10.2" font-weight="800" fill="#b45309">Écart brut biaisé : +10,80 %</text>

          <!-- Médiane horaire -1,24 % -->
          <line x1="${pad.left}" y1="${yAt(-1.24)}" x2="${W - pad.right}" y2="${yAt(-1.24)}" stroke="#0d9488" stroke-width="1.5" stroke-dasharray="3 3"/>

          ${data
            .map((d, i) => {
              const bx = pad.left + i * barStep + (barStep - barW) / 2;
              const yVal = yAt(d.diffPct);
              const top = Math.min(yZero, yVal);
              const h = Math.max(2, Math.abs(yVal - yZero));
              const isKey = d.hour === 16 || d.hour === 21;
              const fill = isKey ? '#be123c' : d.diffPct < 0 ? '#fb7185' : '#38bdf8';
              const sign = d.diffPct >= 0 ? '+' : '';
              const tip = escAttr(`<strong>Créneau ${d.label}</strong><br/>Écart relatif : <strong>${sign}${fmtFr(d.diffPct, 2)} %</strong><br/>${d.diffPct < 0 ? 'Baisse du débit sous la pluie en journée/soirée' : 'Heures creuses nocturnes à très faible volume'}`);
              return `
                <g data-tip="${tip}" style="cursor:pointer">
                  <rect x="${bx}" y="${top}" width="${barW}" height="${h}" rx="4" fill="${fill}"/>
                </g>
                ${i % 2 === 0 || i === 23 ? `<text x="${bx + barW / 2}" y="${pad.top + ch + 18}" text-anchor="middle" font-size="10.5" font-weight="${isKey ? '800' : '600'}" fill="${isKey ? '#be123c' : '#64748b'}">${d.label}</text>` : ''}
              `;
            })
            .join('')}

          <g transform="translate(${pad.left}, ${H - 14})">
            <rect x="0" y="-8" width="12" height="10" rx="3" fill="#fb7185"/>
            <text x="18" y="1" font-size="10.8" font-weight="700" fill="#334155">Baisse sous la pluie (journée / soirée)</text>
            <rect x="255" y="-8" width="12" height="10" rx="3" fill="#38bdf8"/>
            <text x="273" y="1" font-size="10.8" font-weight="700" fill="#334155">Heures creuses nocturnes</text>
            <text x="455" y="1" font-size="10.8" font-weight="700" fill="#0f766e">Moy. +1,22 % · Médiane -1,24 %</text>
          </g>
        </svg>
      `;
    } else {
      const maxY = 8;
      const yAt = (v) => pad.top + ch - (v / maxY) * ch;
      const barStep = cw / data.length;
      const barW = Math.max(12, barStep - 6);
      const yTicks = [0, 2, 4, 6, 8];

      container.innerHTML = `
        <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Répartition horaire des épisodes de pluie expliquant le biais de confusion">
          ${yTicks
            .map((t) => {
              const y = yAt(t);
              return `
                <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="4 4"/>
                <text x="${pad.left - 10}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748b">${t} %</text>
              `;
            })
            .join('')}

          <!-- Zone heures chargées 8h–18h -->
          <rect x="${pad.left + 8 * barStep}" y="${pad.top}" width="${11 * barStep}" height="${ch}" fill="#eef2ff" opacity="0.65" rx="6"/>
          <text x="${pad.left + 13.5 * barStep}" y="${pad.top + 18}" text-anchor="middle" font-size="11" font-weight="800" fill="#4338ca">
            Pluie concentrée sur les heures chargées (08h–18h) → biais +10,80 %
          </text>

          ${data
            .map((d, i) => {
              const bx = pad.left + i * barStep + (barStep - barW) / 2;
              const y = yAt(d.rainSharePct);
              const h = pad.top + ch - y;
              const isPeak = d.hour >= 8 && d.hour <= 18;
              const tip = escAttr(`<strong>Créneau ${d.label}</strong><br/>Part des épisodes pluvieux : <strong>${fmtFr(d.rainSharePct, 1)} %</strong><br/>Trafic sec moyen : ${fmtInt(d.noRain)} véh/h`);
              return `
                <g data-tip="${tip}" style="cursor:pointer">
                  <rect x="${bx}" y="${y}" width="${barW}" height="${h}" rx="4" fill="${isPeak ? '#4f46e5' : '#94a3b8'}"/>
                </g>
                ${i % 2 === 0 || i === 23 ? `<text x="${bx + barW / 2}" y="${pad.top + ch + 18}" text-anchor="middle" font-size="10.5" fill="#64748b">${d.label}</text>` : ''}
              `;
            })
            .join('')}

          <text x="16" y="${pad.top + ch / 2}" transform="rotate(-90 16 ${pad.top + ch / 2})" text-anchor="middle" font-size="11" font-weight="700" fill="#475569">Part des pluies (%)</text>
        </svg>
      `;
    }

    bindSvgTooltips(container);
  }

  /* --------------------------------------------------------------------------
     CHART 2 — COMPARAISON DES 10 MODÈLES SUR LE BLOC 6
     -------------------------------------------------------------------------- */
  function renderBenchmarkChart(container, metric = 'r2', familyFilter = 'all') {
    let list = D.benchmarkModels.slice();
    if (familyFilter !== 'all') {
      list = list.filter((m) => m.familyKey === familyFilter);
    }

    // Sort from best to worst for selected metric
    list.sort((a, b) => (metric === 'r2' ? b.r2 - a.r2 : a[metric] - b[metric]));

    const W = 760;
    const rowH = 34;
    const pad = { top: 24, right: 92, bottom: 30, left: 222 };
    const H = pad.top + pad.bottom + list.length * rowH + 6;
    const cw = W - pad.left - pad.right;

    const maxVal =
      metric === 'r2'
        ? 1.0
        : metric === 'mae'
        ? Math.max(...list.map((m) => m.mae)) * 1.06
        : Math.max(...list.map((m) => m.rmse)) * 1.06;

    const barColor = (m) => {
      if (m.highlight === 'best-overall') return '#059669';
      if (m.highlight === 'best-mae') return '#0d9488';
      if (m.highlight === 'top-ml') return '#4f46e5';
      if (m.familyKey === 'rnn') return '#2563eb';
      if (m.familyKey === 'gnn') return '#e11d48';
      return '#64748b';
    };

    const metricLabel =
      metric === 'r2'
        ? 'Score R² (plus élevé = meilleur)'
        : metric === 'rmse'
        ? 'RMSE en véhicules/h (plus bas = meilleur)'
        : 'MAE en véhicules/h (plus bas = meilleur)';

    const gridSteps = metric === 'r2' ? [0, 0.25, 0.5, 0.75, 1.0] : [0, 0.25, 0.5, 0.75, 1.0].map((f) => Math.round((maxVal * f) / 50) * 50);

    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Comparaison des modèles sur le Bloc 6">
        <text x="${pad.left}" y="14" font-size="11.5" font-weight="800" fill="#475569">${metricLabel}</text>

        ${gridSteps
          .map((gv) => {
            const gx = pad.left + (gv / maxVal) * cw;
            return `
              <line x1="${gx}" y1="${pad.top}" x2="${gx}" y2="${H - pad.bottom}" stroke="#e2e8f0" stroke-dasharray="3 3"/>
              <text x="${gx}" y="${H - 10}" text-anchor="middle" font-size="10.5" fill="#64748b">${metric === 'r2' ? fmtFr(gv, 2) : fmtInt(gv)}</text>
            `;
          })
          .join('')}

        ${list
          .map((m, idx) => {
            const y = pad.top + idx * rowH + 5;
            const val = m[metric];
            const bw = Math.max(4, (val / maxVal) * cw);
            const col = barColor(m);
            const isBestMetric =
              (metric === 'r2' && m.id === 'gru-12h-no-rain') ||
              (metric === 'rmse' && m.id === 'gru-12h-no-rain') ||
              (metric === 'mae' && m.id === 'gru-24h-rain');

            const valStr = metric === 'r2' ? fmtFr(val, 4) : fmtFr(val, 2);
            const tip = escAttr(`<strong>${m.name}</strong> (${m.family})<br/>MAE : <strong>${fmtFr(m.mae, 2)}</strong> · RMSE : <strong>${fmtFr(m.rmse, 2)}</strong> · R² : <strong>${fmtFr(m.r2, 4)}</strong><br/>${m.note}`);
            return `
              <g data-tip="${tip}" style="cursor:pointer">
                <rect x="0" y="${y - 3}" width="${W}" height="${rowH - 2}" rx="6" fill="${isBestMetric ? '#ecfdf5' : 'transparent'}"/>
                <text x="${pad.left - 12}" y="${y + 16}" text-anchor="end" font-size="11.5" font-weight="${isBestMetric || m.familyKey === 'gnn' ? '800' : '600'}" fill="${m.familyKey === 'gnn' ? '#be123c' : '#0f172a'}">${m.name}</text>
                <rect x="${pad.left}" y="${y + 2}" width="${bw}" height="20" rx="6" fill="${col}"/>
                <text x="${pad.left + bw + 8}" y="${y + 16}" font-size="11.5" font-weight="800" fill="${isBestMetric ? '#047857' : m.familyKey === 'gnn' ? '#be123c' : '#1e293b'}">${valStr}${isBestMetric ? ' ★' : ''}</text>
              </g>
            `;
          })
          .join('')}
      </svg>
    `;

    bindSvgTooltips(container);
  }

  /* --------------------------------------------------------------------------
     CHART 3 — MULTI-HORIZON (H+1, H+3, H+6)
     -------------------------------------------------------------------------- */
  function renderMultiHorizonChart(container) {
    const data = D.multiHorizon;
    const W = 520;
    const H = 280;
    const pad = { top: 34, right: 54, bottom: 42, left: 54 };
    const cw = W - pad.left - pad.right;
    const ch = H - pad.top - pad.bottom;

    const maxMae = 1100;
    const minR2 = 0.65;
    const maxR2 = 0.95;

    const xAt = (i) => pad.left + (i + 0.5) * (cw / data.length);
    const yMae = (v) => pad.top + ch - (v / maxMae) * ch;
    const yR2 = (v) => pad.top + ch - ((v - minR2) / (maxR2 - minR2)) * ch;

    const linePts = data.map((d, i) => `${xAt(i).toFixed(1)},${yR2(d.r2).toFixed(1)}`).join(' ');
    const barColors = ['#2563eb', '#4f46e5', '#7c3aed'];

    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dégradation multi-horizon H+1, H+3, H+6">
        ${[0, 250, 500, 750, 1000]
          .map((t) => {
            const y = yMae(t);
            return `
              <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="4 4"/>
              <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#64748b">${t}</text>
            `;
          })
          .join('')}

        ${[0.70, 0.80, 0.90]
          .map((r) => {
            const y = yR2(r);
            return `<text x="${W - pad.right + 8}" y="${y + 4}" text-anchor="start" font-size="10.5" font-weight="700" fill="#059669">${fmtFr(r, 2)}</text>`;
          })
          .join('')}

        <text x="14" y="${pad.top + ch / 2}" transform="rotate(-90 14 ${pad.top + ch / 2})" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">MAE (véh/h)</text>
        <text x="${W - 12}" y="${pad.top + ch / 2}" transform="rotate(90 ${W - 12} ${pad.top + ch / 2})" text-anchor="middle" font-size="10.5" font-weight="700" fill="#059669">R²</text>

        <!-- Barres MAE -->
        ${data
          .map((d, i) => {
            const cx = xAt(i);
            const bw = 64;
            const y = yMae(d.mae);
            const h = pad.top + ch - y;
            const tip = escAttr(`<strong>${d.label}</strong><br/>MAE : <strong>${fmtFr(d.mae, 2)}</strong> véh/h<br/>RMSE : <strong>${fmtFr(d.rmse, 2)}</strong> véh/h<br/>R² : <strong>${fmtFr(d.r2, 4)}</strong>`);
            return `
              <g data-tip="${tip}" style="cursor:pointer">
                <rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${h}" rx="8" fill="${barColors[i]}" opacity="0.88"/>
                <text x="${cx}" y="${y - 8}" text-anchor="middle" font-size="11" font-weight="800" fill="#0f172a">MAE ${fmtFr(d.mae, 2)}</text>
                <text x="${cx}" y="${pad.top + ch + 20}" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${d.horizon}</text>
              </g>
            `;
          })
          .join('')}

        <!-- Courbe R² -->
        <polyline points="${linePts}" fill="none" stroke="#059669" stroke-width="2.8"/>
        ${data
          .map((d, i) => {
            const cx = xAt(i);
            const cy = yR2(d.r2);
            const pillY = i === 0 ? cy - 28 : cy + 12;
            const tip = escAttr(`<strong>${d.label}</strong><br/>R² : <strong>${fmtFr(d.r2, 4)}</strong> · RMSE : ${fmtFr(d.rmse, 2)}`);
            return `
              <g data-tip="${tip}" style="cursor:pointer">
                <circle cx="${cx}" cy="${cy}" r="5.5" fill="#059669" stroke="#ffffff" stroke-width="2"/>
                <rect x="${cx - 44}" y="${pillY}" width="88" height="20" rx="6" fill="#ffffff" stroke="#059669" stroke-width="1.2"/>
                <text x="${cx}" y="${pillY + 13.5}" text-anchor="middle" font-size="10.2" font-weight="800" fill="#047857">R² ${fmtFr(d.r2, 4)}</text>
              </g>
            `;
          })
          .join('')}
      </svg>
    `;

    bindSvgTooltips(container);
  }

  /* --------------------------------------------------------------------------
     CHART 4 — ERREURS PAR NIVEAU DE TRAFIC À H+1 (MAE vs sMAPE %)
     -------------------------------------------------------------------------- */
  function renderTrafficLevelsChart(container) {
    const data = D.trafficLevels;
    const W = 520;
    const H = 280;
    const pad = { top: 34, right: 56, bottom: 48, left: 54 };
    const cw = W - pad.left - pad.right;
    const ch = H - pad.top - pad.bottom;

    const maxMae = 1050;
    const maxSmape = 170;

    const xAt = (i) => pad.left + (i + 0.5) * (cw / data.length);
    const yMae = (v) => pad.top + ch - (v / maxMae) * ch;
    const ySmape = (v) => pad.top + ch - (v / maxSmape) * ch;

    const linePts = data.map((d, i) => `${xAt(i).toFixed(1)},${ySmape(d.smape).toFixed(1)}`).join(' ');

    container.innerHTML = `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Erreur MAE et sMAPE par niveau de trafic à H+1">
        ${[0, 250, 500, 750, 1000]
          .map((t) => {
            const y = yMae(t);
            return `
              <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="4 4"/>
              <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#64748b">${t}</text>
            `;
          })
          .join('')}

        ${[0, 50, 100, 150]
          .map((s) => {
            const y = ySmape(s);
            return `<text x="${W - pad.right + 8}" y="${y + 4}" text-anchor="start" font-size="10.5" font-weight="700" fill="#e11d48">${s}%</text>`;
          })
          .join('')}

        <text x="14" y="${pad.top + ch / 2}" transform="rotate(-90 14 ${pad.top + ch / 2})" text-anchor="middle" font-size="10.5" font-weight="700" fill="#475569">MAE (véh/h)</text>
        <text x="${W - 12}" y="${pad.top + ch / 2}" transform="rotate(90 ${W - 12} ${pad.top + ch / 2})" text-anchor="middle" font-size="10.5" font-weight="700" fill="#e11d48">sMAPE (%)</text>

        <!-- Barres MAE -->
        ${data
          .map((d, i) => {
            const cx = xAt(i);
            const bw = 66;
            const y = yMae(d.mae);
            const h = pad.top + ch - y;
            const tip = escAttr(`<strong>Trafic ${d.level} (${d.threshold})</strong><br/>MAE : <strong>${fmtFr(d.mae, 2)}</strong> · RMSE : <strong>${fmtFr(d.rmse, 2)}</strong><br/>sMAPE : <strong style='color:#fda4af'>${fmtFr(d.smape, 2)} %</strong><br/>${d.insight}`);
            return `
              <g data-tip="${tip}" style="cursor:pointer">
                <rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${h}" rx="8" fill="${d.color}" opacity="0.88"/>
                <text x="${cx}" y="${y - 8}" text-anchor="middle" font-size="10.8" font-weight="800" fill="#0f172a">${fmtFr(d.mae, 2)}</text>
                <text x="${cx}" y="${pad.top + ch + 18}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">${d.level}</text>
                <text x="${cx}" y="${pad.top + ch + 33}" text-anchor="middle" font-size="9.5" fill="#64748b">${d.threshold}</text>
              </g>
            `;
          })
          .join('')}

        <!-- Courbe sMAPE -->
        <polyline points="${linePts}" fill="none" stroke="#e11d48" stroke-width="2.8"/>
        ${data
          .map((d, i) => {
            const cx = xAt(i);
            const cy = ySmape(d.smape);
            const pillY = i === 0 ? cy - 28 : cy - 30;
            const tip = escAttr(`<strong>Trafic ${d.level}</strong><br/>sMAPE : <strong>${fmtFr(d.smape, 2)} %</strong><br/>${d.insight}`);
            return `
              <g data-tip="${tip}" style="cursor:pointer">
                <rect x="${cx - 4.5}" y="${cy - 4.5}" width="9" height="9" rx="2" fill="#e11d48" stroke="#ffffff" stroke-width="1.8"/>
                <rect x="${cx - 40}" y="${pillY}" width="80" height="20" rx="6" fill="#ffffff" stroke="#e11d48" stroke-width="1.2"/>
                <text x="${cx}" y="${pillY + 13.5}" text-anchor="middle" font-size="10.2" font-weight="800" fill="#be123c">${fmtFr(d.smape, 2)} %</text>
              </g>
            `;
          })
          .join('')}
      </svg>
    `;

    bindSvgTooltips(container);
  }

  return {
    fmtFr,
    fmtInt,
    bindSvgTooltips,
    renderLondonRainIllustration,
    renderSlidingWindowIllustration,
    renderSevenBlocksIllustration,
    renderRainChart,
    renderBenchmarkChart,
    renderMultiHorizonChart,
    renderTrafficLevelsChart
  };
})();
