# Mathematical model and numerical conventions

## Units and parameters
The interactive engine uses geometrized units (G=c=M=1). The spin parameter is (a=J/M), the charge parameter is (Q), and (r) is the Boyer–Lindquist radial coordinate. A black-hole horizon exists for the Kerr–Newman family when (a^2+Q^2\leq 1), with
[
r_\pm=1\pm\sqrt{1-a^2-Q^2}.
]
The special cases are Schwarzschild ((a=Q=0)), Kerr ((Q=0)), Reissner–Nordström ((a=0)), and Kerr–Newman (both may be nonzero).

## Equatorial radial potential
For a neutral test body moving in the equatorial plane of Kerr–Newman, the separated radial equation is
[
\left(\frac{dr}{d\lambda}\right)^2=\frac{R(r)}{r^4},
]
where
[
R(r)=\left[E(r^2+a^2)-aL\right]^2-\Delta\left[\mu^2r^2+(L-aE)^2\right],
\quad
\Delta=r^2-2r+a^2+Q^2.
]
Here (E) and (L) are conserved energy and axial angular momentum, (mu=1) for a unit-mass timelike geodesic and (mu=0) for a null geodesic. The code uses neutral test objects; charged-particle Lorentz-force motion is not implemented.

The azimuthal first integral used is
[
\frac{d\phi}{d\lambda}=\frac{1}{r^2}\left[\frac{aP}{\Delta}+L-aE\right],
\quad P=E(r^2+a^2)-aL.
]
The radial second-order equation is obtained by differentiating (R/r^4):
[
\frac{d^2r}{d\lambda^2}=\frac12\frac{d}{dr}\left(\frac{R}{r^4}\right).
]
The numerical engine advances ((r,\phi,dr/d\lambda)) with fixed-step fourth-order Runge–Kutta (RK4). For massive particles, (lambda) is proper time under the chosen normalization; for photons it is an affine parameter.

## Initial data
The current experiment normalizes (E=1), uses a user-selected (L) and starting radius (r_0), and chooses the inward radial branch. Initial data are rejected if the radial potential is negative. The same initial constants are used in the four-model comparison. This is a controlled mathematical comparison, not a claim that these constants represent identical observational preparations in every spacetime.

## Coordinate limitation
Boyer–Lindquist coordinates are singular at the outer horizon. The plotted integration therefore terminates just outside (r_+). This does not mean an infalling observer physically stops there: a regular horizon-penetrating coordinate system is needed to display the crossing, and a freely falling observer crosses a regular event horizon in finite proper time.

## What is not modelled
- Backreaction of the test object on the spacetime.
- Accretion disks, magnetohydrodynamics, radiation transport, or fluid dynamics.
- Tidal disruption of extended stars.
- Charged test-particle Lorentz-force motion.
- Full 3D off-equatorial motion (Carter constant is set to zero).
- Numerical relativity or a proof assistant.

The visualization is an educational numerical experiment. It is not a validated production numerical-relativity package.
