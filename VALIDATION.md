# Validation checklist

## Automated checks

Run the complete suite with:

\`\`\`bash
node --test tests/*.test.cjs
\`\`\`

The GitHub Actions validation workflow runs JavaScript syntax checks and the full Node.js test suite for pushes and pull requests targeting main.

### Physics regression tests

- Schwarzschild horizon is 2M.
- Kerr horizon follows \(1+\sqrt{1-a^2}\).
- Reissner–Nordström horizon follows \(1+\sqrt{1-Q^2}\).
- Extremal Kerr–Newman and over-extremal domains are represented.
- RK4 produces an inward Schwarzschild timelike trajectory.
- All four metric families accept the shared capture experiment.
- A radial photon trajectory is integrated as a null geodesic.
- Initial data at or inside the horizon and invalid integration controls are rejected.
- Exportable trajectory samples include finite affine parameter, radial, azimuthal, and equatorial coordinates.

### Static-site regression tests

- Every application element lookup resolves to a unique HTML ID.
- Three.js loads before the physics and application scripts.
- The 3D renderer fallback, experiment presets, playback, comparison, and export controls exist.
- Navigation fragment targets resolve.
- Responsive, keyboard-focus, and reduced-motion styles exist.

## Manual presentation checks

Before a public demonstration, test on the actual target browser and device:

1. Confirm the page loads and all mathematical formulas typeset.
2. Confirm WebGL initializes and the 3D camera rotates and zooms.
3. Run the default integration and all three presets.
4. Compare the four metrics and confirm each path is distinguishable.
5. Pause, replay, and reset the camera.
6. Export CSV and JSON and inspect their contents.
7. Test the layout at phone and desktop widths.
8. Test the WebGL fallback by using a browser/device where WebGL is unavailable, if practical.

## Further scientific validation recommended

1. Compare Schwarzschild and Kerr equatorial trajectories against an independent geodesic integrator.
2. Perform step-size convergence tests (e.g. halve the RK4 step and compare trajectory invariants).
3. Monitor conserved energy and axial angular momentum numerically.
4. Add horizon-penetrating coordinates before visualizing actual horizon crossing.
5. Add off-equatorial motion and the Carter constant only with independent regression tests.

A passing unit-test suite is not a peer-reviewed validation of the full physical model. The current engine is an educational fixed-step geodesic integrator, not a numerical-relativity solver.
