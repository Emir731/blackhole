# Validation checklist

The repository includes a Node.js test suite at `tests/physics.test.cjs`. Run it with:

```bash
node --test tests/physics.test.cjs
```

The suite checks:
- Schwarzschild, Kerr, Reissner–Nordström, and extremal Kerr–Newman horizon radii.
- The absence of a horizon in the over-extremal parameter domain.
- An inward Schwarzschild timelike geodesic integrated by RK4.
- Valid numerical integrations for all four metric families under shared initial data.

## Additional validation still recommended
1. Compare Kerr and Kerr–Newman equatorial trajectories against an independent geodesic integrator.
2. Perform step-size convergence tests (e.g. halve the RK4 step and compare trajectory invariants).
3. Monitor conserved energy and axial angular momentum numerically.
4. Add horizon-penetrating coordinates before visualizing actual horizon crossing.
5. Add off-equatorial motion and the Carter constant only with independent regression tests.

A passing unit test suite is not a peer-reviewed validation of the full physical model.
