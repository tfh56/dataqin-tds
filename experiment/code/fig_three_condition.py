# -*- coding: utf-8 -*-
"""Bar chart of M1 exact match across the three conditions, per domain.

    python3 fig_three_condition.py --summary results/summary.csv \
        --out results/fig_three_condition_M1.png
"""

import argparse
import csv

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

DOMAINS = ("transfers", "orders", "logistics", "overall")
CONDS = ("T", "TyU", "C")
LABEL = {"T": "CSV-token", "TyU": "typed, no constraints", "C": "granular capsule"}
COLOR = {"T": "#8c8c8c", "TyU": "#4c72b0", "C": "#c44e52"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--summary", default="results/summary.csv")
    ap.add_argument("--out", default="results/fig_three_condition_M1.png")
    a = ap.parse_args()
    rows = {}
    with open(a.summary, "r", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            rows[(r["condition"], r["domain"])] = r
    x = np.arange(len(DOMAINS))
    w = 0.26
    fig, ax = plt.subplots(figsize=(7.2, 3.6), dpi=300)
    for i, c in enumerate(CONDS):
        vals = [100 * float(rows[(c, d)]["m1"]) if (c, d) in rows else 0 for d in DOMAINS]
        ax.bar(x + (i - 1) * w, vals, w, label=LABEL[c], color=COLOR[c],
               edgecolor="black", linewidth=0.4)
    ax.set_ylabel("M1 field exact match (%)", fontsize=8)
    ax.set_xticks(x)
    ax.set_xticklabels([d.capitalize() for d in DOMAINS], fontsize=8)
    ax.tick_params(labelsize=7)
    ax.legend(fontsize=7, frameon=False, ncol=3)
    ax.set_ylim(0, 100)
    ax.spines[["top", "right"]].set_visible(False)
    fig.tight_layout()
    fig.savefig(a.out)
    print("written %s" % a.out)


if __name__ == "__main__":
    main()
