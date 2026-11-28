# BLACKHOLE

**Where Mathematics Meets the Edge of Spacetime.**

An interactive mathematical laboratory for black-hole spacetimes, exact solutions, differential geometry, geodesics, proofs, and numerical experiments.

## Project status
The first implementation is a static, framework-free web application using HTML, CSS, and vanilla JavaScript. It includes:
- Four analytical spacetime models: Schwarzschild, Kerr, Reissner–Nordström, and Kerr–Newman.
- Horizon and characteristic-radius calculations in geometrized units.
- A numerical equatorial geodesic explorer using a fourth-order Runge–Kutta integrator and the separable radial potential for neutral test particles / photons.
- A comparative four-metric experiment, Schwarzschild radius calculator, derivation notes, theorem summaries, and references.

## Scientific scope and conventions
The simulation uses geometrized units (G=c=1), with mass as the length scale. It assumes stationary, axisymmetric, asymptotically flat exact solutions and equatorial motion for the interactive geodesic engine. The engine uses Boyer–Lindquist-type radial potentials. Coordinate-time rates become singular at coordinate horizons in these coordinates; the visualization stops just outside the outer horizon rather than pretending to display a regular horizon crossing. A freely falling observer crosses a regular event horizon in finite proper time.

The Reissner–Nordström and Kerr–Newman metrics are mathematical idealizations. Astrophysical black holes are not known to carry large observable net electric charge. Test objects are treated as neutral point particles or photons; tidal disruption and fluid dynamics are not yet simulated.

All displayed numerical trajectories are numerical integrations, not pre-rendered paths. The site distinguishes analytic quantities from numerical approximations and schematic explanatory graphics.

## Run locally
Open `index.html` in a modern browser. No build step, package manager, server, or external runtime is required. MathJax and Three.js are loaded from public CDNs when online; core controls and 2D visualization work without them.

## Structure
- `index.html` — application structure and content
- `styles.css` — visual system and responsive layout
- `physics.js` — metric functions, horizon calculations, RK4 geodesic solver
- `app.js` — UI state, charts, controls, and experiment orchestration

## Validation
The equations and numerical output are educational research tools, not a substitute for a peer-reviewed numerical-relativity code. Independent validation against published benchmark cases is an ongoing task.
