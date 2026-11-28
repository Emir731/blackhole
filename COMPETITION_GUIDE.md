# Competition guide

## Project statement

BLACKHOLE is an interactive mathematical laboratory that makes selected results from general relativity explorable. Its central idea is to connect exact spacetime metrics to geometric quantities and numerically integrated test-particle trajectories.

## Suggested four-minute demonstration

1. **Start with the field equation.** Explain that the metric encodes spacetime geometry and that geodesics describe ideal free-fall motion.
2. **Compare exact solutions.** Select Schwarzschild, Kerr, Reissner–Nordström, and Kerr–Newman. Point out how mass, spin, and charge enter the horizon formula.
3. **Run a controlled trajectory.** Choose radial infall, a timelike flyby, or a photon preset. State the initial radius, angular momentum, and E=1 normalization.
4. **Use the 3D view.** Rotate the scene, zoom in, and play the marker along the computed equatorial path. Explain that the path is numerically calculated; the horizon shell and disk are visual guides.
5. **Compare four metrics.** Run the same selected initial constants across the four metric families. Explain that this is a controlled mathematical comparison, not a claim of identical observational preparation.
6. **Export evidence.** Export the trajectory CSV and experiment JSON. Show that the result is accompanied by its parameters and numerical samples.
7. **Finish with limitations.** Explicitly distinguish the current model from a full numerical-relativity simulation.

## Mathematical model in one minute

The engine uses geometrized units G=c=M=1. For a neutral equatorial test body in Kerr–Newman spacetime:

\[
\left(\frac{dr}{d\lambda}\right)^2=\frac{R(r)}{r^4},
\]

\[
R(r)=\left[E(r^2+a^2)-aL\right]^2-
\Delta\left[\mu^2r^2+(L-aE)^2\right],
\quad \Delta=r^2-2r+a^2+Q^2.
\]

Here E and L are conserved energy and axial angular momentum, μ=1 for a timelike geodesic and μ=0 for a null geodesic. The equations are integrated numerically with fixed-step fourth-order Runge–Kutta.

The horizon radii are

\[
r_\pm=1\pm\sqrt{1-a^2-Q^2},
\]

when a²+Q²≤1. Schwarzschild, Kerr, and Reissner–Nordström are special cases.

## What the 3D display means

The solver produces an equatorial coordinate path (r,φ), which is mapped to (x,y,z)=(r cos φ,r sin φ,0) in Three.js. The camera can orbit and zoom around this spatial scene. It does **not** embed the full four-dimensional spacetime metric in three dimensions. The horizon shell is a visual boundary guide; the disk is a schematic reference and is not an accretion-disk simulation. Playback moves uniformly through stored samples and is not calibrated to proper time or coordinate time.

## Important scientific limitations

- The solver assumes neutral point test bodies and equatorial motion.
- It does not include a charged-particle Lorentz force, Carter constant, extended-body tidal effects, accretion physics, radiation, or backreaction.
- Boyer–Lindquist coordinates are singular at the outer horizon. Integration intentionally stops just outside the horizon; the visualization does not claim to show physical crossing.
- The fixed-step RK4 implementation is educational and has not yet been independently benchmarked against a specialist geodesic code.
- The same E,L,r0 across metrics gives a controlled parameter comparison, not necessarily an identical physical preparation for every observer.

## Likely judge questions

**Is this a full numerical-relativity simulation?**  
No. It integrates neutral equatorial test-body geodesics on analytic stationary metrics. It does not evolve the Einstein field equations numerically.

**Why does the object stop near the horizon?**  
The engine uses Boyer–Lindquist coordinates, which are singular at the horizon. A horizon-penetrating coordinate system is needed to plot a regular crossing.

**Why show a 3D scene if the trajectory is equatorial?**  
The 3D renderer makes the spatial orbit, horizon guide, and viewing geometry explorable. The underlying computed trajectory remains in the equatorial plane.

**Are the disk and horizon surface numerically solved?**  
No. They are visual guides. The numerical result is the geodesic path.

**Are the charged solutions realistic astrophysical models?**  
They are exact mathematical solutions. Large observable net charge is not expected for ordinary astrophysical black holes.

**How is correctness checked?**  
The test suite checks analytic horizon limits, extremal and over-extremal domains, valid timelike and null integrations, and required site structure. Independent benchmark validation remains future work.

## Before presenting

- Open the deployed site on the actual presentation device and confirm WebGL works.
- Test the default trajectory, all three presets, and the four-metric comparison.
- Test CSV and JSON exports.
- Confirm the browser has network access for Three.js and MathJax CDNs.
- Keep this guide and MATHEMATICAL_MODEL.md available for questions.
