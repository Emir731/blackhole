# BLACKHOLE — Mathematical Laboratory

**Where Mathematics Meets the Edge of Spacetime.**

BLACKHOLE is a static, research-oriented learning laboratory for general relativity. It combines mathematical foundations, exact black-hole solutions, theorem summaries, numerical equatorial geodesics, an interactive 3D scene, comparative experiments, and primary references.

## Live application

The site is designed for GitHub Pages. It uses plain HTML, CSS, and JavaScript; no build step or package manager is required.

## Features

- **Four exact solution families:** Schwarzschild, Kerr, Reissner–Nordström, and Kerr–Newman.
- **Analytical calculators:** Schwarzschild radius, light-crossing time, horizon radii, and Schwarzschild stationary-clock rate.
- **Numerical geodesics:** neutral timelike and null equatorial trajectories, using a fourth-order Runge–Kutta integrator.
- **Interactive 3D laboratory:** orbit camera, zoom, computed trajectory, playback marker, schematic horizon shell, and a schematic disk guide.
- **Controlled comparison:** integrate the same selected initial constants across the four metric families.
- **Experiment presets:** radial infall, timelike flyby, and photon trajectory.
- **Data export:** trajectory samples as CSV and full experiment metadata as JSON.
- **Mathematics and research:** tensor calculus, differential geometry, horizon derivation, theorem summaries, effective potential, and linked research references.
- **Responsive interface:** desktop and mobile layouts, keyboard-visible focus states, reduced-motion preference, and a WebGL fallback message.
- **Automated validation:** Node.js regression tests for the physics engine and static-site structure.

## Scientific model

The numerical engine uses geometrized units G=c=M=1 and Boyer–Lindquist radial coordinates. It evaluates the separated equatorial radial potential for a neutral test body in the Kerr–Newman family:

\[
R(r)=\left[E(r^2+a^2)-aL\right]^2-\Delta\left[\mu^2r^2+(L-aE)^2\right],
\quad
\Delta=r^2-2r+a^2+Q^2.
\]

The radial equation is (dr/dλ)²=R/r⁴, and the azimuthal first integral is integrated alongside it. Massive test particles use μ=1; photons use μ=0. The default normalization is E=1. A fixed-step RK4 method advances the radial coordinate, radial velocity, and azimuthal angle.

The 3D scene embeds the computed equatorial coordinates (r cos φ, r sin φ) into a three-dimensional renderer. **It is a 3D spatial presentation of an equatorial trajectory, not a four-dimensional spacetime embedding or a numerical-relativity visualization.** The horizon shell, disk, and star field are schematic visual guides. Playback moves uniformly through stored samples and is not physical-time-scaled.

Boyer–Lindquist coordinates are singular at the outer horizon. The integrator therefore stops just outside r+; it does not depict an actual horizon crossing. A freely falling observer crosses a regular event horizon in finite proper time when described in suitable horizon-penetrating coordinates.

## Explicit limitations

- Neutral test particles and photons only; charged-particle Lorentz-force motion is not implemented.
- Equatorial motion only; off-equatorial motion and the Carter constant are not implemented.
- Asteroids, planets, and stars are labels for the same point-particle approximation; finite size, tidal disruption, and internal structure are not simulated.
- No accretion-disk hydrodynamics, radiation transport, magnetic fields, or backreaction.
- No adaptive time step, horizon-penetrating coordinates, or numerical-relativity evolution.
- No independent benchmark comparison has yet been completed. Unit tests verify mathematical identities and expected numerical behavior but do not establish peer-reviewed physical validation.

These limits are visible in the interface and documented in MATHEMATICAL_MODEL.md.

## Run locally

Open index.html in a modern browser. The application has no build step. Three.js and MathJax are loaded from public CDNs, so the interactive 3D renderer and typeset equations require an internet connection. If WebGL is unavailable, the site displays a fallback message; the explanatory material remains accessible.

## Validate

Requires Node.js 22 or a compatible modern Node release. Run: node --test tests/*.test.cjs

The same checks run in GitHub Actions on pushes and pull requests targeting main.

## Repository structure

- index.html — application structure, mathematical content, and references
- styles.css — visual system and responsive layout
- physics.js — horizon calculations, radial potential, and RK4 geodesic engine
- app.js — interface state, Three.js scene, playback, comparison, and exports
- MATHEMATICAL_MODEL.md — equations, conventions, and limitations
- COMPETITION_GUIDE.md — demonstration plan and judge-facing explanation
- VALIDATION.md — test coverage and additional validation plan
- tests/ — physics and static-site regression tests
- .github/workflows/ — deployment and validation workflows

## Credits

Three.js is used for the browser-based 3D renderer. MathJax is used for mathematical typesetting. Research references are linked in the site and should be consulted for formal derivations.
