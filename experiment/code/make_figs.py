# -*- coding: utf-8 -*-
"""Vector illustrations for the manuscript (Figs. 1-4).

Outputs, per figure, into ./figs/ :  <name>.svg (vector source), <name>.pdf
(vector, for typesetting) and <name>.png (>=300 dpi preview / docx embed).

Numbers in Figs. 2 and 4 are taken strictly from the manuscript tables:
  Table 1 -> M1 / M2 per domain (token vs granular)
  Table 2 -> pooled tokens per record (input + output)
  Table 3 -> three-condition exact match per domain (T / TyU / C)
"""

import os
import subprocess

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = HERE  # figs/ is both source and deliverable folder

plt.rcParams.update({
    "font.family": "DejaVu Sans",
    "font.size": 8,
    "svg.fonttype": "none",       # keep text as real text in SVG
    "pdf.fonttype": 42,           # embed Type-42 (TrueType) fonts
    "axes.linewidth": 0.6,
})

# ---------------------------------------------------------------- palette
C_TOKEN = "#8c8c8c"
C_GRAN = "#c44e52"
C_T = "#8c8c8c"
C_TYU = "#4c72b0"
C_C = "#c44e52"
GREY = "#5b6a76"


def save(fig, name):
    for ext in ("svg", "pdf", "png"):
        fig.savefig(os.path.join(OUT, "%s.%s" % (name, ext)))
    print("saved %s (.svg/.pdf/.png)" % name)


# ================================================================ Figure 1
def fig1():
    svg = '''<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="620" viewBox="0 0 1600 620" font-family="Liberation Sans, DejaVu Sans, Helvetica, Arial, sans-serif">
<rect x="0" y="0" width="1600" height="620" fill="#ffffff"/>

<!-- panel (a) -->
<rect x="24" y="20" width="752" height="580" rx="12" fill="#f5f7f9" stroke="#d0d8de" stroke-width="1.4"/>
<text x="48" y="62" font-size="30" font-weight="bold" fill="#17324d">(a) Token serialization</text>
<rect x="48" y="86" width="704" height="250" rx="8" fill="#ffffff" stroke="#c3ccd3" stroke-width="1.2"/>
<text x="70" y="128" font-size="25" font-weight="bold" fill="#5b6a76">CSV header + row</text>
<text x="70" y="170" font-size="24" fill="#33465a">type, amount, nameOrig, oldOrg, newOrg,</text>
<text x="70" y="202" font-size="24" fill="#33465a">nameDest, oldD, newD, isFraud</text>
<text x="70" y="248" font-size="24" fill="#77848f">TRANSFER, 9839.64, C1231006815,</text>
<text x="70" y="280" font-size="24" fill="#77848f">170136.0, 160296.36, M1979787155,</text>
<text x="70" y="312" font-size="24" fill="#77848f">0.0, 0.0, 0</text>
<line x1="48" y1="352" x2="752" y2="352" stroke="#d0d8de" stroke-width="1"/>
<text x="70" y="398" font-size="23" fill="#8a3b3b">&#9679; semantic boundaries lost</text>
<text x="70" y="432" font-size="23" fill="#8a3b3b">&#9679; constraints implicit</text>
<text x="70" y="466" font-size="23" fill="#8a3b3b">&#9679; units absent</text>
<text x="70" y="516" font-size="24" font-weight="bold" fill="#5b6a76">190 tokens</text>

<!-- panel (b) -->
<rect x="824" y="20" width="752" height="580" rx="12" fill="#f5f7f9" stroke="#d0d8de" stroke-width="1.4"/>
<text x="848" y="62" font-size="30" font-weight="bold" fill="#17324d">(b) Granular semantic capsule</text>
<rect x="848" y="86" width="704" height="330" rx="8" fill="#eaf5f2" stroke="#7fb9a5" stroke-width="1.2"/>
<text x="870" y="128" font-size="25" font-weight="bold" fill="#1d6b52">GRANULE TransferEvent#k (schema v1.2)</text>
<text x="870" y="172" font-size="23" fill="#28564a">type: enum{PAYMENT|TRANSFER|CASH_OUT} = TRANSFER</text>
<text x="870" y="208" font-size="23" fill="#28564a">amount: decimal(currency=local) = 9839.64</text>
<text x="870" y="244" font-size="23" fill="#28564a">balance_check: newOrig = oldOrg &#8722; amount</text>
<text x="870" y="280" font-size="23" fill="#28564a">fraud_flag: boolean = false</text>
<text x="870" y="316" font-size="23" fill="#28564a">provenance: paysim#row12&#183;ts=step1</text>
<text x="870" y="366" font-size="23" fill="#1d6b52">170136.0 &#8594; 160296.36  &#10003;</text>
<line x1="848" y1="432" x2="1552" y2="432" stroke="#9fc9b8" stroke-width="1"/>
<text x="870" y="472" font-size="23" fill="#1d6b52">&#9679; typed fields  &#9679; explicit constraint</text>
<text x="870" y="506" font-size="23" fill="#1d6b52">&#9679; units  &#9679; provenance</text>
<text x="870" y="556" font-size="24" font-weight="bold" fill="#1d6b52">&#8594; verifiable answer</text>
</svg>'''
    with open(os.path.join(OUT, "fig1.svg"), "w", encoding="utf-8") as fh:
        fh.write(svg)
    subprocess.run(["rsvg-convert", "-w", "2200", "-o", os.path.join(OUT, "fig1.png"),
                    os.path.join(OUT, "fig1.svg")], check=True)
    subprocess.run(["rsvg-convert", "-f", "pdf", "-o", os.path.join(OUT, "fig1.pdf"),
                    os.path.join(OUT, "fig1.svg")], check=True)
    print("saved fig1 (.svg/.pdf/.png)")


# ================================================================ Figure 3
def fig3():
    svg = '''<svg xmlns="http://www.w3.org/2000/svg" width="1700" height="470" viewBox="0 0 1700 470" font-family="Liberation Sans, DejaVu Sans, Helvetica, Arial, sans-serif">
<rect x="0" y="0" width="1700" height="470" fill="#ffffff"/>

<text x="40" y="52" font-size="27" font-weight="bold" fill="#17324d">Governance-to-circulation pipeline of granular assets</text>
<line x1="40" y1="70" x2="1660" y2="70" stroke="#d0d8de" stroke-width="1.2"/>

<!-- stage boxes -->
<rect x="40" y="110" width="280" height="132" rx="10" fill="#eef3f6" stroke="#a9bcc7" stroke-width="1.3"/>
<text x="60" y="150" font-size="24" font-weight="bold" fill="#17324d">GrainWeaver</text>
<text x="60" y="184" font-size="22" fill="#445a68">events &#8594; capsules</text>
<text x="60" y="216" font-size="21" fill="#77848f">governance-time</text>

<rect x="390" y="110" width="280" height="132" rx="10" fill="#eef3f6" stroke="#a9bcc7" stroke-width="1.3"/>
<text x="410" y="150" font-size="24" font-weight="bold" fill="#17324d">SCQ-Meter</text>
<text x="410" y="184" font-size="22" fill="#445a68">M1 / M2 / &#961; scoring</text>
<text x="410" y="216" font-size="21" fill="#77848f">schema &amp; constraint audit</text>

<rect x="740" y="110" width="280" height="132" rx="10" fill="#eaf5f2" stroke="#7fb9a5" stroke-width="1.3"/>
<text x="760" y="150" font-size="24" font-weight="bold" fill="#1d6b52">Qwen runtime</text>
<text x="760" y="184" font-size="22" fill="#28564a">capsule &#8594; answers</text>
<text x="760" y="216" font-size="21" fill="#4f8375">small-model inference</text>

<rect x="1090" y="110" width="280" height="132" rx="10" fill="#eef3f6" stroke="#a9bcc7" stroke-width="1.3"/>
<text x="1110" y="150" font-size="24" font-weight="bold" fill="#17324d">GrainValuer</text>
<text x="1110" y="184" font-size="22" fill="#445a68">&#961;-anchored price</text>
<text x="1110" y="216" font-size="21" fill="#77848f">pre-inference disclosure</text>

<rect x="1440" y="110" width="220" height="132" rx="10" fill="#eef3f6" stroke="#a9bcc7" stroke-width="1.3"/>
<text x="1460" y="150" font-size="24" font-weight="bold" fill="#17324d">GrainChain</text>
<text x="1460" y="184" font-size="22" fill="#445a68">hash + audit trail</text>

<!-- arrows -->
<line x1="320" y1="176" x2="388" y2="176" stroke="#445a68" stroke-width="2" marker-end="url(#a)"/>
<line x1="670" y1="176" x2="738" y2="176" stroke="#445a68" stroke-width="2" marker-end="url(#a)"/>
<line x1="1020" y1="176" x2="1088" y2="176" stroke="#445a68" stroke-width="2" marker-end="url(#a)"/>
<line x1="1370" y1="176" x2="1438" y2="176" stroke="#445a68" stroke-width="2" marker-end="url(#a)"/>
<defs><marker id="a" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#445a68"/></marker></defs>

<!-- two chains -->
<rect x="740" y="300" width="290" height="120" rx="10" fill="#fdf1f1" stroke="#d59a9a" stroke-width="1.3"/>
<text x="760" y="338" font-size="22" font-weight="bold" fill="#8a3b3b">evidence chain</text>
<text x="760" y="370" font-size="21" fill="#8a3b3b">fingerprints + audit trail</text>
<text x="760" y="400" font-size="21" fill="#8a3b3b">judicially verifiable</text>

<rect x="1090" y="300" width="570" height="120" rx="10" fill="#fdf1f1" stroke="#d59a9a" stroke-width="1.3"/>
<text x="1110" y="338" font-size="22" font-weight="bold" fill="#8a3b3b">pricing chain</text>
<text x="1110" y="370" font-size="21" fill="#8a3b3b">pre-inference quality disclosure</text>
<text x="1110" y="400" font-size="21" fill="#8a3b3b">exchange-tradable data elements</text>

<line x1="1550" y1="242" x2="1550" y2="300" stroke="#8a3b3b" stroke-width="1.6" stroke-dasharray="5 4"/>
<line x1="1220" y1="242" x2="1220" y2="300" stroke="#8a3b3b" stroke-width="1.6" stroke-dasharray="5 4"/>
</svg>'''
    with open(os.path.join(OUT, "fig3.svg"), "w", encoding="utf-8") as fh:
        fh.write(svg)
    subprocess.run(["rsvg-convert", "-w", "2200", "-o", os.path.join(OUT, "fig3.png"),
                    os.path.join(OUT, "fig3.svg")], check=True)
    subprocess.run(["rsvg-convert", "-f", "pdf", "-o", os.path.join(OUT, "fig3.pdf"),
                    os.path.join(OUT, "fig3.svg")], check=True)
    print("saved fig3 (.svg/.pdf/.png)")


# ================================================================ Figure 2
def fig2():
    doms = ["Transfers", "Orders", "Logistics", "Overall"]
    m1_tok = [75.8, 60.0, 53.3, 63.1]
    m1_gran = [52.5, 85.0, 1.7, 46.4]
    m2_tok = [21.6, 24.2, 46.7, 31.4]
    m2_gran = [0.0, 15.0, 98.3, 44.9]
    tok_in = [175, 323]
    tok_out = [62.8, 53.8]

    fig, axes = plt.subplots(1, 3, figsize=(7.48, 2.75), dpi=300)
    x = np.arange(len(doms))
    w = 0.36

    ax = axes[0]
    ax.bar(x - w/2, m1_tok, w, label="CSV token", color=C_TOKEN, edgecolor="black", linewidth=0.4)
    ax.bar(x + w/2, m1_gran, w, label="granular capsule", color=C_GRAN, edgecolor="black", linewidth=0.4)
    ax.set_title("(a) Field exact match (M1, %)", fontsize=8, pad=6)
    ax.set_ylabel("M1 (%)", fontsize=7.5)
    ax.set_ylim(0, 100)
    ax.set_xticks(x); ax.set_xticklabels(doms, fontsize=6.5, rotation=18)

    ax = axes[1]
    ax.bar(x - w/2, m2_tok, w, label="CSV token", color=C_TOKEN, edgecolor="black", linewidth=0.4)
    ax.bar(x + w/2, m2_gran, w, label="granular capsule", color=C_GRAN, edgecolor="black", linewidth=0.4)
    ax.set_title("(b) Fabrication rate (M2, %)", fontsize=8, pad=6)
    ax.set_ylabel("M2 (%)", fontsize=7.5)
    ax.set_ylim(0, 100)
    ax.set_xticks(x); ax.set_xticklabels(doms, fontsize=6.5, rotation=18)

    ax = axes[2]
    idx = np.arange(2)
    ax.bar(idx, tok_in, 0.42, label="input", color="#c9d6de", edgecolor="black", linewidth=0.4)
    ax.bar(idx, tok_out, 0.42, bottom=tok_in, label="output", color="#7fa8c4", edgecolor="black", linewidth=0.4)
    ax.set_title("(c) Tokens per record", fontsize=8, pad=6)
    ax.set_ylabel("tokens", fontsize=7.5)
    ax.set_xticks(idx); ax.set_xticklabels(["CSV token", "granular\ncapsule"], fontsize=6.5)
    for i, (vi, vo) in enumerate(zip(tok_in, tok_out)):
        ax.text(i, vi + vo + 6, "%d" % round(vi + vo), ha="center", fontsize=6.5)

    for ax in axes:
        ax.tick_params(labelsize=6.5)
        ax.spines[["top", "right"]].set_visible(False)
    axes[0].legend(fontsize=6.5, frameon=False, loc="upper center", bbox_to_anchor=(0.5, -0.16), ncol=2)
    fig.tight_layout(rect=(0, 0.05, 1, 1))
    save(fig, "fig2")
    plt.close(fig)


# ================================================================ Figure 4
def fig4():
    import csv
    rows = {}
    with open(os.path.join(HERE, "..", "exp", "results", "summary.csv"), encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            rows[(r["condition"], r["domain"])] = r
    doms = ["transfers", "orders", "logistics", "overall"]
    conds = [("T", "CSV token", C_T), ("TyU", "typed, no constraints", C_TYU), ("C", "granular capsule", C_C)]

    fig, ax = plt.subplots(figsize=(7.48, 3.0), dpi=300)
    x = np.arange(len(doms)); w = 0.26
    for i, (c, lab, col) in enumerate(conds):
        vals = [100 * float(rows[(c, d)]["m1"]) for d in doms]
        bars = ax.bar(x + (i - 1) * w, vals, w, label=lab, color=col, edgecolor="black", linewidth=0.4)
        for b, v in zip(bars, vals):
            ax.text(b.get_x() + b.get_width()/2, v + 2.5, "%.1f" % v, ha="center", fontsize=6, color="#33465a")
    ax.set_ylabel("M1 field exact match (%)", fontsize=8)
    ax.set_xticks(x); ax.set_xticklabels([d.capitalize() for d in doms], fontsize=8)
    ax.tick_params(labelsize=7.5)
    ax.set_ylim(0, 100)
    ax.legend(fontsize=7, frameon=False, ncol=3, loc="upper center", bbox_to_anchor=(0.5, -0.13))
    ax.spines[["top", "right"]].set_visible(False)
    fig.tight_layout(rect=(0, 0.06, 1, 1))
    save(fig, "fig4")
    plt.close(fig)


if __name__ == "__main__":
    fig1()
    fig2()
    fig3()
    fig4()
    print("all figures done")
