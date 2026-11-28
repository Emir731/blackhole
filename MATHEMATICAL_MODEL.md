# Mathematical model and numerical conventions

## Units and parameters

The interactive engine uses geometrized units \(G=c=M=1\). The dimensionless spin parameter is \(a=J/M^2\) in these units, the charge parameter is \(Q\), and \(r\) is the Boyer–Lindquist radial coordinate. A Kerr–Newman horizon exists when \(a^2+Q^2\leq1\), with

\[
r_\pm=1\pm\sqrt{1-a^2-Q^2}.
\]

The special cases are Schwarzschild \((a=Q=0)\), Kerr \((Q=0)\), Reissner–Nordström \((a=0)\), and Kerr–Newman (both may be nonzero).

## Equatorial radial potential

For a neutral test body moving in the equatorial plane of Kerr–Newman, the separated radial equation is

\[
\left(\frac{dr}{d\lambda}\right)^2=\frac{R(r)}{r^4},
\]

where

\[
R(r)=\left[E(r^2+a^2)-aL\right]^2-\Delta\left[\mu^2r^2+(L-aE)^2\right],
\quad
\Delta=r^2-2r+a^2+Q^2.
\]

Here \(E\) and \(L\) are conserved energy and axial angular momentum, with \(\mu=1\) for a unit-mass timelike geodesic and \(\mu=0\) for a null geodesic. The code uses neutral test objects; charged-particle Lorentz-force motion is not implemented.

The azimuthal first integral used is

\[
\frac{d\phi}{d\lambda}=\frac{1}{r^2}\left[\frac{aP}{\Delta}+L-aE\right],
\quad P=E(r^2+a^2)-aL.
\]

The radial second-order equation follows by differentiating the first integral:

\[
\frac{d^2r}{d\lambda^2}
=\frac12\frac{d}{dr}\left(\frac{R}{r^4}\right).
\]

The implementation evaluates this derivative analytically. With \(B=L-aE\), \(P=E(r^2+a^2)-aL\), and \(C=\mu^2r^2+B^2\),

\[
R'=4ErP-(2r-2)C-2\mu^2r\Delta,
\]

\[
\frac{d^2r}{d\lambda^2}
=\frac12\left(\frac{R'}{r^4}-\frac{4R}{r^5}\right).
\]

The numerical engine advances \((r,\phi,dr/d\lambda)\) with fixed-step fourth-order Runge–Kutta (RK4). For massive particles, \(\lambda\) is proper time under the chosen normalization; for photons it is an affine parameter. Stored trajectory points are sampled every three integration steps. The UI reports integration steps separately from exported sample count.

## Initial data

The current experiment normalizes \(E=1\), uses a user-selected \(L\) and starting radius \(r_0\), and chooses the inward radial branch. Initial data are rejected if the radial potential is negative or the starting radius is not outside the outer horizon. For massive particles, \(E=1\) corresponds to marginally bound energy; for photons, it fixes an affine normalization. The same initial constants are used in the four-model comparison. This is a controlled mathematical comparison, not a claim that these constants represent identical observational preparations in every spacetime.

## Three-dimensional presentation

The solver computes the equatorial coordinates \((r,\phi)\), then maps them to the spatial display:

\[
(x,y,z)=(r\cos\phi,r\sin\phi,0).
\]

Three.js renders this path with an orbit camera and an animated marker. The marker playback advances uniformly through stored samples; it is a visual playback control, not a physical-time parameterization. The displayed horizon shell is a schematic boundary guide. The disk and star field are also schematic and are not part of the geodesic solution. The scene is not an embedding of the full four-dimensional spacetime metric.

## Coordinate limitation

Boyer–Lindquist coordinates are singular at the outer horizon. The plotted integration therefore terminates just outside \(r_+\). This does not mean an infalling observer physically stops there: a regular horizon-penetrating coordinate system is needed to display the crossing, and a freely falling observer crosses a regular event horizon in finite proper time.

## What is not modelled

- Backreaction of the test object on the spacetime.
- Accretion disks, magnetohydrodynamics, radiation transport, or fluid dynamics.
- Tidal disruption of extended stars.
- Charged test-particle Lorentz-force motion.
- Full 3D off-equatorial motion (the Carter constant is not included).
- Adaptive integration, horizon-penetrating coordinates, or numerical relativity.
- A four-dimensional spacetime embedding or physical-time-calibrated 3D animation.
- Independent comparison against a specialist geodesic solver.

The visualization is an educational numerical experiment. It is not a validated production numerical-relativity package.
