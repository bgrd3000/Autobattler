"""Kampfbilder derselben Schlacht je Nebel-Modus untereinander (aus tools/armee.js mit SHOT=...).
Aufruf: python3 tools/armee_bild.py shot.json ausgabe_praefix   → je Schlacht eine PNG"""
import json, sys, math
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon

shots, pre = json.load(open(sys.argv[1])), sys.argv[2]
NAME = {"fog": "Nebel wie im Spiel", "touch": "Nebel fällt beim\nersten Treffer", "open": "ohne Nebel"}
FN = {"ba": "Barbaren", "de": "Dunkelelfen", "he": "Hochelfen", "or": "Orks", "zw": "Zwerge"}
for si, shot in enumerate(shots):
    snaps = [(k, v["frames"]) for k, v in shot["modes"].items()]
    TIMES = [3, 12, 22, 35, 55]
    fig, axs = plt.subplots(len(snaps), len(TIMES), figsize=(3.0 * len(TIMES), 3.9 * len(snaps)), squeeze=False)
    for r, (mode, frames) in enumerate(snaps):
        for c, t in enumerate(TIMES):
            ax = axs[r][c]
            f = min(frames, key=lambda fr: abs(fr["t"] - t))
            for o in f["us"]:
                if o["k"]:
                    ax.plot(o["x"], o["y"], marker="*", ms=9, color="#7a1d1d" if o["s"] == 0 else "#1d3f7a")
                    continue
                w, d, a = max(o["w"], 1.5), max(o["d"], 1.0), o["fa"]
                ux, uy = math.cos(a), math.sin(a)
                px, py = -uy, ux
                pts = [(o["x"] + sx * px * w / 2 + sy * ux * d / 2, o["y"] + sx * py * w / 2 + sy * uy * d / 2)
                       for sx, sy in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
                col = "#b33a3a" if o["s"] == 0 else "#3a64b3"
                ax.add_patch(Polygon(pts, closed=True, fc=col if not o["f"] else "none", ec=col, lw=0.8,
                                     alpha=0.9, hatch="////" if o["f"] else None))
                ax.plot([o["x"], o["x"] + ux * (d / 2 + 2)], [o["y"], o["y"] + uy * (d / 2 + 2)], color="black", lw=0.6)
            ax.set_xlim(0, 120); ax.set_ylim(150, 0); ax.set_aspect("equal")
            ax.set_xticks([]); ax.set_yticks([])
            if r == 0:
                ax.set_title(f"{t} s", fontsize=10)
            if c == 0:
                m = shot["modes"][mode]["m"]
                ax.set_ylabel(f"{NAME.get(mode, mode)}\n({'rot' if m['out']=='win' else 'blau'} siegt, {m['dur']:.0f} s)", fontsize=9)
    a0, a1 = shot["ai"]
    fig.suptitle(f"Dieselbe Schlacht, Runde {shot['round']}: {FN[a0]} (rot, unten) gegen {FN[a1]} (blau, oben) – KI gegen KI; Strich = Blickrichtung, schraffiert = flieht, Stern = Lager", fontsize=10)
    fig.tight_layout(rect=(0, 0, 1, 0.97))
    fig.savefig(f"{pre}_{si + 1}.png", dpi=100)
    plt.close(fig)
