"""Make the static figures of the sample explainer (run from this folder).

    python3 _make_figures.py

Writes figures/power-spectrum.png, figures/lightcone.png and
figures/sensitivity.png, the static fallback of the widget in
widgets/sensitivity.js (drawn at the widget's starting values, with the same
toy model). The leading "_" keeps this script out of the built page.
"""

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.ticker
import numpy as np

# The site's colours: link blue, text, muted text, rules.
BLUE = "#6495ed"
INK = "#1f1f1f"
MUTED = "#6b6b6b"
RULE = "#e6e6e6"
NOISE = "#8a8f98"

plt.rcParams.update(
    {
        "font.family": "sans-serif",
        "font.sans-serif": ["Helvetica Neue", "Helvetica", "Arial", "DejaVu Sans"],
        "font.size": 11,
        "axes.edgecolor": "#b3b3b3",
        "axes.labelcolor": INK,
        "xtick.color": MUTED,
        "ytick.color": MUTED,
        "axes.spines.top": False,
        "axes.spines.right": False,
        "axes.grid": True,
        "grid.color": RULE,
        "grid.linewidth": 0.8,
        "savefig.dpi": 200,
        "savefig.bbox": "tight",
        "savefig.facecolor": "white",
    }
)

# The toy model, the same as in widgets/sensitivity.js.
K0 = 0.2  # h/Mpc


def signal(k, amplitude=20.0, slope=0.5):
    """Delta^2(k) in mK^2: a power law through `amplitude` at K0."""
    return amplitude * (k / K0) ** slope


def noise(k):
    """A toy sensitivity: thermal noise rising as k^3, foreground leakage at low k."""
    return 5.0 * (k / K0) ** 3 + 1.0e3 * (0.05 / k) ** 6


k = np.geomspace(0.03, 1.5, 200)  # the widget's grid, so the readouts agree


def power_spectrum():
    fig, (left, right) = plt.subplots(1, 2, figsize=(8.4, 3.2))
    model = signal(k)
    left.loglog(k, 2 * np.pi**2 * model / k**3, color=BLUE, lw=2)
    left.set_xlabel(r"$k$ [$h\,$Mpc$^{-1}$]")
    left.set_ylabel(r"$P(k)$ [mK$^2\,h^{-3}$Mpc$^3$]")
    left.set_title("power spectrum", color=MUTED, fontsize=11, loc="left")
    right.loglog(k, model, color=BLUE, lw=2)
    right.set_xlabel(r"$k$ [$h\,$Mpc$^{-1}$]")
    right.set_ylabel(r"$\Delta^2(k)$ [mK$^2$]")
    right.set_title("dimensionless power spectrum", color=MUTED, fontsize=11, loc="left")
    right.yaxis.set_minor_formatter(matplotlib.ticker.NullFormatter())
    right.set_yticks([10, 20, 50], ["10", "20", "50"])
    for ax in (left, right):
        ax.set_xlim(k[0], k[-1])
    fig.tight_layout(w_pad=3)
    fig.savefig("figures/power-spectrum.png")
    plt.close(fig)


def gaussian_field(shape, index, scale, rng):
    """A Gaussian random field with P(k) ~ (k^2 + kc^2)^(index/2): a power law
    that flattens on scales larger than `scale` pixels."""
    ky = np.fft.fftfreq(shape[0])[:, None]
    kx = np.fft.rfftfreq(shape[1])[None, :]
    kk2 = kx**2 + ky**2 + (1.0 / scale) ** 2
    amplitude = kk2 ** (index / 4)
    amplitude[0, 0] = 0.0
    noise = rng.normal(size=(shape[0], shape[1] // 2 + 1)) + 1j * rng.normal(size=(shape[0], shape[1] // 2 + 1))
    field = np.fft.irfft2(noise * amplitude, s=shape)
    return (field - field.mean()) / field.std()


def lightcone():
    rng = np.random.default_rng(21)
    ny, nx = 240, 2400
    density = gaussian_field((ny, nx), -2.2, 40, rng)
    # Ionized bubbles grow from left (early, high redshift) to right (late):
    # a region is ionized once its smoothed density passes a falling threshold.
    smooth = gaussian_field((ny, nx), -4.0, 25, rng) * 0.7 + density * 0.3
    smooth /= smooth.std()
    threshold = np.linspace(3.0, -2.2, nx)[None, :]
    neutral = smooth < threshold
    brightness = np.where(neutral, 27.0 * (1 + 0.35 * density), 0.0)
    redshift = np.linspace(12, 6, nx)

    fig, ax = plt.subplots(figsize=(16, 2.2))
    ax.imshow(
        brightness,
        cmap="magma",
        aspect="auto",
        extent=[redshift[0], redshift[-1], 0, ny],
        vmin=0,
        vmax=45,
        interpolation="bilinear",
    )
    ax.grid(False)
    ax.set_yticks([])
    for side in ("left", "top", "right"):
        ax.spines[side].set_visible(False)
    ax.set_xlabel("redshift $z$ (toy)")
    fig.savefig("figures/lightcone.png", dpi=150)
    plt.close(fig)


def sensitivity():
    fig, ax = plt.subplots(figsize=(7.2, 3.6))
    s, n = signal(k), noise(k)
    ax.loglog(k, n, color=NOISE, lw=1.6, ls="--")
    ax.loglog(k, s, color=BLUE, lw=2.2)
    ax.fill_between(k, s, n, where=s > n, color=BLUE, alpha=0.15, lw=0)
    ax.set_xlim(0.03, 1.5)
    ax.set_ylim(0.1, 1e5)
    ax.set_xlabel(r"$k$ [$h\,$Mpc$^{-1}$]")
    ax.set_ylabel(r"$\Delta^2(k)$ [mK$^2$]")
    ax.text(1.55, s[-1], "signal", color=BLUE, va="center")
    ax.text(1.55, min(n[-1], 1e5), "noise", color=NOISE, va="center")
    detect = k[s > n]
    ax.set_title(
        f"detectable for {detect[0]:.2f} < k < {detect[-1]:.2f} h/Mpc (amplitude 20 mK², slope 0.50)",
        color=MUTED,
        fontsize=10,
        loc="left",
    )
    fig.savefig("figures/sensitivity.png")
    plt.close(fig)


if __name__ == "__main__":
    power_spectrum()
    lightcone()
    sensitivity()
    print("wrote figures/power-spectrum.png, figures/lightcone.png, figures/sensitivity.png")
