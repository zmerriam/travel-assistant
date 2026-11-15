"""Shared chart style so every figure follows the same rules.

- Titles state the takeaway; subtitles say what is plotted and the sample.
- Colorblind-safe colors (Okabe-Ito for apps, red-blue for star ratings).
- No top/right borders or gridline clutter; counts shown where samples are small.
"""
import textwrap

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

import config as C

APP_COLORS = {                       # Okabe-Ito palette
    "TripIt": "#0072B2", "Wanderlog": "#009E73", "Mindtrip": "#CC79A7", "Layla": "#E69F00",
    "SAP Concur": "#56B4E9", "United Airlines": "#D55E00", "myCWT": "#F0E442", "Lufthansa": "#000000",
}
STAR_COLORS = {1: "#b2182b", 2: "#ef8a62", 3: "#bababa", 4: "#67a9cf", 5: "#2166ac"}
TRUST_COLORS = {"yes": "#b2182b", "partly": "#ef8a62", "no": "#bababa"}
INK, MUTED = "#222222", "#666666"

plt.rcParams.update({
    "font.size": 10, "axes.titlesize": 12, "axes.labelsize": 10, "axes.edgecolor": "#999999",
    "axes.spines.top": False, "axes.spines.right": False, "axes.titlelocation": "left",
    "xtick.color": MUTED, "ytick.color": INK, "legend.frameon": False, "figure.dpi": 100,
})


def poss(name):
    """Possessive form: "TripIt's", "United Airlines'"."""
    return name + ("'" if name.endswith("s") else "'s")


def titles(fig, title, subtitle):
    """Takeaway title plus a muted subtitle, wrapped to the figure width and placed in a fixed-height header."""
    w_in, h_in = fig.get_size_inches()
    t = textwrap.fill(title, width=max(40, int(w_in * 9)))
    sub = textwrap.fill(subtitle, width=max(50, int(w_in * 13)))
    n_t, n_s = t.count("\n") + 1, sub.count("\n") + 1
    fig.text(0.01, 1 - 0.1 / h_in, t, ha="left", va="top", fontsize=13, fontweight="bold", color=INK)
    sub_top = 0.1 + 0.25 * n_t + 0.05
    fig.text(0.01, 1 - sub_top / h_in, sub, ha="left", va="top", fontsize=9.5, color=MUTED)
    fig._header_in = sub_top + 0.19 * n_s + 0.15


def save(fig, name, top=None):
    """Lay out the plot below the header and save at 150 dpi. (`top` is ignored; kept for old calls.)"""
    C.FIG_DIR.mkdir(parents=True, exist_ok=True)
    h_in = fig.get_size_inches()[1]
    header = getattr(fig, "_header_in", 0.9)
    fig.tight_layout(rect=(0, 0, 1, 1 - header / h_in))
    fig.savefig(C.FIG_DIR / name, dpi=150, bbox_inches="tight", pad_inches=0.15)
    plt.close(fig)
