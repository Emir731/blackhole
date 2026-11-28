/* BLACKHOLE physics core — geometrized units G = c = M = 1.
   Neutral equatorial geodesics in Kerr–Newman family, integrated with RK4.
   Boyer–Lindquist radial coordinate: terminate outside outer horizon. */
(() => {
  "use strict";
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function horizons(kind,a,q){
    const disc=1-a*a-q*q;
    if(disc < -1e-12) return {exists:false,outer:null,inner:null,extremal:false};
    const root=Math.sqrt(Math.max(0,disc));
    return {exists:true,outer:1+root,inner:1-root,extremal:root<1e-8};
  }
  function parameters(kind,a,q){
    if(kind==="schwarzschild") return {a:0,q:0};
    if(kind==="kerr") return {a:clamp(a,0,.999),q:0};
    if(kind==="rn") return {a:0,q:clamp(q,0,.999)};
    return {a:clamp(a,0,.999),q:clamp(q,0,.999)};
  }
  function radialPotential(r,E,L,mu,a,q){
    const delta=r*r-2*r+a*a+q*q;
    const P=E*(r*r+a*a)-a*L;
    const B=L-a*E;
    return P*P-delta*(mu*mu*r*r+B*B);
  }
  function derivatives(r,E,L,mu,a,q){
    const delta=r*r-2*r+a*a+q*q;
    const P=E*(r*r+a*a)-a*L;
    const PPrime=2*E*r;
    const B=L-a*E;
    const C=mu*mu*r*r+B*B;
    const CPrime=2*mu*mu*r;
    const R=P*P-delta*C;
    const RPrime=2*P*PPrime-(2*r-2)*C-delta*CPrime;
    const radialPotentialDerivative=RPrime/(r*r*r*r)-4*R/(r*r*r*r*r);
    const radialAccel=.5*radialPotentialDerivative;
    const phiRate=(a*P/Math.max(delta,1e-12)+B)/(r*r);
    return {radialAccel,phiRate};
  }
  function rk4Step(y,dt,fn){
    const add=(a,b,s)=>a.map((v,i)=>v+s*b[i]);
    const k1=fn(y),k2=fn(add(y,k1,dt/2)),k3=fn(add(y,k2,dt/2)),k4=fn(add(y,k3,dt));
    return y.map((v,i)=>v+dt*(k1[i]+2*k2[i]+2*k3[i]+k4[i])/6);
  }
  function integrate({kind="schwarzschild",a=0,q=0,L=3.8,r0=12,photon=false,steps=12000,stepSize=.012}={}){
    const p=parameters(kind,a,q), H=horizons(kind,p.a,p.q);
    if(!H.exists) return {ok:false,error:"These parameters do not describe a black hole: a² + Q² exceeds M²."};
    if(!Number.isFinite(r0)||!Number.isFinite(L)||r0<=H.outer) return {ok:false,error:"The initial radius must be finite and outside the outer event horizon."};
    if(!Number.isInteger(steps)||steps<1||!Number.isFinite(stepSize)||stepSize<=0) return {ok:false,error:"Integration steps and step size must be positive finite values."};
    const mu=photon?0:1, horizon=H.outer, stop=horizon+Math.max(.012,horizon*.006);
    const E=1;
    // For a massive particle released from rest at infinity E=1; for a photon normalize E=1.
    // L is the conserved axial angular momentum (impact parameter for photons).
    const V=radialPotential(r0,E,L,mu,p.a,p.q);
    if(V < -1e-8) return {ok:false,error:"These initial conditions are not allowed by the radial geodesic potential. Reduce angular momentum or increase the starting radius."};
    let y=[r0,0,-Math.sqrt(Math.max(0,V))/(r0*r0)], points=[],iterations=0;
    for(let i=0;i<steps;i++){
      const r=y[0];
      if(!Number.isFinite(r)||r<=stop) break;
      if(i%3===0) points.push({lambda:i*stepSize,r,phi:y[1],x:r*Math.cos(y[1]),z:r*Math.sin(y[1])});
      const fn=s=>{
        const d=derivatives(Math.max(stop,s[0]),E,L,mu,p.a,p.q);
        return [s[2],d.phiRate,d.radialAccel];
      };
      y=rk4Step(y,stepSize,fn);iterations=i+1;
      if(y[0]>r0*2.5) break;
    }
    if(points.length<2) return {ok:false,error:"The integration ended before a valid trajectory was produced. Try different initial conditions."};
    const last=points[points.length-1];
    if(last.r!==y[0]&&Number.isFinite(y[0])&&y[0]>stop) points.push({lambda:iterations*stepSize,r:y[0],phi:y[1],x:y[0]*Math.cos(y[1]),z:y[0]*Math.sin(y[1])});
    return {ok:true,points,horizons:H,steps:iterations,samples:points.length,finalRadius:last.r,parameters:p,photon,energy:E,angularMomentum:L,stopRadius:stop,stepSize};
  }
  function schwarzschildRadiusKm(solarMass){return 2.95325008*solarMass;}
  function lightCrossingMicroseconds(solarMass){return 9.85098*solarMass;}
  window.BlackHolePhysics={horizons,parameters,integrate,radialPotential,schwarzschildRadiusKm,lightCrossingMicroseconds};
})();