(() => {
"use strict";
const $=id=>document.getElementById(id);
const state={kind:"schwarzschild",a:.5,q:.3,L:3.0,r0:12,photon:false,trajectory:"angular",object:"asteroid",result:null};
const names={schwarzschild:"Schwarzschild",kerr:"Kerr",rn:"Reissner–Nordström",kn:"Kerr–Newman"};
function fmt(v,n=3){return Number.isFinite(v)?v.toFixed(n):"—";}
function params(){return BlackHolePhysics.parameters(state.kind,state.a,state.q);}
function effectiveL(){return state.trajectory==="radial"?0:state.L;}
function horizonData(kind,a,q){return BlackHolePhysics.horizons(kind,a,q);}
function drawOrbit(result){
 const c=$("orbit-canvas"),ctx=c.getContext("2d"),w=c.width,h=c.height,cx=w/2,cy=h/2;
 ctx.clearRect(0,0,w,h);ctx.fillStyle="#090a0c";ctx.fillRect(0,0,w,h);
 const p=params(),H=horizonData(state.kind,p.a,p.q),outer=H.outer||2,scale=Math.min(w,h)*.43/Math.max(state.r0*1.25,outer*2.5);
 ctx.strokeStyle="#ffffff10";ctx.lineWidth=1;
 for(let r=2;r<=state.r0*1.3;r+=2){ctx.beginPath();ctx.arc(cx,cy,r*scale,0,Math.PI*2);ctx.stroke()}
 ctx.strokeStyle="#ffffff20";ctx.setLineDash([4,7]);ctx.beginPath();ctx.moveTo(20,cy);ctx.lineTo(w-20,cy);ctx.moveTo(cx,20);ctx.lineTo(cx,h-20);ctx.stroke();ctx.setLineDash([]);
 if(H.exists){ctx.beginPath();ctx.arc(cx,cy,outer*scale,0,Math.PI*2);ctx.fillStyle="#d66d5f20";ctx.fill();ctx.strokeStyle="#d66d5f";ctx.lineWidth=2;ctx.stroke();}
 ctx.beginPath();ctx.arc(cx,cy,Math.max(3,3*scale),0,Math.PI*2);ctx.fillStyle="#e6e0d6";ctx.fill();
 if(result&&result.ok){ctx.beginPath();result.points.forEach((pt,i)=>{const x=cx+pt.x*scale,y=cy-pt.z*scale;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle="#d6a15f";ctx.lineWidth=2.4;ctx.stroke();const last=result.points[result.points.length-1];ctx.beginPath();ctx.arc(cx+last.x*scale,cy-last.z*scale,4,0,Math.PI*2);ctx.fillStyle="#f0c58e";ctx.fill();}
 ctx.fillStyle="#8d929a";ctx.font="12px 'DM Mono'";ctx.fillText("x / M",w-70,h-18);ctx.fillText("z / M",14,25);
}
function updateCalc(){
 let m=Math.max(.001,Number($("mass-input").value)||10);$("mass-range").value=Math.min(1000000,Math.max(1,m));
 $("radius-result").innerHTML=fmt(BlackHolePhysics.schwarzschildRadiusKm(m),2)+' <small>km</small>';
 $("time-result").innerHTML=fmt(BlackHolePhysics.lightCrossingMicroseconds(m),1)+' <small>μs</small>';
}
function updateControlLabels(){
 $("spin-value").textContent="a / M = "+fmt(state.a,2);$("charge-value").textContent="Q / M = "+fmt(state.q,2);
 $("impact-value").textContent="L / M = "+fmt(effectiveL(),2);$("impact-range").disabled=state.trajectory==="radial";$("impact-range").style.opacity=state.trajectory==="radial"?".35":"1";$("start-value").textContent="r₀ / M = "+fmt(state.r0,1);
}
function syncModelControls(){
 const k=state.kind;$("spin-range").disabled=k==="schwarzschild"||k==="rn";$("charge-range").disabled=k==="schwarzschild"||k==="kerr";
 $("spin-range").style.opacity=$("spin-range").disabled?".35":"1";$("charge-range").style.opacity=$("charge-range").disabled?".35":"1";
}
function run(){
 const p=params();$("solver-status").textContent="INTEGRATING";$("solver-status").style.color="#d6a15f";
 const result=BlackHolePhysics.integrate({kind:state.kind,a:p.a,q:p.q,L:effectiveL(),r0:state.r0,photon:state.photon});
 state.result=result;
 if(!result.ok){$("solver-status").textContent="INVALID INITIAL DATA";$("solver-status").style.color="#d66d5f";$("lab-note").textContent=result.error;drawOrbit(null);$("steps-output").textContent="—";$("final-output").textContent="—";return;}
 $("solver-status").textContent="INTEGRATION COMPLETE";$("solver-status").style.color="#92b69a";
 $("plot-title").textContent=names[state.kind]+" / Equatorial plane";
 $("horizon-output").textContent=fmt(result.horizons.outer)+" M";
 $("inner-output").textContent=result.horizons.inner>1e-7?fmt(result.horizons.inner)+" M":"—";
 $("steps-output").textContent=result.steps.toLocaleString();$("final-output").textContent=fmt(result.finalRadius)+" M";
 $("lab-note").textContent=(state.photon?"Null geodesic":"Timelike geodesic")+" · "+(state.photon?"photon":"neutral "+state.object+" in point-particle approximation")+" · equatorial plane · RK4 integration. Boyer–Lindquist coordinates are singular at the horizon, so the numerical path terminates at r = "+fmt(result.stopRadius,3)+" M. This is a coordinate limitation, not a physical halt.";
 drawOrbit(result);
}
function updateComparison(){
 const vals=["schwarzschild","kerr","rn","kn"].map(k=>{const a=k==="kerr"||k==="kn"?state.a:0,q=k==="rn"||k==="kn"?state.q:0;return {k,H:horizonData(k,a,q)}});
 $("comparison-grid").innerHTML=vals.map(v=>'<div class="comparison-item"><span>'+names[v.k].toUpperCase()+'</span><b>'+(v.H.exists?fmt(v.H.outer)+" M":"No horizon")+'</b><small>'+(v.H.exists?(v.H.extremal?"Extremal outer horizon":"Outer horizon"):"Naked singularity domain")+'</small></div>').join("");
}
function updateClock(){
 const ratio=Number($("clock-range").value),rate=Math.sqrt(Math.max(0,1-1/ratio));
 $("clock-radius-label").textContent="r / rₛ = "+fmt(ratio,2);
 $("clock-result").textContent=fmt(rate,3);
 $("clock-percent").textContent=fmt(rate*100,1)+"% of distant clock rate";
}
$("clock-range").addEventListener("input",updateClock);
function drawPotential(){
 const c=$("potential-canvas"),ctx=c.getContext("2d"),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.fillStyle="#111316";ctx.fillRect(0,0,w,h);
 const left=55,right=w-20,top=20,bottom=h-35,x=r=>left+(r-2)/(18)*(right-left),y=v=>bottom-(v+.12)/1.15*(bottom-top);
 ctx.strokeStyle="#ffffff20";ctx.lineWidth=1;for(let i=0;i<5;i++){const yy=top+i*(bottom-top)/4;ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.stroke()}
 ctx.strokeStyle="#d66d5f";ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(x(2),top);ctx.lineTo(x(2),bottom);ctx.stroke();ctx.setLineDash([]);
 ctx.strokeStyle="#d6a15f";ctx.lineWidth=2;ctx.beginPath();let started=false;
 for(let r=2.12;r<=20;r+=.08){const v=(1-2/r)*(1+9/(r*r));const yy=y(v);if(!Number.isFinite(yy))continue;started?ctx.lineTo(x(r),yy):ctx.moveTo(x(r),yy);started=true;}ctx.stroke();
 ctx.fillStyle="#a0a3a8";ctx.font="12px 'DM Mono'";ctx.fillText("2M",x(2)-7,bottom+20);ctx.fillText("10M",x(10)-14,bottom+20);ctx.fillText("20M",x(20)-20,bottom+20);
}
function choose(k){state.kind=k;$("metric-select").value=k;document.querySelectorAll(".solution-card").forEach(c=>c.classList.toggle("selected",c.dataset.solution===k));syncModelControls();updateControlLabels();updateComparison();run();}
$("mass-input").addEventListener("input",updateCalc);$("mass-range").addEventListener("input",()=>{$("mass-input").value=$("mass-range").value;updateCalc()});
$("metric-select").addEventListener("change",e=>choose(e.target.value));
$("spin-range").addEventListener("input",e=>{state.a=Number(e.target.value);updateControlLabels();updateComparison()});
$("charge-range").addEventListener("input",e=>{state.q=Number(e.target.value);updateControlLabels();updateComparison()});
$("impact-range").addEventListener("input",e=>{state.L=Number(e.target.value);updateControlLabels()});
$("start-range").addEventListener("input",e=>{state.r0=Number(e.target.value);updateControlLabels()});
$("object-select").addEventListener("change",e=>{state.object=e.target.value;state.photon=e.target.value==="photon";});
$("trajectory-select").addEventListener("change",e=>{state.trajectory=e.target.value;updateControlLabels();});
$("run-button").addEventListener("click",run);
$("reset-button").addEventListener("click",()=>{state.a=.5;state.q=.3;state.L=3.0;state.r0=12;state.photon=false;$("spin-range").value=.5;$("charge-range").value=.3;$("impact-range").value=3.0;$("start-range").value=12;$("object-select").value="asteroid";state.object="asteroid";state.trajectory="angular";$("trajectory-select").value="angular";state.photon=false;updateControlLabels();run();});
function compareFour(){
 const models=["schwarzschild","kerr","rn","kn"],colors=["#d6a15f","#80a8cf","#a6bc8e","#d18b82"];
 const results=models.map(kind=>({kind,result:BlackHolePhysics.integrate({kind,a:state.a,q:state.q,L:effectiveL(),r0:state.r0,photon:state.photon})}));
 updateComparison();
 const c=$("orbit-canvas"),ctx=c.getContext("2d"),w=c.width,h=c.height,cx=w/2,cy=h/2;
 drawOrbit(null);
 const scale=Math.min(w,h)*.43/Math.max(state.r0*1.25,3);
 results.forEach((entry,i)=>{
   const H=horizonData(entry.kind,entry.kind==="kerr"||entry.kind==="kn"?state.a:0,entry.kind==="rn"||entry.kind==="kn"?state.q:0);
   if(H.exists){ctx.beginPath();ctx.arc(cx,cy,H.outer*scale,0,Math.PI*2);ctx.strokeStyle=colors[i]+"88";ctx.lineWidth=1.4;ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([]);}
   if(entry.result.ok){ctx.beginPath();entry.result.points.forEach((pt,j)=>{const x=cx+pt.x*scale,y=cy-pt.z*scale;j?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle=colors[i];ctx.lineWidth=2.2;ctx.stroke();}
 });
 $("plot-title").textContent="Same initial data / Four spacetime metrics";
 $("solver-status").textContent="4 MODELS INTEGRATED";
 $("lab-note").textContent="Four independent numerical integrations using the same initial radius, angular momentum, object type, and E = 1 in geometrized units. The models differ in their spin and charge parameters. Curves are equatorial neutral geodesics; each is terminated just outside its own Boyer–Lindquist outer horizon. The comparison is not a claim that all coordinate systems or physical parameters are observationally identical.";
 $("steps-output").textContent=results.filter(x=>x.result.ok).length+"/4";
 $("final-output").textContent="Four paths";
}
$("compare-button").addEventListener("click",compareFour);
document.querySelectorAll("[data-pick]").forEach(b=>b.addEventListener("click",()=>{choose(b.dataset.pick);$("laboratory").scrollIntoView({behavior:"smooth"})}));
$("menu-toggle").addEventListener("click",()=>document.querySelector(".nav").classList.toggle("open"));
document.querySelectorAll(".nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".nav").classList.remove("open")));
updateCalc();updateControlLabels();syncModelControls();updateComparison();drawPotential();updateClock();run();
})();