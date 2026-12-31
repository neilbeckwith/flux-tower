# Flux Tower

**Live site:** [neilbeckwith.github.io/flux-tower](https://neilbeckwith.github.io/flux-tower/)

Interactive eddy-covariance flux-tower simulator with a known synthetic truth. The tower measures net ecosystem exchange, NEE = Reco − GPP. Daytime partitioning (Lasslop et al., 2010) and nighttime partitioning (Reichstein et al., 2005) then infer GPP and Reco, with live Kok-effect, vapour-pressure-deficit, calm-night and u* filtering controls.

## Contents

- `index.html` — simulator, methods, uncertainty budget, ocean relation, and a tabulated source list with DOI links covering FLUXNET and ONEFlux (Pastorello et al., 2020), partitioning, the Kok effect, u* filtering, and aquatic eddy covariance.
- `field.html` — vector flux field: turbulent eddies, footprint, canopy exchange and stability, with biological, physical and chemical layer toggles, live NEE (measured), GPP and Reco (model-inferred), energy-balance readouts in W m⁻², and labelled CH₄/N₂O soil terms.
- `quiz.html` — 10-question companion quiz with explanations and sources. The shared Cloudflare Turnstile quiz gateway serves questions one at a time, grades from server session state, locks the first pick, and protects the optional score form with a fresh Turnstile check.
- `test.mjs` — model, wording, source-count and script-parse tests. Run `node test.mjs`.

## Model notes

- Sign convention: positive NEE means net CO₂ release to the atmosphere; negative NEE means net uptake.
- Reco follows the Lloyd and Taylor (1994) temperature response. GPP follows a rectangular-hyperbolic light response with vapour-pressure-deficit limitation after Lasslop et al. (2010).
- Synthetic truth applies apparent Kok inhibition to daytime Reco after Keenan et al. (2019); each partitioning method then works from observed NEE alone.
- Illustrative teaching model. Site work requires empirical calibration, quality control, gap-filling and site-specific field study.
- Simulator page: no accounts, analytics or secrets. Quiz page: Cloudflare Turnstile human check, hashed server session record during play, optional consented score and display-name storage, and a public Turnstile sitekey. Question bank, Turnstile secret and signing key live in Worker secrets outside this public repository. GitHub Pages serves pages over HTTPS; custom response headers remain a host limitation.
