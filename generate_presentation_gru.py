"""
Générateur complet de la présentation PowerPoint PREMIUM animée (16 diapositives 16:9) :
    Presentation_Trafic_Londres_GRU.pptx

Projet individuel de Mohamed Zied Jabeur :
    Prévision du trafic routier à Londres & Analyse de l'impact des précipitations.

Design Premium Moderne & Professionnel :
  - Diapositives d'impact en Midnight Navy (#0B1120) : Page de garde, Problématique, Merci
  - Diapositives analytiques lumineuses ultra-clean (#F9FAFB) avec grille éditoriale sans surcharge
  - Graphiques agrandis au maximum et chiffres très lisibles (300 DPI)
  - Transitions & animations natives Microsoft PowerPoint + Notes orales en « je »
"""

import os
import sys
import subprocess
import tempfile
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch, Polygon

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.oxml import parse_xml

# ---------------------------------------------------------------------------
# CHEMINS DU PROJET
# ---------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ASSETS_DIR = os.path.join(BASE_DIR, "assets_presentation")
CANDIDATE_PPTX = [
    os.path.join(BASE_DIR, "Presentation_Trafic_Londres_GRU.pptx"),
    os.path.join(BASE_DIR, "Presentation_Trafic_Londres_GRU_Premium.pptx"),
    os.path.join(BASE_DIR, "Presentation_Trafic_Londres_GRU_Zied.pptx"),
]
OUTPUT_PPTX = CANDIDATE_PPTX[0]
os.makedirs(ASSETS_DIR, exist_ok=True)

AI_IMG_COVER = os.path.join(ASSETS_DIR, "ai_london_cover.jpg")
AI_IMG_RAIN = os.path.join(ASSETS_DIR, "ai_rain_traffic.jpg")

# ---------------------------------------------------------------------------
# PALETTE PREMIUM EXECUTIVE (MIDNIGHT NAVY + ALABASTER + EMERALD + COBALT)
# ---------------------------------------------------------------------------
DARK_BG = RGBColor(11, 17, 32)       # #0B1120 Midnight Luxury
DARK_CARD = RGBColor(19, 28, 49)     # #131C31 Elevated Dark Surface
DARK_BDR = RGBColor(38, 52, 82)      # #263452 Subtle Dark Hairline
TEXT_ON_DARK = RGBColor(248, 250, 252)
MUTED_ON_DARK = RGBColor(148, 163, 184)

NAVY = RGBColor(15, 23, 42)          # #0F172A
CHARCOAL = RGBColor(30, 41, 59)      # #1E293B
BODY = RGBColor(51, 65, 85)          # #334155
MUTED = RGBColor(100, 116, 139)      # #64748B
BORDER = RGBColor(226, 232, 240)     # #E2E8F0
BG_LIGHT = RGBColor(249, 250, 251)   # #F9FAFB Clean Alabaster
BG_SUBTLE = RGBColor(241, 245, 249)  # #F1F5F9
WHITE = RGBColor(255, 255, 255)

COBALT = RGBColor(37, 99, 235)       # #2563EB (01 Comprendre)
COBALT_LIGHT = RGBColor(96, 165, 250)
COBALT_SOFT = RGBColor(239, 246, 255)
COBALT_BDR = RGBColor(191, 219, 254)

TEAL = RGBColor(13, 148, 136)        # #0D9488 (02 Préparer)
TEAL_LIGHT = RGBColor(45, 212, 191)
TEAL_SOFT = RGBColor(240, 253, 250)
TEAL_BDR = RGBColor(153, 246, 228)

INDIGO = RGBColor(79, 70, 229)       # #4F46E5 (03 Évaluer)
INDIGO_SOFT = RGBColor(238, 242, 255)
INDIGO_BDR = RGBColor(199, 210, 254)

EMERALD = RGBColor(5, 150, 105)      # #059669
EMERALD_BRIGHT = RGBColor(16, 185, 129)
EMERALD_SOFT = RGBColor(236, 253, 245)
EMERALD_BDR = RGBColor(167, 243, 208)

AMBER = RGBColor(217, 119, 6)        # #D97706
AMBER_SOFT = RGBColor(255, 251, 235)
AMBER_BDR = RGBColor(253, 230, 138)

CORAL = RGBColor(225, 29, 72)        # #E11D48
CORAL_SOFT = RGBColor(255, 241, 242)
CORAL_BDR = RGBColor(254, 205, 211)

FONT_MAIN = "Segoe UI"
FONT_MONO = "Consolas"

plt.rcParams["font.family"] = "DejaVu Sans"
plt.rcParams["axes.edgecolor"] = "#CBD5E1"
plt.rcParams["axes.linewidth"] = 1.0

HOURLY_SPEC = [
    (0, 820, 14.20), (1, 590, 16.50), (2, 480, 15.80), (3, 450, 12.60),
    (4, 560, 9.40), (5, 1090, 5.80), (6, 2240, 2.10), (7, 3680, -1.10),
    (8, 4390, -2.40), (9, 4050, -1.38), (10, 3780, -0.90), (11, 3860, -1.80),
    (12, 4020, -2.30), (13, 4090, -2.70), (14, 4160, -3.20), (15, 4380, -4.80),
    (16, 4690, -6.49), (17, 4820, -5.40), (18, 4320, -4.10), (19, 3420, -3.50),
    (20, 2650, -4.90), (21, 2180, -6.74), (22, 1740, 4.80), (23, 1220, 9.79),
]


# ===========================================================================
# 1. GRAPHIQUES PREMIUM AGRANDIS & CHIFFRES XL (300 DPI)
# ===========================================================================
def make_gru_architecture_illustration():
    path = os.path.join(ASSETS_DIR, "visual_gru_architecture.png")
    fig, ax = plt.subplots(figsize=(5.7, 4.6), dpi=300)
    fig.patch.set_facecolor("#FFFFFF")
    ax.set_facecolor("#FFFFFF")
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 84)
    ax.axis("off")

    ax.add_patch(FancyBboxPatch((2, 74.0), 96, 7.6, boxstyle="round,pad=0.2,rounding_size=2.0",
                                facecolor="#0F172A", edgecolor="none", zorder=2))
    ax.text(50, 77.8, "SÉQUENCES 12 h / 24 h   →   GRU   →   H+1",
            ha="center", va="center", fontsize=10.2, fontweight="bold", color="#FFFFFF", zorder=3)

    slabs = [
        (3.5, 34, "#EFF6FF", "#2563EB", "t-11"),
        (10.0, 38, "#DBEAFE", "#2563EB", "t-8"),
        (16.5, 42, "#CCFBF1", "#0D9488", "t-4"),
        (23.0, 46, "#99F6E4", "#0D9488", "t-1"),
        (29.5, 50, "#0D9488", "#0F766E", "t"),
    ]
    for i, (sx, sy, fc, ec, lbl) in enumerate(slabs):
        ax.add_patch(FancyBboxPatch((sx, sy), 12.2, 19.0, boxstyle="round,pad=0.15,rounding_size=1.8",
                                    facecolor=fc, edgecolor=ec, linewidth=1.6, alpha=0.98, zorder=3 + i * 2))
        tc = "#FFFFFF" if i == 4 else "#0F172A"
        if i < 4:
            ax.text(sx + 3.4, sy + 15.2, lbl, ha="center", va="center", fontsize=9.2, fontweight="bold", color=tc, zorder=4 + i * 2)
        else:
            ax.text(sx + 6.1, sy + 9.5, lbl, ha="center", va="center", fontsize=13.5, fontweight="bold", color=tc, zorder=4 + i * 2)

    ax.text(21.5, 22.0, "Entrées X :\nflow_sum passé · occ_mean\nhour_sin/cos · is_weekend",
            ha="center", va="center", fontsize=8.8, fontweight="bold", color="#1E293B",
            bbox=dict(boxstyle="round,pad=0.45", facecolor="#F8FAFC", edgecolor="#CBD5E1", linewidth=1.0), zorder=14)

    for y_off, lw, alpha in [(-3.0, 1.8, 0.45), (0, 3.0, 0.92), (3.0, 1.8, 0.45)]:
        xs = np.linspace(42.2, 48.2, 40)
        ys = 58.0 + y_off * np.cos((xs - 42.2) / 6.0 * np.pi / 2)
        ax.plot(xs, ys, color="#4F46E5", linewidth=lw, alpha=alpha, zorder=14)

    ax.add_patch(FancyBboxPatch((48.2, 39.0), 28.4, 31.5, boxstyle="round,pad=0.3,rounding_size=2.8",
                                facecolor="#EEF2FF", edgecolor="#4F46E5", linewidth=2.4, zorder=14))
    ax.add_patch(FancyBboxPatch((50.4, 60.5), 24.0, 7.2, boxstyle="round,pad=0.18,rounding_size=1.4",
                                facecolor="#4F46E5", edgecolor="none", zorder=15))
    ax.text(62.4, 64.1, "CELLULE GRU", ha="center", va="center", fontsize=10.2, fontweight="bold", color="#FFFFFF", zorder=16)

    ax.add_patch(FancyBboxPatch((50.4, 51.0), 24.0, 7.0, boxstyle="round,pad=0.15,rounding_size=1.2",
                                facecolor="#FFFFFF", edgecolor="#C7D2FE", linewidth=1.2, zorder=15))
    ax.text(62.4, 54.5, "Porte Update (z_t)", ha="center", va="center", fontsize=8.8, fontweight="bold", color="#4338CA", zorder=16)

    ax.add_patch(FancyBboxPatch((50.4, 41.5), 24.0, 7.0, boxstyle="round,pad=0.15,rounding_size=1.2",
                                facecolor="#FFFFFF", edgecolor="#C7D2FE", linewidth=1.2, zorder=15))
    ax.text(62.4, 45.0, "Porte Reset (r_t)", ha="center", va="center", fontsize=8.8, fontweight="bold", color="#4338CA", zorder=16)

    arc = patches.FancyArrowPatch((71.2, 38.0), (53.6, 38.0), connectionstyle="arc3,rad=0.45",
                                  arrowstyle="-|>,head_length=5.5,head_width=3.8", color="#4F46E5", linewidth=2.2, zorder=15)
    ax.add_patch(arc)
    ax.text(62.4, 29.5, "État caché h_t", ha="center", va="center", fontsize=9.4, fontweight="bold", color="#4338CA", zorder=15)

    wx = np.linspace(77.2, 95.8, 80)
    wy = 55.5 + 4.2 * np.sin((wx - 77.2) / 3.4) * np.exp(-(wx - 77.2) / 28.0)
    ax.plot(wx, wy, color="#059669", linewidth=3.2, zorder=15)
    ax.fill_between(wx, wy - 4.0, wy, color="#10B981", alpha=0.16, zorder=14)
    ax.add_patch(patches.Circle((95.8, wy[-1]), 2.2, facecolor="#059669", edgecolor="#FFFFFF", linewidth=1.6, zorder=16))

    ax.add_patch(FancyBboxPatch((78.0, 17.5), 19.6, 18.0, boxstyle="round,pad=0.25,rounding_size=2.0",
                                facecolor="#ECFDF5", edgecolor="#059669", linewidth=2.2, zorder=15))
    ax.text(87.8, 30.8, "Cible H+1", ha="center", va="center", fontsize=9.8, fontweight="bold", color="#047857", zorder=16)
    ax.text(87.8, 25.8, "flow_sum", ha="center", va="center", fontsize=10.2, fontweight="bold", color="#065F46", zorder=16)
    ax.text(87.8, 20.6, "R² 0,9582", ha="center", va="center", fontsize=9.8, fontweight="bold", color="#059669", zorder=16)

    ax.add_patch(FancyBboxPatch((2, 2.2), 96, 10.0, boxstyle="round,pad=0.2,rounding_size=1.8",
                                facecolor="#FFF1F2", edgecolor="#FECDD3", linewidth=1.3, zorder=15))
    ax.text(50, 7.2, "ANTI-FUITE : flow_mean_5min exclu\nStandardScaler fitté sur Train seul (Blocs 0–4)",
            ha="center", va="center", fontsize=8.8, fontweight="bold", color="#9F1239", linespacing=1.35, zorder=16)

    plt.tight_layout(pad=0.04)
    plt.savefig(path, dpi=300, facecolor="#FFFFFF")
    plt.close(fig)
    return path


def make_chart1_rain_simpson():
    """Graphique 1 XL : Rain vs No Rain (00h-23h) + Écart horaire."""
    path = os.path.join(ASSETS_DIR, "chart1_rain_simpson.png")
    fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(8.3, 4.45), dpi=300, gridspec_kw={"height_ratios": [1.32, 1.0]})
    fig.patch.set_facecolor("white")

    hours = np.array([h for h, _, _ in HOURLY_SPEC])
    no_rain = np.array([nr for _, nr, _ in HOURLY_SPEC])
    diffs = np.array([df for _, _, df in HOURLY_SPEC])
    rain = np.round(no_rain * (1 + diffs / 100.0))

    ax1.set_facecolor("white")
    ax1.fill_between(hours, no_rain, color="#F59E0B", alpha=0.14)
    ax1.fill_between(hours, rain, color="#0284C7", alpha=0.14)
    ax1.plot(hours, no_rain, color="#D97706", linewidth=3.0, marker="o", markersize=4.5, label="Temps sec (No Rain)")
    ax1.plot(hours, rain, color="#0284C7", linewidth=3.0, marker="o", markersize=4.5, label="Pluie (Rain)")

    for hr, txt in [(16, "16h : -6,49 %"), (21, "21h : -6,74 %")]:
        ax1.axvline(hr, color="#E11D48", linestyle="--", linewidth=1.6, alpha=0.9)
        ax1.text(hr, 5150, txt, ha="center", va="bottom", fontsize=10.2, fontweight="bold", color="#BE123C",
                 bbox=dict(boxstyle="round,pad=0.28", facecolor="#FFF1F2", edgecolor="#FECDD3", linewidth=1.0))

    ax1.set_ylim(0, 6150)
    ax1.set_xlim(-0.5, 23.5)
    ax1.set_xticks(range(0, 24, 2))
    ax1.set_xticklabels([f"{h:02d}h" for h in range(0, 24, 2)], fontsize=10.5, fontweight="bold", color="#334155")
    ax1.tick_params(axis="y", labelsize=10.5, colors="#334155")
    ax1.set_ylabel("Débit (véh/h)", fontsize=11.0, fontweight="bold", color="#0F172A")
    ax1.grid(axis="y", linestyle="--", alpha=0.4, color="#CBD5E1")
    ax1.spines["top"].set_visible(False)
    ax1.spines["right"].set_visible(False)
    ax1.legend(loc="upper left", frameon=True, facecolor="white", edgecolor="#E2E8F0", fontsize=10.2)
    ax1.set_title("Profil horaire moyen : Rain vs No Rain (00h–23h)", fontsize=12.5, fontweight="bold", color="#0F172A", pad=9)

    ax2.set_facecolor("white")
    bar_cols = ["#BE123C" if h in (16, 21) else ("#FB7185" if d < 0 else "#38BDF8") for h, d in zip(hours, diffs)]
    ax2.bar(hours, diffs, width=0.68, color=bar_cols, edgecolor="none")
    ax2.axhline(0, color="#0F172A", linewidth=1.3)
    ax2.axhline(10.80, color="#D97706", linestyle="--", linewidth=1.8)
    ax2.text(23.1, 12.0, "Écart brut biaisé : +10,80 %", ha="right", va="bottom", fontsize=10.0, fontweight="bold",
             color="#B45309", bbox=dict(boxstyle="round,pad=0.24", facecolor="#FFFBEB", edgecolor="#FDE68A", linewidth=0.9))
    ax2.axhline(-1.24, color="#0D9488", linestyle=":", linewidth=1.8)
    ax2.set_ylim(-10, 22)
    ax2.set_xlim(-0.6, 23.6)
    ax2.set_xticks(range(0, 24, 2))
    ax2.set_xticklabels([f"{h:02d}h" for h in range(0, 24, 2)], fontsize=10.5, fontweight="bold", color="#334155")
    ax2.tick_params(axis="y", labelsize=10.5, colors="#334155")
    ax2.set_ylabel("Écart (%)", fontsize=11.0, fontweight="bold", color="#0F172A")
    ax2.grid(axis="y", linestyle="--", alpha=0.4, color="#CBD5E1")
    ax2.spines["top"].set_visible(False)
    ax2.spines["right"].set_visible(False)
    ax2.set_title("Écart à heure égale (%)  —  Moy. +1,22 %  ·  Médiane -1,24 %", fontsize=11.5, fontweight="bold", color="#0F172A", pad=7)

    plt.tight_layout(h_pad=1.0)
    plt.savefig(path, dpi=300, facecolor="white")
    plt.close(fig)
    return path


def make_chart2_seven_blocks():
    """Graphique 2 XL : Les 7 blocs temporels continus."""
    path = os.path.join(ASSETS_DIR, "chart2_seven_blocks.png")
    fig, ax = plt.subplots(figsize=(12.2, 3.15), dpi=300)
    fig.patch.set_facecolor("white")
    ax.set_facecolor("white")

    blocks = [
        ("Bloc 0", 1.15, "#2563EB", "Train"),
        ("Bloc 1", 1.15, "#2563EB", "Train"),
        ("Bloc 2", 1.15, "#2563EB", "Train"),
        ("Bloc 3", 1.15, "#2563EB", "Train"),
        ("Bloc 4", 1.15, "#2563EB", "Train"),
        ("Bloc 5", 0.94, "#0D9488", "Val"),
        ("Bloc 6", 2.38, "#4F46E5", "Test commun"),
    ]
    gap = 0.30
    x = 0.22
    pos = []
    for name, w, col, sub in blocks:
        box = FancyBboxPatch((x, 0.58), w, 0.60, boxstyle="round,pad=0.02,rounding_size=0.10",
                             facecolor=col, edgecolor="#FFFFFF", linewidth=1.4, zorder=3)
        ax.add_patch(box)
        ax.text(x + w / 2, 0.96, name, ha="center", va="center", color="white", fontsize=13.0, fontweight="bold", zorder=4)
        ax.text(x + w / 2, 0.74, sub, ha="center", va="center", color="#E2E8F0", fontsize=10.5, fontweight="bold", zorder=4)
        pos.append((x, x + w))
        x += w + gap

    for i in range(len(pos) - 1):
        gx = (pos[i][1] + pos[i + 1][0]) / 2
        ax.plot([gx, gx], [0.50, 1.28], color="#E11D48", linestyle="--", linewidth=1.9, zorder=5)
        ax.add_patch(patches.Circle((gx, 0.88), 0.095, facecolor="#FFF1F2", edgecolor="#E11D48", linewidth=1.4, zorder=6))
        ax.text(gx, 0.88, "×", ha="center", va="center", fontsize=10.5, fontweight="bold", color="#E11D48", zorder=7)

    ok_box = FancyBboxPatch((pos[1][0] + 0.04, 1.26), 1.06, 0.21, boxstyle="round,pad=0.01,rounding_size=0.05",
                            facecolor="#ECFDF5", edgecolor="#059669", linewidth=1.3)
    ax.add_patch(ok_box)
    ax.text(pos[1][0] + 0.57, 1.365, "Fenêtre 12h ✓", ha="center", va="center", fontsize=9.8, fontweight="bold", color="#047857")

    ko_box = FancyBboxPatch((pos[4][1] - 0.38, 1.26), 1.06, 0.21, boxstyle="round,pad=0.01,rounding_size=0.05",
                            facecolor="#FFF1F2", edgecolor="#E11D48", linewidth=1.3, linestyle="--")
    ax.add_patch(ko_box)
    ax.text(pos[4][1] + 0.15, 1.365, "À cheval ✕", ha="center", va="center", fontsize=9.8, fontweight="bold", color="#BE123C")

    ax.text(x / 2, 1.62, "Ordre chronologique strict  •  Sauts > 1 h isolés (block / run_id)  •  4 782 capteurs communs (83,62 %)",
            ha="center", va="center", fontsize=11.6, fontweight="bold", color="#0F172A")

    def bracket(x0, x1, title, sub, col):
        ax.plot([x0, x0, x1, x1], [0.48, 0.37, 0.37, 0.48], color=col, linewidth=2.5)
        mid = (x0 + x1) / 2
        ax.text(mid, 0.24, title, ha="center", va="center", fontsize=12.0, fontweight="bold", color=col)
        ax.text(mid, 0.06, sub, ha="center", va="center", fontsize=11.0, fontweight="bold", color="#334155")

    bracket(pos[0][0], pos[4][1], "ENTRAÎNEMENT (Blocs 0–4)", "~1,52M séquences • 291 h", "#2563EB")
    bracket(pos[5][0], pos[5][1], "VALIDATION", "~160k • 29 h", "#0D9488")
    bracket(pos[6][0], pos[6][1], "TEST COMMUN (Bloc 6)", "~625k • 113 h (~27 %)", "#4F46E5")

    ax.set_xlim(0, x + 0.08)
    ax.set_ylim(-0.04, 1.74)
    ax.axis("off")
    plt.tight_layout(pad=0.04)
    plt.savefig(path, dpi=300, facecolor="white")
    plt.close(fig)
    return path


def make_chart3_benchmark():
    """Graphique 3 XL : Score R² des 10 modèles sur Bloc 6."""
    path = os.path.join(ASSETS_DIR, "chart3_benchmark_r2.png")
    fig, ax = plt.subplots(figsize=(6.45, 5.15), dpi=300)
    fig.patch.set_facecolor("white")
    ax.set_facecolor("white")

    models = [
        "GRU-12h (Sans pluie)",
        "RandomForest (250k)",
        "GRU-12h (Avec pluie)",
        "GRU-24h (Avec pluie)",
        "LSTM-12h",
        "Sklearn - Ridge",
        "XGBoost",
        "HistGradientBoosting",
        "GNN_LSTM",
        "SpatialGNN",
    ]
    r2 = [0.9582, 0.9558, 0.9547, 0.9515, 0.9473, 0.9447, 0.9423, 0.9415, 0.4955, 0.4839]
    colors = ["#059669", "#4F46E5", "#2563EB", "#0D9488", "#2563EB", "#64748B", "#64748B", "#64748B", "#E11D48", "#E11D48"]

    y = np.arange(len(models))
    bars = ax.barh(y, r2, color=colors, height=0.66)
    ax.invert_yaxis()
    ax.set_xlim(0, 1.24)
    ax.set_yticks(y)
    ax.set_yticklabels(models, fontsize=10.8, fontweight="bold", color="#0F172A")
    ax.tick_params(axis="x", labelsize=10.5, colors="#475569")
    ax.set_xlabel("Score R² sur le Bloc 6 (1 = parfait)", fontsize=10.8, fontweight="bold", color="#1E293B")
    ax.grid(axis="x", linestyle="--", alpha=0.4, color="#CBD5E1")
    ax.set_axisbelow(True)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)

    for bar, val in zip(bars, r2):
        txt = f"{val:.4f}".replace(".", ",") + (" ★" if val == 0.9582 else "")
        ax.text(val + 0.02, bar.get_y() + bar.get_height() / 2, txt,
                va="center", ha="left", fontsize=11.0, fontweight="bold",
                color="#047857" if val == 0.9582 else ("#BE123C" if val < 0.6 else "#0F172A"))

    ax.set_title("Comparaison des 10 modèles (Score R²)", fontsize=12.8, fontweight="bold", color="#0F172A", pad=12)
    plt.tight_layout()
    plt.savefig(path, dpi=300, facecolor="white")
    plt.close(fig)
    return path


def make_chart4a_multihorizon():
    """Graphique 4a XL : Multi-horizon (H+1, H+3, H+6)."""
    path = os.path.join(ASSETS_DIR, "chart4a_multihorizon.png")
    fig, ax1 = plt.subplots(figsize=(6.05, 3.85), dpi=300)
    fig.patch.set_facecolor("white")
    ax1.set_facecolor("white")

    horizons = ["H+1", "H+3", "H+6"]
    mae_h = [614.18, 814.14, 902.81]
    r2_h = [0.8617, 0.7890, 0.7366]
    x1 = np.arange(len(horizons))

    b1 = ax1.bar(x1, mae_h, width=0.50, color=["#2563EB", "#4F46E5", "#7C3AED"], alpha=0.92)
    ax1.set_ylabel("MAE (véh/h)", fontsize=11.2, fontweight="bold", color="#1E293B")
    ax1.set_ylim(0, 1180)
    ax1.set_xticks(x1)
    ax1.set_xticklabels(horizons, fontsize=12.5, fontweight="bold", color="#0F172A")
    ax1.tick_params(axis="y", labelsize=10.5, colors="#475569")
    ax1.grid(axis="y", linestyle="--", alpha=0.35, color="#CBD5E1")
    ax1.set_axisbelow(True)
    ax1.spines["top"].set_visible(False)

    for b, m in zip(b1, mae_h):
        ax1.text(b.get_x() + b.get_width() / 2, m + 30, f"{m:.2f}".replace(".", ","),
                 ha="center", va="bottom", fontsize=11.8, fontweight="bold", color="#0F172A")

    ax1_t = ax1.twinx()
    ax1_t.plot(x1, r2_h, color="#059669", marker="o", linewidth=3.2, markersize=8.5)
    ax1_t.set_ylabel("R²", fontsize=11.2, fontweight="bold", color="#059669")
    ax1_t.set_ylim(0.64, 0.95)
    ax1_t.tick_params(axis="y", labelsize=10.5, colors="#059669")
    ax1_t.spines["top"].set_visible(False)
    for xi, rv in zip(x1, r2_h):
        dy = 0.028 if xi == 0 else -0.052
        ax1_t.text(xi, rv + dy, f"R² {rv:.4f}".replace(".", ","),
                   ha="center", va="center", fontsize=11.0, fontweight="bold", color="#047857",
                   bbox=dict(boxstyle="round,pad=0.28", facecolor="white", edgecolor="#059669", linewidth=1.2))

    ax1.set_title("Multi-horizon : H+1, H+3, H+6", fontsize=12.8, fontweight="bold", color="#0F172A", pad=11)
    plt.tight_layout()
    plt.savefig(path, dpi=300, facecolor="white")
    plt.close(fig)
    return path


def make_chart4b_traffic_levels():
    """Graphique 4b XL : Niveaux de trafic à H+1 (MAE vs sMAPE %)."""
    path = os.path.join(ASSETS_DIR, "chart4b_levels.png")
    fig, ax2 = plt.subplots(figsize=(6.05, 3.85), dpi=300)
    fig.patch.set_facecolor("white")
    ax2.set_facecolor("white")

    lvls = ["Faible\n(< 1 081)", "Moyen\n(1 081–4 220)", "Élevé\n(≥ 4 220)"]
    mae_l = [440.76, 547.45, 853.59]
    smape_l = [143.06, 23.72, 13.25]
    x2 = np.arange(len(lvls))

    b2 = ax2.bar(x2, mae_l, width=0.50, color=["#0284C7", "#0D9488", "#4F46E5"], alpha=0.92)
    ax2.set_ylabel("MAE (véh/h)", fontsize=11.2, fontweight="bold", color="#1E293B")
    ax2.set_ylim(0, 1120)
    ax2.set_xticks(x2)
    ax2.set_xticklabels(lvls, fontsize=11.0, fontweight="bold", color="#0F172A")
    ax2.tick_params(axis="y", labelsize=10.5, colors="#475569")
    ax2.grid(axis="y", linestyle="--", alpha=0.35, color="#CBD5E1")
    ax2.set_axisbelow(True)
    ax2.spines["top"].set_visible(False)

    for b, m in zip(b2, mae_l):
        ax2.text(b.get_x() + b.get_width() / 2, m + 28, f"{m:.2f}".replace(".", ","),
                 ha="center", va="bottom", fontsize=11.8, fontweight="bold", color="#0F172A")

    ax2_t = ax2.twinx()
    ax2_t.plot(x2, smape_l, color="#E11D48", marker="s", linewidth=3.2, markersize=8.0)
    ax2_t.set_ylabel("sMAPE (%)", fontsize=11.2, fontweight="bold", color="#E11D48")
    ax2_t.set_ylim(0, 185)
    ax2_t.tick_params(axis="y", labelsize=10.5, colors="#E11D48")
    ax2_t.spines["top"].set_visible(False)
    for xi, sv in zip(x2, smape_l):
        ax2_t.text(xi, sv + 15, f"{sv:.2f} %".replace(".", ","),
                   ha="center", va="bottom", fontsize=11.0, fontweight="bold", color="#BE123C",
                   bbox=dict(boxstyle="round,pad=0.28", facecolor="white", edgecolor="#E11D48", linewidth=1.2))

    ax2.set_title("Niveaux de trafic à H+1 (MAE vs sMAPE)", fontsize=12.8, fontweight="bold", color="#0F172A", pad=11)
    plt.tight_layout()
    plt.savefig(path, dpi=300, facecolor="white")
    plt.close(fig)
    return path


def make_impact_icons():
    paths = {}

    def new_canvas(bg_hex, border_hex):
        fig, ax = plt.subplots(figsize=(1.0, 1.0), dpi=300)
        fig.patch.set_alpha(0.0)
        ax.set_facecolor("none")
        ax.set_xlim(0, 100)
        ax.set_ylim(0, 100)
        ax.set_aspect("equal")
        ax.axis("off")
        ax.add_patch(patches.Circle((50, 50), 46, facecolor=bg_hex, edgecolor=border_hex, linewidth=3.2))
        return fig, ax

    fig, ax = new_canvas("#EFF6FF", "#BFDBFE")
    ax.add_patch(patches.Circle((50, 50), 27, facecolor="none", edgecolor="#2563EB", linewidth=4.5))
    ax.plot([50, 50], [50, 67], color="#2563EB", linewidth=4.5, solid_capstyle="round")
    ax.plot([50, 64], [50, 44], color="#2563EB", linewidth=4.5, solid_capstyle="round")
    ax.add_patch(patches.Circle((50, 50), 4.4, facecolor="#2563EB"))
    p1 = os.path.join(ASSETS_DIR, "icon_fluidity.png")
    plt.savefig(p1, dpi=300, transparent=True, bbox_inches="tight", pad_inches=0.02)
    plt.close(fig)
    paths["fluidity"] = p1

    fig, ax = new_canvas("#F0FDFA", "#99F6E4")
    shield = Polygon([(50, 77), (73, 68), (71, 43), (50, 23), (29, 43), (27, 68)],
                     closed=True, facecolor="#CCFBF1", edgecolor="#0D9488", linewidth=4.2, joinstyle="round")
    ax.add_patch(shield)
    ax.plot([40, 48, 62], [50, 41, 58], color="#0D9488", linewidth=4.8, solid_capstyle="round", solid_joinstyle="round")
    p2 = os.path.join(ASSETS_DIR, "icon_safety.png")
    plt.savefig(p2, dpi=300, transparent=True, bbox_inches="tight", pad_inches=0.02)
    plt.close(fig)
    paths["safety"] = p2

    fig, ax = new_canvas("#ECFDF5", "#A7F3D0")
    t = np.linspace(0, 1, 80)
    lx = 30 + 42 * t
    ly_top = 30 + 42 * np.sin(t * np.pi / 2) ** 0.72
    ly_bot = 30 + 42 * (t ** 1.65)
    pts = list(zip(lx, ly_top)) + list(zip(lx[::-1], ly_bot[::-1]))
    ax.add_patch(Polygon(pts, closed=True, facecolor="#A7F3D0", edgecolor="#059669", linewidth=4.2, joinstyle="round"))
    ax.plot([26, 65], [26, 65], color="#059669", linewidth=4.0, solid_capstyle="round")
    p3 = os.path.join(ASSETS_DIR, "icon_eco.png")
    plt.savefig(p3, dpi=300, transparent=True, bbox_inches="tight", pad_inches=0.02)
    plt.close(fig)
    paths["eco"] = p3

    fig, ax = new_canvas("#EEF2FF", "#C7D2FE")
    ax.add_patch(patches.Circle((50, 50), 27, facecolor="none", edgecolor="#4F46E5", linewidth=3.8))
    ax.add_patch(patches.Circle((50, 50), 15, facecolor="none", edgecolor="#4F46E5", linewidth=3.8))
    ax.add_patch(patches.Circle((50, 50), 6.0, facecolor="#4F46E5"))
    for (x0, x1, y0, y1) in [(50, 50, 77, 84), (50, 50, 16, 23), (16, 23, 50, 50), (77, 84, 50, 50)]:
        ax.plot([x0, x1], [y0, y1], color="#4F46E5", linewidth=3.6, solid_capstyle="round")
    p4 = os.path.join(ASSETS_DIR, "icon_axes.png")
    plt.savefig(p4, dpi=300, transparent=True, bbox_inches="tight", pad_inches=0.02)
    plt.close(fig)
    paths["axes"] = p4

    return paths


def make_chart5_confusion_matrix():
    """Graphique 5 XL : Matrice de confusion avec chiffres géants."""
    csv_path = os.path.join(BASE_DIR, "test_predictions_bloc6_gru.csv")
    labels = ["Faible\n(< 1 081)", "Moyen\n(1 081–4 220)", "Élevé\n(≥ 4 220)"]
    short_labels = ["Faible", "Moyen", "Élevé"]

    if os.path.exists(csv_path):
        df = pd.read_csv(csv_path)
        yt = np.where(df["y_true"] < 1080.9, 0, np.where(df["y_true"] < 4220.0, 1, 2))
        yp = np.where(df["y_pred"] < 1080.9, 0, np.where(df["y_pred"] < 4220.0, 1, 2))
        cm = np.zeros((3, 3), dtype=int)
        for t, p in zip(yt, yp):
            cm[t, p] += 1
    else:
        cm = np.array([[663, 21, 0], [20, 417, 7], [0, 6, 18]], dtype=int)

    row_sums = cm.sum(axis=1, keepdims=True)
    cm_pct = np.divide(cm, np.maximum(row_sums, 1)) * 100.0
    acc = np.trace(cm) / cm.sum() * 100.0

    metrics = []
    for i, lbl in enumerate(short_labels):
        tp = cm[i, i]
        sup = int(cm[i, :].sum())
        pred_sum = int(cm[:, i].sum())
        rec = tp / sup * 100.0 if sup else 0.0
        prec = tp / pred_sum * 100.0 if pred_sum else 0.0
        f1 = 2 * prec * rec / (prec + rec) if (prec + rec) else 0.0
        metrics.append((lbl, sup, prec, rec, f1))

    path = os.path.join(ASSETS_DIR, "chart5_confusion_matrix.png")
    fig, ax = plt.subplots(figsize=(7.2, 5.15), dpi=300)
    fig.patch.set_facecolor("white")
    ax.set_facecolor("white")

    im = ax.imshow(cm_pct, cmap="Blues", vmin=0, vmax=100, aspect="auto")

    ax.set_xticks(np.arange(3))
    ax.set_yticks(np.arange(3))
    ax.set_xticklabels(labels, fontsize=11.8, fontweight="bold", color="#0F172A")
    ax.set_yticklabels(labels, fontsize=11.8, fontweight="bold", color="#0F172A")
    ax.set_xlabel("Classe prédite par mon modèle GRU", fontsize=12.2, fontweight="bold", color="#0F172A", labelpad=11)
    ax.set_ylabel("Classe réelle observée (Bloc 6)", fontsize=12.2, fontweight="bold", color="#0F172A", labelpad=11)

    ax.set_xticks(np.arange(-0.5, 3, 1), minor=True)
    ax.set_yticks(np.arange(-0.5, 3, 1), minor=True)
    ax.grid(which="minor", color="#FFFFFF", linestyle="-", linewidth=4.0)
    ax.tick_params(which="minor", bottom=False, left=False)
    for spine in ax.spines.values():
        spine.set_visible(False)

    for i in range(3):
        for j in range(3):
            cnt = cm[i, j]
            pct = cm_pct[i, j]
            txt_col = "#FFFFFF" if pct >= 52 else ("#94A3B8" if cnt == 0 else "#0F172A")
            ax.text(j, i - 0.13, f"{cnt}", ha="center", va="center",
                    fontsize=23.5, fontweight="bold", color=txt_col)
            ax.text(j, i + 0.21, f"({pct:.1f} %)".replace(".", ","), ha="center", va="center",
                    fontsize=12.5, fontweight="bold", color=txt_col, alpha=0.94)

    cbar = fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
    cbar.set_label("Taux par classe (%)", fontsize=10.8, fontweight="bold", color="#334155")
    cbar.ax.tick_params(labelsize=10.2, colors="#475569")
    cbar.outline.set_edgecolor("#E2E8F0")

    ax.set_title(f"Matrice de confusion  (n = {cm.sum():,}  ·  Accuracy = {acc:.2f} %)".replace(",", " ").replace(".", ","),
                 fontsize=12.5, fontweight="bold", color="#0F172A", pad=13)
    plt.tight_layout()
    plt.savefig(path, dpi=300, facecolor="white")
    plt.close(fig)
    return path, cm, acc, metrics


# ===========================================================================
# 2. HELPERS PYTHON-PPTX (DESIGN PREMIUM ARCHITECTURAL, ZÉRO SURCHARGE)
# ===========================================================================
def set_slide_bg(slide, color):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def set_slide_gradient_bg(slide, hex_top, hex_bottom, angle=2700000):
    bg = slide.background._element
    bgPr = bg.find("{http://schemas.openxmlformats.org/presentationml/2006/main}bgPr")
    if bgPr is not None:
        bg.remove(bgPr)
    grad_xml = parse_xml(
        f'<p:bgPr xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"'
        f'        xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
        f'  <a:gradFill flip="none" rotWithShape="1">'
        f'    <a:gsLst>'
        f'      <a:gs pos="0"><a:srgbClr val="{hex_top}"/></a:gs>'
        f'      <a:gs pos="100000"><a:srgbClr val="{hex_bottom}"/></a:gs>'
        f'    </a:gsLst>'
        f'    <a:lin ang="{angle}" scaled="1"/>'
        f'  </a:gradFill>'
        f'  <a:effectLst/>'
        f'</p:bgPr>'
    )
    bg.insert(0, grad_xml)


def add_notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


def tag_anim(shape, group, effect="FADE"):
    if group is not None:
        shape.name = f"ANIM_G{int(group):02d}_{effect}_{shape.shape_id}"


def add_card(slide, left, top, width, height, fill=WHITE, border=BORDER, border_pt=1.0,
             rounded=True, radius=0.05, anim_group=None, anim_eff="FADE"):
    stype = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    sh = slide.shapes.add_shape(stype, Inches(left), Inches(top), Inches(width), Inches(height))
    sh.fill.solid()
    sh.fill.fore_color.rgb = fill
    if border:
        sh.line.color.rgb = border
        sh.line.width = Pt(border_pt)
    else:
        sh.line.fill.background()
    if rounded:
        try:
            sh.adjustments[0] = radius
        except Exception:
            pass
    tag_anim(sh, anim_group, anim_eff)
    return sh


def add_text(slide, left, top, width, height, text, size=13.5, bold=False, italic=False, color=BODY,
             align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP, font=FONT_MAIN, anim_group=None, anim_eff="FADE"):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    p = tf.paragraphs[0]
    p.alignment = align
    r = p.add_run()
    r.text = text
    r.font.name = font
    r.font.size = Pt(size)
    r.font.bold = bold
    r.font.italic = italic
    r.font.color.rgb = color
    tag_anim(tb, anim_group, anim_eff)
    return tb


def add_pill(slide, left, top, width, height, text, bg_color, fg_color, border_color=None,
             size=10.2, font=FONT_MAIN, anim_group=None, anim_eff="FADE"):
    sh = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
    sh.fill.solid()
    sh.fill.fore_color.rgb = bg_color
    if border_color:
        sh.line.color.rgb = border_color
        sh.line.width = Pt(0.9)
    else:
        sh.line.fill.background()
    try:
        sh.adjustments[0] = 0.45
    except Exception:
        pass
    tf = sh.text_frame
    tf.word_wrap = False
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.margin_left = Inches(0.06)
    tf.margin_right = Inches(0.06)
    tf.margin_top = Inches(0.01)
    tf.margin_bottom = Inches(0.01)
    p = tf.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = text
    r.font.name = font
    r.font.size = Pt(size)
    r.font.bold = True
    r.font.color.rgb = fg_color
    tag_anim(sh, anim_group, anim_eff)
    return sh


def add_bullets(slide, left, top, width, height, items, size=13.2, accent=COBALT, space_after=9,
                lead_color=NAVY, body_color=BODY, anim_group=None, anim_eff="FADE"):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    for idx, (lead, rest) in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after)
        p.line_spacing = 1.18
        r0 = p.add_run()
        r0.text = "▸  "
        r0.font.name = FONT_MAIN
        r0.font.size = Pt(size)
        r0.font.bold = True
        r0.font.color.rgb = accent

        r1 = p.add_run()
        r1.text = lead + " "
        r1.font.name = FONT_MAIN
        r1.font.size = Pt(size)
        r1.font.bold = True
        r1.font.color.rgb = lead_color

        r2 = p.add_run()
        r2.text = rest
        r2.font.name = FONT_MAIN
        r2.font.size = Pt(size)
        r2.font.color.rgb = body_color
    tag_anim(tb, anim_group, anim_eff)
    return tb


def add_kpi(slide, left, top, width, height, label, value, note, accent, fill=WHITE,
            border=BORDER, anim_group=1, val_size=26.5):
    add_card(slide, left, top, width, height, fill=fill, border=border, border_pt=1.0, radius=0.06, anim_group=anim_group)
    add_card(slide, left, top, width, 0.065, fill=accent, border=None, rounded=False, anim_group=anim_group)
    add_text(slide, left + 0.16, top + 0.12, width - 0.30, 0.22, label.upper(), size=9.2, bold=True, color=MUTED, anim_group=anim_group)
    add_text(slide, left + 0.16, top + 0.34, width - 0.30, 0.46, value, size=val_size, bold=True, color=accent, anim_group=anim_group)
    add_text(slide, left + 0.16, top + 0.80, width - 0.30, 0.28, note, size=10.2, color=MUTED, anim_group=anim_group)


def add_chrome_light(slide, phase_label, phase_color, phase_soft, phase_bdr, title, subtitle, slide_num, total=16):
    set_slide_bg(slide, BG_LIGHT)
    # Sleek minimal top bar
    add_card(slide, 0, 0, 13.333, 0.08, fill=phase_color, border=None, rounded=False)

    pill_w = max(2.20, len(phase_label) * 0.115 + 0.40)
    add_pill(slide, 0.50, 0.18, pill_w, 0.29, phase_label.upper(), phase_soft, phase_color, phase_bdr, size=9.2)
    add_text(slide, 11.40, 0.18, 1.43, 0.29, f"{slide_num:02d} / {total:02d}", size=10.5, bold=True, color=MUTED, align=PP_ALIGN.RIGHT, valign=MSO_ANCHOR.MIDDLE)

    add_text(slide, 0.50, 0.50, 12.3, 0.48, title, size=26.0, bold=True, color=NAVY)
    add_text(slide, 0.50, 0.97, 12.3, 0.28, subtitle, size=12.0, color=MUTED)
    add_card(slide, 0.50, 1.31, 12.33, 0.015, fill=BORDER, border=None, rounded=False)

    add_text(slide, 0.50, 7.14, 9.0, 0.24,
             "Mohamed Zied Jabeur  •  Prévision du trafic routier à Londres",
             size=9.5, color=MUTED)
    add_text(slide, 9.8, 7.14, 3.03, 0.24, f"{phase_label}  •  {slide_num:02d} / {total:02d}",
             size=9.5, bold=True, color=phase_color, align=PP_ALIGN.RIGHT)


def add_row_table_header(slide, left, top, width, height, col_specs, fill=NAVY):
    add_card(slide, left, top, width, height, fill=fill, border=None, rounded=True, radius=0.14, anim_group=1)
    x = left
    for title, cw, align in col_specs:
        add_text(slide, x + 0.08, top + 0.04, cw - 0.14, height - 0.08, title.upper(),
                 size=9.8, bold=True, color=WHITE, align=align, valign=MSO_ANCHOR.MIDDLE, anim_group=1)
        x += cw


# ===========================================================================
# 3. CONSTRUCTION DES 16 DIAPOSITIVES PREMIUM
# ===========================================================================
def build_presentation():
    img_gru = make_gru_architecture_illustration()
    img_rain_chart = make_chart1_rain_simpson()
    img_blocks = make_chart2_seven_blocks()
    img_bench = make_chart3_benchmark()
    img_multi_h = make_chart4a_multihorizon()
    img_levels = make_chart4b_traffic_levels()
    impact_icons = make_impact_icons()
    img_cm, cm_arr, cm_acc, cm_metrics = make_chart5_confusion_matrix()

    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]

    # =========================================================================
    # SLIDE 1 — PAGE DE GARDE PREMIUM MIDNIGHT NAVY (SIMPLE & LUXUEUSE)
    # =========================================================================
    s1 = prs.slides.add_slide(blank)
    set_slide_gradient_bg(s1, "0B1120", "131F38", angle=1800000)

    # Fine luxury accent ribbon (Emerald -> Cobalt -> Teal)
    add_card(s1, 0, 0, 5.20, 0.10, fill=COBALT_LIGHT, border=None, rounded=False)
    add_card(s1, 5.20, 0, 4.60, 0.10, fill=EMERALD_BRIGHT, border=None, rounded=False)
    add_card(s1, 9.80, 0, 3.533, 0.10, fill=TEAL_LIGHT, border=None, rounded=False)

    # Vertical glowing emerald bar
    add_card(s1, 0.72, 1.48, 0.08, 4.50, fill=EMERALD_BRIGHT, border=None, rounded=False, anim_group=1)

    add_pill(s1, 1.08, 1.48, 3.15, 0.38, "PROJET INDIVIDUEL  •  IA", DARK_CARD, TEAL_LIGHT, DARK_BDR, size=10.2, anim_group=1)

    add_text(s1, 1.08, 2.15, 5.75, 2.40,
             "Prévision du trafic routier\nà Londres & Analyse de\nl’impact des précipitations",
             size=35.0, bold=True, color=TEXT_ON_DARK, anim_group=1, anim_eff="ASCEND")

    add_card(s1, 1.08, 4.78, 1.70, 0.055, fill=EMERALD_BRIGHT, border=None, rounded=False, anim_group=2)
    add_text(s1, 1.08, 5.04, 5.60, 0.28, "PRÉSENTÉ PAR", size=10.2, bold=True, color=MUTED_ON_DARK, anim_group=2)
    add_text(s1, 1.08, 5.34, 5.60, 0.58, "Mohamed Zied Jabeur", size=25.0, bold=True, color=WHITE, anim_group=2)

    # Sleek framed AI London cover visual on right
    add_card(s1, 7.02, 1.18, 5.76, 5.14, fill=DARK_CARD, border=DARK_BDR, border_pt=1.5, radius=0.05, anim_group=2, anim_eff="ASCEND")
    if os.path.exists(AI_IMG_COVER):
        pic_cov = s1.shapes.add_picture(AI_IMG_COVER, Inches(7.16), Inches(1.32), width=Inches(5.48), height=Inches(4.86))
        pic_cov.crop_left = 0.14
        pic_cov.crop_right = 0.14
        tag_anim(pic_cov, 2, "ASCEND")

    add_notes(s1, (
        "Bonjour à toutes et à tous. Je m'appelle Mohamed Zied Jabeur et je vous présente aujourd'hui mon projet "
        "individuel consacré à la prévision du trafic routier à Londres et à l'analyse de l'impact des précipitations."
    ))

    # =========================================================================
    # SLIDE 2 — PLAN DE PRÉSENTATION (ÉPURÉ, BOLD & INSTANTANÉ)
    # =========================================================================
    s2 = prs.slides.add_slide(blank)
    add_chrome_light(s2, "Plan de présentation", COBALT, COBALT_SOFT, COBALT_BDR,
                     "Plan de présentation",
                     "Mon travail structuré en 3 étapes clés", 2)

    phases = [
        ("01", "Comprendre", COBALT, COBALT_SOFT, COBALT_BDR, "Problématique, données & impact de la pluie", 1),
        ("02", "Préparer", TEAL, TEAL_SOFT, TEAL_BDR, "Nettoyage, anti-fuite & 7 blocs temporels", 2),
        ("03", "Évaluer", INDIGO, INDIGO_SOFT, INDIGO_BDR, "Modèles, résultats, impact ville & limites", 3),
    ]

    for i, (num, name, col, soft, bdr, short_desc, grp) in enumerate(phases):
        lx = 0.55 + i * 4.18
        ty = 2.05
        cw, ch = 3.86, 4.00
        add_card(s2, lx, ty, cw, ch, fill=WHITE, border=BORDER, border_pt=1.2, radius=0.06, anim_group=grp, anim_eff="ASCEND")
        add_card(s2, lx, ty, cw, 0.12, fill=col, border=None, rounded=False, anim_group=grp)
        add_text(s2, lx + 0.30, ty + 0.45, cw - 0.60, 0.90, num, size=44.0, bold=True, color=col, align=PP_ALIGN.CENTER, anim_group=grp)
        add_text(s2, lx + 0.24, ty + 1.50, cw - 0.48, 0.58, name, size=27.0, bold=True, color=NAVY, align=PP_ALIGN.CENTER, anim_group=grp)
        add_card(s2, lx + 1.48, ty + 2.22, 0.90, 0.05, fill=col, border=None, rounded=False, anim_group=grp)
        add_text(s2, lx + 0.28, ty + 2.48, cw - 0.56, 1.05, short_desc, size=15.5, color=BODY, align=PP_ALIGN.CENTER, anim_group=grp)
        if i < 2:
            add_text(s2, lx + cw, ty + 1.68, 0.32, 0.55, "›", size=38, bold=True, color=MUTED, align=PP_ALIGN.CENTER, anim_group=grp)

    add_notes(s2, (
        "Ma présentation suit 3 étapes simples : 1, Comprendre la problématique, mes données et l'effet réel de la "
        "pluie ; 2, Préparer proprement mes données sans fuite sur 7 blocs temporels ; et 3, Évaluer mes modèles, "
        "leurs bénéfices pour la ville et leurs limites."
    ))

    # =========================================================================
    # SLIDE 3 — PROBLÉMATIQUE (PREMIUM DARK MIDNIGHT CONTRAST!)
    # =========================================================================
    s3_prob = prs.slides.add_slide(blank)
    set_slide_gradient_bg(s3_prob, "0B1120", "121E36", angle=2700000)

    add_card(s3_prob, 0, 0, 13.333, 0.08, fill=EMERALD_BRIGHT, border=None, rounded=False)
    add_pill(s3_prob, 0.55, 0.22, 3.60, 0.32, "01 — COMPRENDRE · PROBLÉMATIQUE", DARK_CARD, TEAL_LIGHT, DARK_BDR, size=9.5)
    add_text(s3_prob, 11.40, 0.22, 1.38, 0.32, "03 / 16", size=10.5, bold=True, color=MUTED_ON_DARK, align=PP_ALIGN.RIGHT, valign=MSO_ANCHOR.MIDDLE)

    add_text(s3_prob, 0.55, 0.62, 12.2, 0.52, "Problématique du projet", size=28.0, bold=True, color=WHITE)

    # Big Hero Question Card
    add_card(s3_prob, 0.55, 1.38, 12.23, 2.20, fill=DARK_CARD, border=DARK_BDR, border_pt=1.3, radius=0.07, anim_group=1, anim_eff="ASCEND")
    add_card(s3_prob, 0.55, 1.38, 0.14, 2.20, fill=EMERALD_BRIGHT, border=None, rounded=False, anim_group=1)
    add_pill(s3_prob, 0.96, 1.58, 2.65, 0.34, "QUESTION CENTRALE", RGBColor(6, 78, 59), RGBColor(110, 231, 183), EMERALD_BRIGHT, size=10.0, anim_group=1)
    add_text(s3_prob, 0.96, 2.06, 11.45, 1.36,
             "« Comment prédire avec précision le débit routier horaire à Londres (H+1) sur des données discontinues, tout en mesurant l’impact réel de la pluie sans biais ni fuite de données ? »",
             size=20.5, bold=True, color=WHITE, anim_group=1)

    challenges = [
        ("DÉFI 1 · DYNAMIQUE URBAINE", COBALT_LIGHT, "Forte variabilité horaire",
         "5 719 capteurs aux profils très contrastés entre la nuit calme et les heures de pointe saturées.", 2),
        ("DÉFI 2 · PIÈGE MÉTÉO", RGBColor(251, 191, 36), "Effet réel vs biais horaire",
         "La pluie semble augmenter le trafic (+10,80 %) en moyenne brute : faut-il vraiment l’inclure ?", 3),
        ("DÉFI 3 · DONNÉES BRUTES", RGBColor(251, 113, 133), "Coupures & Data Leakage",
         "542 heures discontinues sur un an, colonnes 100 % vides et fuite potentielle via flow_mean_5min.", 4),
    ]
    for i, (tag, col, head, desc, grp) in enumerate(challenges):
        lx = 0.55 + i * 4.16
        cw = 3.91
        add_card(s3_prob, lx, 3.86, cw, 2.98, fill=DARK_CARD, border=DARK_BDR, border_pt=1.2, radius=0.06, anim_group=grp, anim_eff="ASCEND")
        add_card(s3_prob, lx, 3.86, cw, 0.09, fill=col, border=None, rounded=False, anim_group=grp)
        add_text(s3_prob, lx + 0.24, 4.14, cw - 0.48, 0.30, tag, size=9.8, bold=True, color=col, anim_group=grp)
        add_text(s3_prob, lx + 0.24, 4.54, cw - 0.48, 0.46, head, size=17.5, bold=True, color=WHITE, anim_group=grp)
        add_text(s3_prob, lx + 0.24, 5.10, cw - 0.48, 1.50, desc, size=13.5, color=MUTED_ON_DARK, anim_group=grp)

    add_text(s3_prob, 0.55, 7.12, 9.0, 0.24, "Mohamed Zied Jabeur  •  Prévision du trafic routier à Londres", size=9.5, color=MUTED_ON_DARK)
    add_text(s3_prob, 9.8, 7.12, 2.98, 0.24, "01 — Comprendre · 03 / 16", size=9.5, bold=True, color=TEAL_LIGHT, align=PP_ALIGN.RIGHT)

    add_notes(s3_prob, (
        "Voici la problématique centrale de mon projet : comment prédire avec précision le trafic routier horaire à "
        "Londres une heure à l'avance sur des données discontinues, tout en mesurant l'impact réel de la pluie sans "
        "biais statistique ni fuite de données ? Elle regroupe trois défis : la forte variabilité horaire des 5 719 "
        "capteurs, le biais météo apparent, et la gestion rigoureuse des coupures temporelles et du Data Leakage."
    ))

    # =========================================================================
    # SLIDE 4 — 01 COMPRENDRE : CONTEXTE & MES 3 OBJECTIFS
    # =========================================================================
    s3 = prs.slides.add_slide(blank)
    add_chrome_light(s3, "01 — Comprendre", COBALT, COBALT_SOFT, COBALT_BDR,
                     "Contexte & Mes 3 objectifs",
                     "Dataset IUTF_Traffic_Rainfall_London.csv : volume massif et 0 doublon", 4)

    add_kpi(s3, 0.50, 1.48, 2.92, 1.18, "Observations", "2,88 M", "2 886 733 lignes · 0 doublon", COBALT, anim_group=1, val_size=28.0)
    add_kpi(s3, 3.64, 1.48, 2.92, 1.18, "Capteurs routiers", "5 719", "identifiants detid à Londres", TEAL, anim_group=1, val_size=28.0)
    add_kpi(s3, 6.78, 1.48, 2.92, 1.18, "Heures distinctes", "542 h", "mai 2015 → mai 2016", INDIGO, anim_group=1, val_size=28.0)
    add_kpi(s3, 9.91, 1.48, 2.92, 1.18, "Variables", "17 col.", "Trafic + météo horaire", EMERALD, anim_group=1, val_size=28.0)

    objs = [
        ("1", "Prédire flow_sum à H+1",
         "Anticiper le flux horaire 1 heure à l’avance, puis tester H+3 et H+6.", COBALT),
        ("2", "Mesurer l’impact réel de la pluie",
         "Démêler l’effet des précipitations une fois l’heure contrôlée.", TEAL),
        ("3", "Comparer 10 modèles sans fuite",
         "Évaluer ML tabulaire, LSTM, GRU et GNN sur le Bloc 6.", INDIGO),
    ]
    for i, (n, ot, od, col) in enumerate(objs):
        ty = 2.88 + i * 1.38
        add_card(s3, 0.50, ty, 7.18, 1.20, fill=WHITE, border=BORDER, border_pt=1.1, anim_group=2 + i)
        add_card(s3, 0.50, ty, 0.09, 1.20, fill=col, border=None, rounded=False, anim_group=2 + i)
        add_pill(s3, 0.78, ty + 0.30, 0.58, 0.58, n, col, WHITE, None, size=17, anim_group=2 + i)
        add_text(s3, 1.54, ty + 0.14, 5.95, 0.40, ot, size=16.5, bold=True, color=NAVY, anim_group=2 + i)
        add_text(s3, 1.54, ty + 0.58, 5.95, 0.52, od, size=13.2, color=BODY, anim_group=2 + i)

    add_card(s3, 7.92, 2.88, 4.91, 3.96, fill=WHITE, border=BORDER, border_pt=1.1, anim_group=2)
    add_text(s3, 8.14, 3.04, 4.48, 0.36, "Réseau urbain de Londres", size=15.5, bold=True, color=NAVY, anim_group=2)
    if os.path.exists(AI_IMG_COVER):
        p3 = s3.shapes.add_picture(AI_IMG_COVER, Inches(8.14), Inches(3.48), width=Inches(4.48))
        tag_anim(p3, 2, "ASCEND")
    add_text(s3, 8.14, 6.08, 4.48, 0.66,
             "542 heures sur 12 mois : des coupures temporelles à isoler avant modélisation.",
             size=11.8, bold=True, color=COBALT, anim_group=3)

    add_notes(s3, (
        "Je m'appuie sur IUTF_Traffic_Rainfall_London.csv : 2,88 millions de lignes, 5 719 capteurs, 542 heures sur "
        "un an et 0 doublon. Mes trois objectifs sont : prédire flow_sum à H+1, mesurer l'effet réel de la pluie, et "
        "comparer 10 modèles dans un protocole sans fuite."
    ))

    # =========================================================================
    # SLIDE 5 — 01 COMPRENDRE : COLONNES (1/2 — ESPACE & ROUTE)
    # =========================================================================
    s4 = prs.slides.add_slide(blank)
    add_chrome_light(s4, "01 — Comprendre", COBALT, COBALT_SOFT, COBALT_BDR,
                     "Les colonnes du dataset (1/2) — Espace & Route",
                     "Les 9 premières colonnes : type exact, complétude et rôle", 5)

    col_specs_a = [
        ("#", 0.50, PP_ALIGN.CENTER),
        ("Colonne", 1.85, PP_ALIGN.LEFT),
        ("Type exact", 1.95, PP_ALIGN.CENTER),
        ("Manquant", 1.25, PP_ALIGN.CENTER),
        ("Rôle dans mon projet", 6.78, PP_ALIGN.LEFT),
    ]
    add_row_table_header(s4, 0.50, 1.48, 12.33, 0.44, col_specs_a, fill=NAVY)

    rows_part1 = [
        ("1", "datetime", "datetime64[ns]", "0,00 %", "Horodatage Londres → blocs & variables cycliques", COBALT_SOFT, COBALT),
        ("2", "city", "object", "0,00 %", "Ville étudiée (constante : London)", WHITE, MUTED),
        ("3", "detid", "object", "0,00 %", "ID capteur (5 719 total ; 4 782 communs aux 7 blocs)", COBALT_SOFT, COBALT),
        ("4", "grid_id", "int64", "0,00 %", "Cellule météo associée par distance haversine", WHITE, INDIGO),
        ("5", "road", "object", "11,70 %", "Nom / identifiant de la route", AMBER_SOFT, AMBER),
        ("6", "fclass", "object", "0,00 %", "Catégorie fonctionnelle de la route", WHITE, TEAL),
        ("7", "lanes", "float64", "0,00 %", "Nombre de voies de circulation", WHITE, TEAL),
        ("8", "lat", "float64", "0,00 %", "Latitude GPS du capteur", WHITE, TEAL),
        ("9", "long", "float64", "0,00 %", "Longitude GPS du capteur", WHITE, TEAL),
    ]

    row_h = 0.51
    for idx, (num, name, dtype, miss, desc, row_bg, type_col) in enumerate(rows_part1):
        ty = 2.00 + idx * (row_h + 0.045)
        grp = 2 + idx
        add_card(s4, 0.50, ty, 12.33, row_h, fill=row_bg, border=BORDER, border_pt=0.75, radius=0.10, anim_group=grp)
        x = 0.50
        add_text(s4, x + 0.04, ty + 0.03, 0.42, 0.45, num, size=12.0, bold=True, color=MUTED, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 0.50
        add_text(s4, x + 0.08, ty + 0.03, 1.72, 0.45, name, size=12.5, bold=True, color=NAVY, font=FONT_MONO, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 1.85
        add_pill(s4, x + 0.14, ty + 0.09, 1.66, 0.33, dtype, WHITE, type_col, BORDER, size=10.0, font=FONT_MONO, anim_group=grp)
        x += 1.95
        m_col = AMBER if miss != "0,00 %" else EMERALD
        add_text(s4, x + 0.04, ty + 0.03, 1.17, 0.45, miss, size=12.0, bold=True, color=m_col, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 1.25
        add_text(s4, x + 0.08, ty + 0.03, 6.62, 0.45, desc, size=12.5, color=BODY, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)

    add_notes(s4, (
        "Voici les 9 premières colonnes d'identification, d'espace et de route : datetime (datetime64[ns]) structure "
        "le temps, detid (object) identifie les 5 719 capteurs, grid_id (int64) fait le lien météo par distance "
        "haversine, et road, fclass, lanes, lat, long décrivent chaque axe."
    ))

    # =========================================================================
    # SLIDE 6 — 01 COMPRENDRE : COLONNES (2/2 — TRAFIC & MÉTÉO)
    # =========================================================================
    s5 = prs.slides.add_slide(blank)
    add_chrome_light(s5, "01 — Comprendre", COBALT, COBALT_SOFT, COBALT_BDR,
                     "Les colonnes du dataset (2/2) — Trafic & Météo",
                     "Les 8 colonnes numériques : ma cible Y (flow_sum), l’anti-fuite et la météo", 6)

    col_specs_b = [
        ("#", 0.48, PP_ALIGN.CENTER),
        ("Colonne", 2.50, PP_ALIGN.LEFT),
        ("Type", 1.20, PP_ALIGN.CENTER),
        ("Manq.", 1.15, PP_ALIGN.CENTER),
        ("Statut", 1.85, PP_ALIGN.CENTER),
        ("Décision dans mon pipeline", 5.15, PP_ALIGN.LEFT),
    ]
    add_row_table_header(s5, 0.50, 1.48, 12.33, 0.44, col_specs_b, fill=NAVY)

    rows_part2 = [
        ("10", "flow_sum", "float64", "0,00 %", "CIBLE Y + X", "Flux horaire total → Ma cible Y à prédire", EMERALD_SOFT, EMERALD, EMERALD_BDR),
        ("11", "flow_mean_5min", "float64", "0,00 %", "EXCLU FUITE", "Moy. 5 min (r ≈ 0,997) → Exclu (anti-fuite)", CORAL_SOFT, CORAL, CORAL_BDR),
        ("12", "occ_mean", "float64", "0,00 %", "Feature X", "Taux d’occupation moyen historique", WHITE, TEAL, BORDER),
        ("13", "speed_mean", "float64", "100,0 %", "EXCLU VIDE", "Vitesse moyenne 100 % vide → Exclu", CORAL_SOFT, CORAL, CORAL_BDR),
        ("14", "error_mean", "float64", "0,00 %", "Qualité", "Indicateur d’erreur de mesure capteur", WHITE, MUTED, BORDER),
        ("15", "total_precipitation", "float64", "4,13 %", "Météo clé", "Cumul horaire de précipitations", COBALT_SOFT, COBALT, COBALT_BDR),
        ("16", "large_scale_rain_rate", "float64", "4,13 %", "Météo", "Intensité de pluie à grande échelle", COBALT_SOFT, COBALT, COBALT_BDR),
        ("17", "precipitation_type", "float64", "4,13 %", "Météo", "Type de précipitation relevé", COBALT_SOFT, COBALT, COBALT_BDR),
    ]

    row_h2 = 0.51
    for idx, (num, name, dtype, miss, badge, desc, bg, col, bdr) in enumerate(rows_part2):
        ty = 2.00 + idx * (row_h2 + 0.05)
        grp = 2 + idx
        add_card(s5, 0.50, ty, 12.33, row_h2, fill=bg, border=bdr, border_pt=0.85, radius=0.10, anim_group=grp)
        x = 0.50
        add_text(s5, x + 0.04, ty + 0.03, 0.40, 0.45, num, size=11.5, bold=True, color=MUTED, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 0.48
        add_text(s5, x + 0.06, ty + 0.03, 2.40, 0.45, name, size=11.8, bold=True, color=NAVY, font=FONT_MONO, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 2.50
        add_pill(s5, x + 0.08, ty + 0.09, 1.04, 0.32, dtype, WHITE, CHARCOAL, BORDER, size=9.6, font=FONT_MONO, anim_group=grp)
        x += 1.20
        m_col = CORAL if miss == "100,0 %" else (AMBER if miss != "0,00 %" else EMERALD)
        add_text(s5, x + 0.02, ty + 0.03, 1.10, 0.45, miss, size=11.5, bold=True, color=m_col, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 1.15
        add_pill(s5, x + 0.10, ty + 0.09, 1.65, 0.33, badge, WHITE, col, bdr, size=9.4, anim_group=grp)
        x += 1.85
        is_hi = badge in ("CIBLE Y + X", "EXCLU FUITE")
        add_text(s5, x + 0.08, ty + 0.03, 5.00, 0.45, desc, size=12.2, bold=is_hi, color=NAVY if is_hi else BODY, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)

    add_card(s5, 0.50, 6.54, 12.33, 0.46, fill=BG_SUBTLE, border=BORDER, border_pt=0.8, radius=0.14, anim_group=10)
    add_text(s5, 0.72, 6.60, 11.90, 0.34,
             "Note : speed_weight (float64) était également à 100 % vide dans les données brutes d’origine et a été exclue.",
             size=11.0, italic=True, color=MUTED, valign=MSO_ANCHOR.MIDDLE, anim_group=10)

    add_notes(s5, (
        "Voici les 8 colonnes trafic et météo (float64). Ma cible Y est flow_sum (0 % manquant). J'exclus "
        "flow_mean_5min contemporain (corrélé à 0,997 → fuite de données), ainsi que speed_mean et speed_weight "
        "(100 % vides). Je garde occ_mean et j'analyse les trois variables de précipitations (4,13 % manquantes)."
    ))

    # =========================================================================
    # SLIDE 7 — 01 COMPRENDRE : PLUIE & PARADOXE DE SIMPSON (GRAPHE XL!)
    # =========================================================================
    s6 = prs.slides.add_slide(blank)
    add_chrome_light(s6, "01 — Comprendre", COBALT, COBALT_SOFT, COBALT_BDR,
                     "Pluie & Paradoxe de Simpson (+10,80 % biaisé)",
                     "À heure égale, la pluie ralentit légèrement le trafic en journée et en soirée", 7)

    add_kpi(s6, 0.50, 1.44, 2.92, 1.06, "Écart brut (biaisé)", "+10,80 %", "Corrélation : +0,031", AMBER, fill=AMBER_SOFT, border=AMBER_BDR, anim_group=1, val_size=25.0)
    add_kpi(s6, 3.64, 1.44, 2.92, 1.06, "Moyenne heure égale", "+1,22 %", "Effet global quasi nul", COBALT, anim_group=1, val_size=25.0)
    add_kpi(s6, 6.78, 1.44, 2.92, 1.06, "Médiane heure égale", "-1,24 %", "Baisse majoritaire", TEAL, anim_group=1, val_size=25.0)
    add_kpi(s6, 9.91, 1.44, 2.92, 1.06, "Baisses 16h & 21h", "-6,49 % · -6,74 %", "Journée et soirée", CORAL, fill=CORAL_SOFT, border=CORAL_BDR, anim_group=1, val_size=19.0)

    # HUGE Rain vs No Rain chart (8.42" wide x 4.42" tall!)
    add_card(s6, 0.50, 2.64, 8.42, 4.38, fill=WHITE, border=BORDER, anim_group=2)
    pic_r = s6.shapes.add_picture(img_rain_chart, Inches(0.60), Inches(2.70), width=Inches(8.22))
    tag_anim(pic_r, 2, "WIPE")

    # Right column: Crisp AI image + concise takeaway
    add_card(s6, 9.10, 2.64, 3.73, 2.02, fill=WHITE, border=BORDER, anim_group=3, anim_eff="ASCEND")
    if os.path.exists(AI_IMG_RAIN):
        p_ai2 = s6.shapes.add_picture(AI_IMG_RAIN, Inches(9.20), Inches(2.74), width=Inches(3.53), height=Inches(1.82))
        p_ai2.crop_top = 0.16
        p_ai2.crop_bottom = 0.16
        tag_anim(p_ai2, 3, "ASCEND")

    add_card(s6, 9.10, 4.80, 3.73, 2.22, fill=NAVY, border=None, radius=0.06, anim_group=4)
    add_text(s6, 9.30, 4.94, 3.34, 0.30, "PARADOXE DE SIMPSON", size=10.0, bold=True, color=RGBColor(251, 191, 36), anim_group=4)
    add_text(s6, 9.30, 5.28, 3.34, 1.62,
             "La pluie tombe surtout aux heures de pointe. À heure égale, le débit baisse (-6,49 % à 16h, -6,74 % à 21h) : l’heure domine la météo.",
             size=12.2, color=TEXT_ON_DARK, anim_group=4)

    add_notes(s6, (
        "En moyenne brute, le trafic paraît +10,80 % plus fort sous la pluie (corrélation +0,031). C'est un paradoxe "
        "de Simpson : il pleut plus souvent aux heures chargées que la nuit. À heure égale, la moyenne tombe à +1,22 %, "
        "la médiane à -1,24 %, et le débit baisse de -6,49 % à 16h et -6,74 % à 21h."
    ))

    # =========================================================================
    # SLIDE 8 — 02 PRÉPARER : NETTOYAGE, ANTI-FUITE & TRANSFORMATIONS
    # =========================================================================
    s7 = prs.slides.add_slide(blank)
    add_chrome_light(s7, "02 — Préparer", TEAL, TEAL_SOFT, TEAL_BDR,
                     "Nettoyage, Anti-fuite & Ingénierie des variables",
                     "Construire des séquences propres et riches en contexte temporel", 8)

    pipe_cards = [
        ("1 · NETTOYAGE & ANTI-FUITE", CORAL, CORAL_SOFT, CORAL_BDR, [
            ("Cible propre :", "flow_sum à 0 % manquant ; 0 doublon."),
            ("Exclusions :", "speed_mean/weight (100 % vides) et flow_mean_5min (fuite)."),
        ], 1, 1.78),
        ("2 · VARIABLES TEMPORELLES", TEAL, TEAL_SOFT, TEAL_BDR, [
            ("Temps cyclique :", "hour_sin, hour_cos et is_weekend."),
            ("Mémoire :", "fenêtres 12 h / 24 h (GRU/LSTM) et lags (ML)."),
        ], 2, 1.78),
        ("3 · NORMALISATION STRICTE", INDIGO, INDIGO_SOFT, INDIGO_BDR, [
            ("StandardScaler :", "ajusté uniquement sur les Blocs 0–4 (Train)."),
        ], 3, 1.40),
    ]
    cy = 1.50
    for ptag, pcol, psoft, pbdr, pitems, pgrp, ph in pipe_cards:
        add_card(s7, 0.50, cy, 6.45, ph, fill=WHITE, border=BORDER, border_pt=1.1, anim_group=pgrp)
        add_card(s7, 0.50, cy, 0.10, ph, fill=pcol, border=None, rounded=False, anim_group=pgrp)
        add_pill(s7, 0.78, cy + 0.14, 3.10, 0.32, ptag, psoft, pcol, pbdr, size=9.8, anim_group=pgrp)
        add_bullets(s7, 0.78, cy + 0.54, 6.00, ph - 0.60, pitems, size=13.2, accent=pcol, space_after=8, anim_group=pgrp)
        cy += ph + 0.22

    # Larger GRU visual
    add_card(s7, 7.18, 1.50, 5.65, 5.40, fill=WHITE, border=BORDER, border_pt=1.1, anim_group=2, anim_eff="ASCEND")
    add_text(s7, 7.40, 1.66, 5.20, 0.38, "Séquences temporelles → GRU", size=16.5, bold=True, color=NAVY, anim_group=2)
    p_gru = s7.shapes.add_picture(img_gru, Inches(7.28), Inches(2.14), width=Inches(5.45))
    tag_anim(p_gru, 2, "ASCEND")

    add_notes(s7, (
        "En préparation, j'applique trois règles : nettoyer et bloquer toute fuite (speed_mean, speed_weight et "
        "flow_mean_5min exclus), créer les variables cycliques (hour_sin, hour_cos, is_weekend) et les fenêtres "
        "12 h / 24 h ou lags, puis ajuster le StandardScaler uniquement sur le Train."
    ))

    # =========================================================================
    # SLIDE 9 — 02 PRÉPARER : LES 7 BLOCS TEMPORELS (GRAPHE XL!)
    # =========================================================================
    s8 = prs.slides.add_slide(blank)
    add_chrome_light(s8, "02 — Préparer", TEAL, TEAL_SOFT, TEAL_BDR,
                     "Les 7 blocs continus & Découpage chronologique",
                     "4 782 capteurs communs (83,62 %) — 0 fenêtre à cheval sur une coupure", 9)

    add_card(s8, 0.50, 1.46, 12.33, 3.24, fill=WHITE, border=BORDER, anim_group=1)
    pic_b = s8.shapes.add_picture(img_blocks, Inches(0.58), Inches(1.52), width=Inches(12.16))
    tag_anim(pic_b, 1, "WIPE")

    add_kpi(s8, 0.50, 4.86, 3.94, 1.24, "Entraînement · Blocs 0–4", "~1,52 M", "291 h continues · fit Scaler", COBALT, fill=COBALT_SOFT, border=COBALT_BDR, anim_group=2, val_size=26.5)
    add_kpi(s8, 4.70, 4.86, 3.94, 1.24, "Validation · Bloc 5", "~160 k", "29 h continues · early stopping", TEAL, fill=TEAL_SOFT, border=TEAL_BDR, anim_group=3, val_size=26.5)
    add_kpi(s8, 8.89, 4.86, 3.94, 1.24, "Test commun · Bloc 6", "~625 k", "113 h continues · benchmark", INDIGO, fill=INDIGO_SOFT, border=INDIGO_BDR, anim_group=4, val_size=26.5)

    add_card(s8, 0.50, 6.26, 12.33, 0.72, fill=NAVY, border=None, radius=0.14, anim_group=5)
    add_text(s8, 0.76, 6.32, 9.00, 0.60,
             "Esprit 80/20 en gardant des blocs intacts : ~73 % Train+Val et ~27 % Test final chronologique (block / run_id).",
             size=12.8, bold=True, color=WHITE, valign=MSO_ANCHOR.MIDDLE, anim_group=5)
    add_pill(s8, 9.88, 6.44, 1.44, 0.36, "~73 % Train+Val", DARK_CARD, COBALT_LIGHT, DARK_BDR, size=9.8, anim_group=5)
    add_pill(s8, 11.40, 6.44, 1.24, 0.36, "~27 % Test", DARK_CARD, TEAL_LIGHT, DARK_BDR, size=9.8, anim_group=5)

    add_notes(s8, (
        "J'ai reconstruit les 7 blocs continus sur les 4 782 capteurs communs (83,62 %). Aucune fenêtre ne franchit une "
        "coupure. Dans l'esprit du 80/20 en gardant des blocs entiers : Blocs 0 à 4 en entraînement (~1,52M), Bloc 5 en "
        "validation (~160k) et Bloc 6 en test commun (~625k)."
    ))

    # =========================================================================
    # SLIDE 10 — 03 ÉVALUER : NOTIONS CLÉS & MÉTRIQUES UTILISÉES
    # =========================================================================
    s9_not = prs.slides.add_slide(blank)
    add_chrome_light(s9_not, "03 — Évaluer · Notions clés", INDIGO, INDIGO_SOFT, INDIGO_BDR,
                     "Notions clés, architectures & métriques utilisées",
                     "Les concepts essentiels de Data Science et d’IA mobilisés dans mon projet", 10)

    notions_cols = [
        ("1. Données & Préparation", COBALT, COBALT_SOFT, COBALT_BDR, 1, [
            ("Paradoxe de Simpson :", "tendance inversée une fois l’heure contrôlée."),
            ("Data Leakage :", "fuite d’info contemporaine (flow_mean_5min)."),
            ("Fenêtre & Lags :", "historique 12 h / 24 h pour prédire H+1."),
            ("Sin/Cos & Scaler :", "heure cyclique et fit sur Train seul."),
        ]),
        ("2. Modèles d’IA", TEAL, TEAL_SOFT, TEAL_BDR, 2, [
            ("ML Tabulaire :", "Ridge, RandomForest, XGBoost, HistGB."),
            ("GRU & LSTM :", "réseaux récurrents (GRU plus léger)."),
            ("GNN (Graphes) :", "modélisation spatiale entre capteurs."),
            ("Ablation :", "mesurer l’apport réel de la pluie."),
        ]),
        ("3. Métriques", INDIGO, INDIGO_SOFT, INDIGO_BDR, 3, [
            ("MAE :", "erreur absolue moyenne (véh/h)."),
            ("RMSE :", "pénalise fort les grosses erreurs."),
            ("R² :", "variance expliquée (1 = parfait)."),
            ("sMAPE & F1 :", "erreur relative (%) et 3 régimes."),
        ]),
    ]

    for i, (ctitle, ccol, csoft, cbdr, grp, citems) in enumerate(notions_cols):
        lx = 0.50 + i * 4.21
        cw = 3.91
        add_card(s9_not, lx, 1.54, cw, 5.40, fill=WHITE, border=BORDER, border_pt=1.2, radius=0.06, anim_group=grp, anim_eff="ASCEND")
        add_card(s9_not, lx, 1.54, cw, 0.80, fill=csoft, border=None, rounded=False, anim_group=grp)
        add_card(s9_not, lx, 1.54, cw, 0.10, fill=ccol, border=None, rounded=False, anim_group=grp)
        add_text(s9_not, lx + 0.22, 1.78, cw - 0.44, 0.42, ctitle, size=17.0, bold=True, color=ccol, anim_group=grp)
        add_bullets(s9_not, lx + 0.22, 2.54, cw - 0.44, 4.25, citems, size=13.5, accent=ccol, space_after=16, anim_group=grp)

    add_notes(s9_not, (
        "Voici les notions clés utilisées : en préparation, le paradoxe de Simpson, la prévention du Data Leakage, les "
        "fenêtres glissantes et l'encodage cyclique ; côté IA, le Machine Learning tabulaire, GRU/LSTM, les GNN et "
        "l'étude d'ablation ; enfin les métriques MAE, RMSE, R², sMAPE et F1-score."
    ))

    # =========================================================================
    # SLIDE 11 — 03 ÉVALUER : BENCHMARK DES 10 MODÈLES (GRAPHE XL!)
    # =========================================================================
    s9 = prs.slides.add_slide(blank)
    add_chrome_light(s9, "03 — Évaluer", INDIGO, INDIGO_SOFT, INDIGO_BDR,
                     "Benchmark de mes 10 modèles sur le Bloc 6 (H+1)",
                     "Victoire nette de GRU & RandomForest, ablation pluie et décrochage des GNN", 11)

    # HUGE left bar chart
    add_card(s9, 0.50, 1.46, 6.52, 5.54, fill=WHITE, border=BORDER, anim_group=1)
    pic_bm = s9.shapes.add_picture(img_bench, Inches(0.58), Inches(1.66), width=Inches(6.36))
    tag_anim(pic_bm, 1, "WIPE")

    b_cols = [
        ("Modèle (Bloc 6)", 2.74, PP_ALIGN.LEFT),
        ("MAE", 0.94, PP_ALIGN.RIGHT),
        ("RMSE", 0.98, PP_ALIGN.RIGHT),
        ("R²", 0.97, PP_ALIGN.RIGHT),
    ]
    add_row_table_header(s9, 7.20, 1.46, 5.63, 0.40, b_cols, fill=NAVY)

    bench_rows = [
        ("GRU-12h (Sans pluie) ★", "356,93", "677,38", "0,9582", EMERALD_SOFT, EMERALD_BDR, True),
        ("GRU-24h (Avec pluie) ★", "329,18", "725,47", "0,9515", TEAL_SOFT, TEAL_BDR, True),
        ("RandomForest (250k)", "366,78", "696,36", "0,9558", WHITE, BORDER, False),
        ("GRU-12h (Avec pluie)", "387,56", "705,22", "0,9547", BG_SUBTLE, BORDER, False),
        ("LSTM-12h", "404,56", "761,01", "0,9473", WHITE, BORDER, False),
        ("Sklearn - Ridge", "469,78", "778,84", "0,9447", BG_SUBTLE, BORDER, False),
        ("XGBoost", "372,29", "796,00", "0,9423", WHITE, BORDER, False),
        ("HistGradientBoosting", "374,29", "801,76", "0,9415", BG_SUBTLE, BORDER, False),
        ("GNN_LSTM", "1 389,05", "2 410,92", "0,4955", CORAL_SOFT, CORAL_BDR, False),
        ("SpatialGNN", "1 485,87", "2 438,65", "0,4839", CORAL_SOFT, CORAL_BDR, False),
    ]

    bh = 0.35
    for idx, (mname, m_mae, m_rmse, m_r2, rbg, rbdr, is_top) in enumerate(bench_rows):
        ty = 1.92 + idx * (bh + 0.032)
        grp = 2 + (idx // 2)
        add_card(s9, 7.20, ty, 5.63, bh, fill=rbg, border=rbdr, border_pt=0.75, radius=0.12, anim_group=grp)
        x = 7.20
        is_gnn = idx >= 8
        add_text(s9, x + 0.06, ty + 0.01, 2.66, 0.33, mname, size=10.8, bold=(is_top or idx == 2 or is_gnn),
                 color=CORAL if is_gnn else NAVY, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 2.74
        add_text(s9, x, ty + 0.01, 0.88, 0.33, m_mae, size=10.6, bold=(idx == 1),
                 color=TEAL if idx == 1 else (CORAL if is_gnn else BODY), align=PP_ALIGN.RIGHT, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 0.94
        add_text(s9, x, ty + 0.01, 0.92, 0.33, m_rmse, size=10.6, bold=(idx == 0),
                 color=EMERALD if idx == 0 else (CORAL if is_gnn else BODY), align=PP_ALIGN.RIGHT, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 0.98
        add_text(s9, x, ty + 0.01, 0.88, 0.33, m_r2, size=10.8, bold=(idx == 0 or is_gnn),
                 color=EMERALD if idx == 0 else (CORAL if is_gnn else BODY), align=PP_ALIGN.RIGHT, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)

    add_card(s9, 7.20, 5.82, 5.63, 1.18, fill=NAVY, border=None, radius=0.08, anim_group=7)
    add_text(s9, 7.40, 5.90, 5.25, 0.28, "ABLATION PLUIE & 12 h vs 24 h", size=10.2, bold=True, color=EMERALD_BRIGHT, anim_group=7)
    add_text(s9, 7.40, 6.20, 5.25, 0.72,
             "• GRU-12h Sans pluie ★ (R² 0,9582) bat Avec pluie (0,9547).\n• GRU-24h ★ obtient le meilleur MAE (329,18) ; RF = 0,9558.",
             size=11.0, bold=True, color=WHITE, anim_group=7)

    add_notes(s9, (
        "Sur le Bloc 6, GRU-12h Sans pluie décroche le meilleur R² (0,9582) et le meilleur RMSE (677,38). GRU-24h "
        "obtient le meilleur MAE (329,18), RandomForest reste très solide (R² 0,9558), tandis que les deux GNN "
        "décrochent sous 0,50 de R²."
    ))

    # =========================================================================
    # SLIDE 12 — 03 ÉVALUER : MULTI-HORIZON & NIVEAUX DE TRAFIC (GRAPHES XL!)
    # =========================================================================
    s10 = prs.slides.add_slide(blank)
    add_chrome_light(s10, "03 — Évaluer", INDIGO, INDIGO_SOFT, INDIGO_BDR,
                     "Multi-horizon, Niveaux de trafic & Limites",
                     "Tenue à H+3 / H+6, précision sur les pics et limites de mes modèles graphes", 12)

    # HUGE Dual Charts (6.06" x 3.92" each!)
    add_card(s10, 0.50, 1.46, 6.06, 3.94, fill=WHITE, border=BORDER, anim_group=1)
    p4a = s10.shapes.add_picture(img_multi_h, Inches(0.58), Inches(1.52), width=Inches(5.90))
    tag_anim(p4a, 1, "ASCEND")

    add_card(s10, 6.77, 1.46, 6.06, 3.94, fill=WHITE, border=BORDER, anim_group=2)
    p4b = s10.shapes.add_picture(img_levels, Inches(6.85), Inches(1.52), width=Inches(5.90))
    tag_anim(p4b, 2, "ASCEND")

    add_card(s10, 0.50, 5.56, 6.06, 1.44, fill=CORAL_SOFT, border=CORAL_BDR, border_pt=1.1, anim_group=3)
    add_text(s10, 0.72, 5.66, 5.64, 0.34, "Limites des GNN (R² ~0,48–0,49)", size=14.5, bold=True, color=CORAL, anim_group=3)
    add_text(s10, 0.72, 6.04, 5.64, 0.88,
             "• Absence de carte routière réelle entre capteurs.\n• Seulement 292 snapshots complets en train (vs ~1,52M séquences GRU).",
             size=12.2, color=NAVY, anim_group=3)

    add_card(s10, 6.77, 5.56, 6.06, 1.44, fill=INDIGO_SOFT, border=INDIGO_BDR, border_pt=1.1, anim_group=4)
    add_text(s10, 6.99, 5.66, 5.64, 0.34, "Horizons & Tranches de trafic", size=14.5, bold=True, color=INDIGO, anim_group=4)
    add_text(s10, 6.99, 6.04, 5.64, 0.88,
             "• Dégradation logique : H+1 (0,8617) → H+3 (0,7890) → H+6 (0,7366).\n• Pics très bien captés : sMAPE 13,25 % sur fort trafic (≥ 4 220).",
             size=12.2, color=NAVY, anim_group=4)

    add_notes(s10, (
        "En multi-horizon, la précision décroît logiquement de H+1 (R² 0,8617, MAE 614,18) à H+3 (0,7890) et H+6 "
        "(0,7366). Par niveau de trafic, les forts pics sont très bien prédits (sMAPE 13,25 %), alors que le faible "
        "trafic nocturne amplifie le sMAPE (143,06 %). Enfin, les GNN échouent faute de carte routière réelle et "
        "avec seulement 292 snapshots."
    ))

    # =========================================================================
    # SLIDE 13 — 03 ÉVALUER : MATRICE DE CONFUSION (HEATMAP XL & CHIFFRES XL!)
    # =========================================================================
    s11_cm = prs.slides.add_slide(blank)
    add_chrome_light(s11_cm, "03 — Évaluer · Classification", INDIGO, INDIGO_SOFT, INDIGO_BDR,
                     "Matrice de confusion par niveau de trafic (Bloc 6)",
                     "Discrétisation des prédictions GRU en 3 régimes sur l’échantillon de test (n = 1 152)", 13)

    # HUGE Confusion Matrix (7.48" x 5.50"!)
    add_card(s11_cm, 0.50, 1.46, 7.48, 5.54, fill=WHITE, border=BORDER, anim_group=1)
    pic_cm = s11_cm.shapes.add_picture(img_cm, Inches(0.60), Inches(1.56), width=Inches(7.28))
    tag_anim(pic_cm, 1, "ASCEND")

    acc_str = f"{cm_acc:.2f} %".replace(".", ",")
    ok_cnt = int(np.trace(cm_arr))
    tot_cnt = int(cm_arr.sum())
    extreme_err = int(cm_arr[0, 2] + cm_arr[2, 0])

    add_kpi(s11_cm, 8.16, 1.46, 2.26, 1.24, "Accuracy", acc_str, f"{ok_cnt} / {tot_cnt}", EMERALD, fill=EMERALD_SOFT, border=EMERALD_BDR, anim_group=2, val_size=26.5)
    add_kpi(s11_cm, 10.56, 1.46, 2.27, 1.24, "Err. extrêmes", f"{extreme_err}", "0 Faible ↔ Élevé", COBALT, fill=COBALT_SOFT, border=COBALT_BDR, anim_group=2, val_size=26.5)

    cm_cols = [
        ("Classe", 1.18, PP_ALIGN.LEFT),
        ("Eff.", 0.72, PP_ALIGN.RIGHT),
        ("Préc.", 0.92, PP_ALIGN.RIGHT),
        ("Rappel", 0.94, PP_ALIGN.RIGHT),
        ("F1", 0.91, PP_ALIGN.RIGHT),
    ]
    add_row_table_header(s11_cm, 8.16, 2.88, 4.67, 0.42, cm_cols, fill=NAVY)
    cls_styles = [(COBALT_SOFT, COBALT_BDR, COBALT), (TEAL_SOFT, TEAL_BDR, TEAL), (INDIGO_SOFT, INDIGO_BDR, INDIGO)]
    for i, (lbl, sup, prec, rec, f1) in enumerate(cm_metrics):
        ty = 3.36 + i * 0.50
        rbg, rbdr, rcol = cls_styles[i]
        grp = 3 + i
        add_card(s11_cm, 8.16, ty, 4.67, 0.44, fill=rbg, border=rbdr, border_pt=0.9, radius=0.12, anim_group=grp)
        x = 8.16
        add_text(s11_cm, x + 0.08, ty + 0.03, 1.10, 0.38, lbl, size=12.0, bold=True, color=rcol, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 1.18
        add_text(s11_cm, x, ty + 0.03, 0.66, 0.38, f"{sup}", size=11.8, bold=True, color=NAVY, align=PP_ALIGN.RIGHT, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 0.72
        add_text(s11_cm, x, ty + 0.03, 0.86, 0.38, f"{prec:.1f}%".replace(".", ","), size=11.5, color=BODY, align=PP_ALIGN.RIGHT, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 0.92
        add_text(s11_cm, x, ty + 0.03, 0.88, 0.38, f"{rec:.1f}%".replace(".", ","), size=11.5, color=BODY, align=PP_ALIGN.RIGHT, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)
        x += 0.94
        add_text(s11_cm, x, ty + 0.03, 0.84, 0.38, f"{f1:.1f}%".replace(".", ","), size=12.0, bold=True, color=rcol, align=PP_ALIGN.RIGHT, valign=MSO_ANCHOR.MIDDLE, anim_group=grp)

    add_card(s11_cm, 8.16, 4.98, 4.67, 2.02, fill=NAVY, border=None, radius=0.07, anim_group=6)
    add_text(s11_cm, 8.38, 5.12, 4.24, 0.30, "LECTURE OPÉRATIONNELLE", size=10.2, bold=True, color=EMERALD_BRIGHT, anim_group=6)
    add_bullets(s11_cm, 8.38, 5.48, 4.24, 1.44, [
        ("Diagonale forte :", "96,9 % Faible, 93,9 % Moyen, 75,0 % Élevé."),
        ("Zéro erreur critique :", "aucune confusion Faible ↔ Élevé."),
    ], size=12.2, accent=EMERALD_BRIGHT, lead_color=WHITE, body_color=MUTED_ON_DARK, space_after=8, anim_group=6)

    add_notes(s11_cm, (
        "En discrétisant les prédictions de mon modèle GRU en 3 régimes (Faible, Moyen, Élevé) sur les 1 152 "
        "observations de test du Bloc 6, j'obtiens 95,31 % d'accuracy globale et 0 erreur extrême entre Faible et "
        "Élevé : les rares écarts restent uniquement entre classes adjacentes."
    ))

    # =========================================================================
    # SLIDE 14 — 03 ÉVALUER : IMPACT CONCRET & BÉNÉFICES POUR LONDRES
    # =========================================================================
    s11_imp = prs.slides.add_slide(blank)
    add_chrome_light(s11_imp, "03 — Évaluer · Impact Ville", EMERALD, EMERALD_SOFT, EMERALD_BDR,
                     "Impact concret & Bénéfices pour Londres",
                     "Transformer une prédiction précise en valeur directe pour la ville et ses usagers", 14)

    impact_cards = [
        ("Gain de temps & Fluidité", "H+1 : R² = 0,9582  •  H+3",
         "Anticiper les congestions à H+1 et H+3 pour adapter les feux et conseiller des itinéraires alternatifs.",
         impact_icons["fluidity"], COBALT, COBALT_SOFT, COBALT_BDR, 1),
        ("Sécurité sous la pluie", "-6,49 % à 16h  •  -6,74 % à 21h",
         "Croiser trafic et météo pour activer les alertes chaussée glissante et prépositionner les secours.",
         impact_icons["safety"], TEAL, TEAL_SOFT, TEAL_BDR, 2),
        ("Réduction des émissions", "Moins de bouchons  •  -CO₂",
         "Limiter les arrêts-redémarrages pour réduire la consommation de carburant et l’empreinte carbone.",
         impact_icons["eco"], EMERALD, EMERALD_SOFT, EMERALD_BDR, 3),
        ("Pilotage des axes critiques", "≥ 4 220 véh/h  •  sMAPE 13,25 %",
         "Cibler en priorité les capteurs les plus chargés pour optimiser l’entretien et la gestion du réseau.",
         impact_icons["axes"], INDIGO, INDIGO_SOFT, INDIGO_BDR, 4),
    ]

    for idx, (ctitle, cbadge, cdesc, cicon, ccol, csoft, cbdr, grp) in enumerate(impact_cards):
        row = idx // 2
        col_i = idx % 2
        lx = 0.50 + col_i * 6.29
        ty = 1.54 + row * 2.74
        cw, ch = 6.04, 2.52

        add_card(s11_imp, lx, ty, cw, ch, fill=WHITE, border=BORDER, border_pt=1.2, radius=0.06, anim_group=grp, anim_eff="ASCEND")
        add_card(s11_imp, lx, ty, cw, 0.10, fill=ccol, border=None, rounded=False, anim_group=grp)

        ic = s11_imp.shapes.add_picture(cicon, Inches(lx + 0.24), Inches(ty + 0.36), width=Inches(0.90))
        tag_anim(ic, grp, "ASCEND")

        add_text(s11_imp, lx + 1.32, ty + 0.28, cw - 1.52, 0.44, ctitle, size=17.5, bold=True, color=NAVY, anim_group=grp)
        add_pill(s11_imp, lx + 1.32, ty + 0.78, 3.25, 0.34, cbadge, csoft, ccol, cbdr, size=10.2, anim_group=grp)
        add_text(s11_imp, lx + 1.32, ty + 1.24, cw - 1.54, 1.15, cdesc, size=13.2, color=BODY, anim_group=grp)

    add_notes(s11_imp, (
        "Au-delà des métriques comme le R² ou le RMSE, mon modèle a un impact concret : en anticipant les pics de "
        "circulation une à trois heures à l'avance, il aide les gestionnaires de trafic à fluidifier les axes chargés "
        "pour faire gagner du temps aux usagers, réduire la pollution liée aux bouchons, et renforcer la sécurité "
        "routière lors des épisodes de pluie."
    ))

    # =========================================================================
    # SLIDE 15 — CONCLUSION & PERSPECTIVES
    # =========================================================================
    s11 = prs.slides.add_slide(blank)
    add_chrome_light(s11, "03 — Évaluer · Conclusion", INDIGO, INDIGO_SOFT, INDIGO_BDR,
                     "Conclusion : modèle retenu & perspectives",
                     "Synthèse de mes 3 étapes et pistes d’amélioration", 15)

    recap = [
        ("01 Comprendre", COBALT, COBALT_SOFT, COBALT_BDR, "Paradoxe de Simpson déjoué",
         "+10,80 % brut dû au biais horaire ; à heure égale, légère baisse en journée (-6,49 % à 16h)."),
        ("02 Préparer", TEAL, TEAL_SOFT, TEAL_BDR, "Protocole sans fuite",
         "Exclusions strictes, StandardScaler sur Train seul, 7 blocs continus et 4 782 capteurs."),
        ("03 Évaluer", INDIGO, INDIGO_SOFT, INDIGO_BDR, "Victoire nette du GRU",
         "GRU-12h Sans pluie : R² 0,9582, RMSE 677,38 ; 95,31 % d’accuracy par niveau de trafic."),
    ]
    for i, (tag, col, soft, bdr, head, desc) in enumerate(recap):
        lx = 0.50 + i * 4.21
        add_card(s11, lx, 1.50, 3.91, 1.92, fill=WHITE, border=BORDER, border_pt=1.1, anim_group=1)
        add_card(s11, lx, 1.50, 3.91, 0.08, fill=col, border=None, rounded=False, anim_group=1)
        add_pill(s11, lx + 0.18, 1.68, 1.65, 0.30, tag.upper(), soft, col, bdr, size=9.2, anim_group=1)
        add_text(s11, lx + 0.18, 2.06, 3.55, 0.36, head, size=15.0, bold=True, color=NAVY, anim_group=1)
        add_text(s11, lx + 0.18, 2.46, 3.55, 0.88, desc, size=12.0, color=BODY, anim_group=1)

    add_card(s11, 0.50, 3.64, 6.06, 3.32, fill=NAVY, border=None, radius=0.06, anim_group=2)
    add_pill(s11, 0.76, 3.84, 2.40, 0.32, "MODÈLE FINAL RETENU", RGBColor(6, 78, 59), RGBColor(110, 231, 183), EMERALD_BRIGHT, size=9.6, anim_group=2)
    add_text(s11, 0.76, 4.28, 5.54, 0.42, "Pourquoi je retiens le GRU ?", size=18.0, bold=True, color=WHITE, anim_group=2)
    add_bullets(s11, 0.76, 4.82, 5.54, 2.00, [
        ("GRU-12h (Sans pluie) :", "meilleur R² (0,9582) et RMSE (677,38), léger et robuste."),
        ("Option GRU-24h :", "meilleur MAE (329,18) si on privilégie l’erreur absolue."),
    ], size=13.6, accent=EMERALD_BRIGHT, lead_color=WHITE, body_color=MUTED_ON_DARK, space_after=15, anim_group=2)

    add_card(s11, 6.77, 3.64, 6.06, 3.32, fill=WHITE, border=BORDER, border_pt=1.2, anim_group=3)
    add_card(s11, 6.77, 3.64, 6.06, 0.09, fill=INDIGO, border=None, rounded=False, anim_group=3)
    add_pill(s11, 7.03, 3.86, 2.65, 0.32, "PERSPECTIVES D’ÉVOLUTION", INDIGO_SOFT, INDIGO, INDIGO_BDR, size=9.6, anim_group=3)
    add_text(s11, 7.03, 4.30, 5.54, 0.42, "Comment aller plus loin ?", size=18.0, bold=True, color=NAVY, anim_group=3)
    add_bullets(s11, 7.03, 4.84, 5.54, 2.00, [
        ("Graphe OpenStreetMap :", "exploiter la vraie topologie des routes pour les GNN."),
        ("Faibles débits & contexte :", "perte log1p, jours fériés et prévisions météo futures."),
    ], size=13.6, accent=INDIGO, space_after=15, anim_group=3)

    add_notes(s11, (
        "Pour conclure mon projet individuel : j'ai déjoué le paradoxe de Simpson sur la pluie, garanti zéro fuite "
        "temporelle sur 7 blocs continus, et retenu l'architecture GRU-12h Sans pluie pour son meilleur compromis R² "
        "(0,9582) et RMSE (677,38). À l'avenir, un vrai graphe routier OpenStreetMap et l'ajout des événements urbains "
        "permettraient d'aller encore plus loin."
    ))

    # =========================================================================
    # SLIDE 16 — MERCI POUR VOTRE ATTENTION (PREMIUM MIDNIGHT NAVY CLOSING)
    # =========================================================================
    s12 = prs.slides.add_slide(blank)
    set_slide_gradient_bg(s12, "0B1120", "131F38", angle=1800000)

    add_card(s12, 0, 0, 5.20, 0.10, fill=COBALT_LIGHT, border=None, rounded=False)
    add_card(s12, 5.20, 0, 4.60, 0.10, fill=EMERALD_BRIGHT, border=None, rounded=False)
    add_card(s12, 9.80, 0, 3.533, 0.10, fill=TEAL_LIGHT, border=None, rounded=False)

    add_card(s12, 1.45, 1.38, 10.43, 4.74, fill=DARK_CARD, border=DARK_BDR, border_pt=1.4, radius=0.06, anim_group=1, anim_eff="ASCEND")
    add_card(s12, 5.95, 1.94, 1.43, 0.065, fill=EMERALD_BRIGHT, border=None, rounded=False, anim_group=1)

    add_text(s12, 1.85, 2.26, 9.63, 1.15,
             "Merci pour votre attention",
             size=44.0, bold=True, color=WHITE, align=PP_ALIGN.CENTER, anim_group=1, anim_eff="ASCEND")

    add_text(s12, 2.25, 3.50, 8.83, 0.58,
             "Je suis à votre disposition pour répondre à vos questions.",
             size=19.0, italic=True, color=MUTED_ON_DARK, align=PP_ALIGN.CENTER, anim_group=2)

    add_card(s12, 4.66, 4.36, 4.00, 0.015, fill=DARK_BDR, border=None, rounded=False, anim_group=2)

    add_text(s12, 2.25, 4.62, 8.83, 0.54,
             "Mohamed Zied Jabeur",
             size=22.5, bold=True, color=TEAL_LIGHT, align=PP_ALIGN.CENTER, anim_group=3)
    add_text(s12, 2.25, 5.20, 8.83, 0.42,
             "Prévision du trafic routier à Londres & Analyse de l’impact des précipitations",
             size=13.0, color=MUTED_ON_DARK, align=PP_ALIGN.CENTER, anim_group=3)

    add_text(s12, 11.40, 6.90, 1.43, 0.30, "16 / 16", size=10.5, bold=True, color=MUTED_ON_DARK, align=PP_ALIGN.RIGHT, anim_group=3)

    add_notes(s12, (
        "Merci beaucoup pour votre attention. Je suis maintenant à votre entière disposition pour répondre à vos "
        "questions sur ma démarche, mes données ou mes modèles."
    ))

    global OUTPUT_PPTX
    saved = False
    for cand in CANDIDATE_PPTX:
        try:
            prs.save(cand)
            OUTPUT_PPTX = cand
            saved = True
            break
        except PermissionError:
            print(f"[INFO] {os.path.basename(cand)} est ouvert dans PowerPoint, tentative suivante...")
    if not saved:
        raise PermissionError("Tous les fichiers PPTX cibles sont actuellement verrouillés par PowerPoint.")
    print(f"[OK] Base PPTX sauvegardé : {OUTPUT_PPTX}")


# ===========================================================================
# 4. APPLICATION DES TRANSITIONS & ANIMATIONS NATIVES POWERPOINT (COM)
# ===========================================================================
def apply_native_powerpoint_animations(export_png_dir=None):
    if sys.platform != "win32":
        print("[INFO] Hors Windows : animations PowerPoint COM ignorées.")
        return False

    export_line = ""
    if export_png_dir:
        os.makedirs(export_png_dir, exist_ok=True)
        export_line = f'$slide.Export((Join-Path "{export_png_dir}" ("slide_{{0:D2}}.png" -f $i)), "PNG", 1600, 900)'

    ps_script = f'''
$ErrorActionPreference = "Stop"
$pptxPath = "{OUTPUT_PPTX}"
$msoFalse = 0
$msoTrue = -1
$ppEffectFadeSmoothly = 3849
$ppEffectPushLeft = 3844
$msoAnimEffectFade = 10
$msoAnimEffectWipe = 22
$msoAnimEffectAscend = 39
$msoAnimDirectionRight = 4
$msoAnimateLevelNone = 0
$msoAnimTriggerWithPrevious = 2

$ppt = $null
$pres = $null
$hadExistingPresentations = $false
try {{
    $ppt = New-Object -ComObject PowerPoint.Application
    $hadExistingPresentations = ($ppt.Presentations.Count -gt 0)
    $pres = $ppt.Presentations.Open($pptxPath, $msoFalse, $msoFalse, $msoFalse)
    $total = $pres.Slides.Count
    Write-Output "PowerPoint COM ouvert : $total diapositives."

    for ($i = 1; $i -le $total; $i++) {{
        $slide = $pres.Slides.Item($i)

        $tr = $slide.SlideShowTransition
        if ($i -in @(1, 2, 3, 8, 10, 16)) {{
            $tr.EntryEffect = $ppEffectFadeSmoothly
            $tr.Duration = 0.55
        }} else {{
            $tr.EntryEffect = $ppEffectPushLeft
            $tr.Duration = 0.48
        }}
        $tr.AdvanceOnClick = $msoTrue

        $seq = $slide.TimeLine.MainSequence
        while ($seq.Count -gt 0) {{ $seq.Item(1).Delete() }}

        $grouped = @{{}}
        foreach ($sh in $slide.Shapes) {{
            if ($sh.Name -match "^ANIM_G(\\d+)_([A-Z]+)_") {{
                $g = [int]$matches[1]
                $effKind = $matches[2]
                if (-not $grouped.ContainsKey($g)) {{
                    $grouped[$g] = New-Object System.Collections.ArrayList
                }}
                [void]$grouped[$g].Add(@{{ Shape = $sh; Kind = $effKind }})
            }}
        }}

        $sorted = $grouped.Keys | Sort-Object
        $stepIdx = 0
        $count = 0
        $stepGap = if ($sorted.Count -ge 7) {{ 0.08 }} else {{ 0.16 }}

        foreach ($g in $sorted) {{
            $delay = [Math]::Round(0.05 + ($stepIdx * $stepGap), 2)
            foreach ($entry in $grouped[$g]) {{
                $sh = $entry.Shape
                $kind = $entry.Kind
                $effCode = $msoAnimEffectFade
                if ($kind -eq "ASCEND") {{ $effCode = $msoAnimEffectAscend }}
                elseif ($kind -eq "WIPE") {{ $effCode = $msoAnimEffectWipe }}

                $eff = $seq.AddEffect($sh, $effCode, $msoAnimateLevelNone, $msoAnimTriggerWithPrevious)
                if ($kind -eq "WIPE") {{
                    try {{ $eff.EffectParameters.Direction = $msoAnimDirectionRight }} catch {{}}
                    $eff.Timing.Duration = [single]0.62
                }} else {{
                    $eff.Timing.Duration = [single]0.38
                }}
                $eff.Timing.TriggerDelayTime = [single]$delay
                $count++
            }}
            $stepIdx++
        }}

        Write-Output "Slide $i : transition + $count objets animés ($($sorted.Count) étapes)."
        {export_line}
    }}

    $pres.Save()
    Write-Output "[OK] Transitions et animations natives enregistrées dans $pptxPath"
}}
finally {{
    if ($pres -ne $null) {{ $pres.Close(); [System.Runtime.Interopservices.Marshal]::ReleaseComObject($pres) | Out-Null }}
    if ($ppt -ne $null) {{
        if (-not $hadExistingPresentations) {{ $ppt.Quit() }}
        [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ppt) | Out-Null
    }}
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}}
'''
    with tempfile.NamedTemporaryFile("w", suffix=".ps1", delete=False, encoding="utf-8-sig") as tf:
        tf.write(ps_script)
        ps_file = tf.name

    try:
        res = subprocess.run(
            ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ps_file],
            capture_output=True, text=True, check=False
        )
        print(res.stdout)
        if res.returncode != 0:
            print("[WARN] PowerPoint COM stderr:", res.stderr)
            return False
        return True
    finally:
        if os.path.exists(ps_file):
            os.remove(ps_file)


if __name__ == "__main__":
    export_dir = sys.argv[1] if len(sys.argv) > 1 else None
    build_presentation()
    apply_native_powerpoint_animations(export_png_dir=export_dir)
