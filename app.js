(() => {
"use strict";
const $ = id => document.getElementById(id);
const state = {kind:"schwarzschild",a:.5,q:.3,L:3,r0:12,photon:false,trajectory:"angular",object:"asteroid",result:null,comparison:null};
const names = {schwarzschild:"Schwarzschild",kerr:"Kerr",rn:"Reissner–Nordström",kn:"Kerr–Newman"};
const colors = {schwarzschild:0xd6a15f,kerr:0x80a8cf,rn:0xa6bc8e,kn:0xd18b82};
const fmt = (v,n=3) => Number.isFinite(v) ? v.toFixed(n) : "—";
const params = () => BlackHolePhysics.parameters(state.kind,state.a,state.q);
const effectiveL = () => state.trajectory === "radial" ? 0 : state.L;
const horizonData = (kind,a,q) => BlackHolePhysics.horizons(kind,a,q);

function setStatus(label,color="#92b69a") {
  const el=$("solver-status"); el.textContent=label; el.style.color=color;
}
function updateCalc() {
  const m=Math.max(.001,Number($("mass-input").value)||10);
  $("mass-range").value=Math.min(1000000,Math.max(1,m));
  $("radius-result").innerHTML=fmt(BlackHolePhysics.schwarzschildRadiusKm(m),2)+' <small>km</small>';
  $("time-result").innerHTML=fmt(BlackHolePhysics.lightCrossingMicroseconds(m),1)+' <small>μs</small>';
}
function updateControlLabels() {
  $("spin-value").textContent="a / M = "+fmt(state.a,2);
  $("charge-value").textContent="Q / M = "+fmt(state.q,2);
  $("impact-value").textContent="L / M = "+fmt(effectiveL(),2);
  $("impact-range").disabled=state.trajectory==="radial";
  $("impact-range").style.opacity=state.trajectory==="radial"?".35":"1";
  $("start-value").textContent="r₀ / M = "+fmt(state.r0,1);
}
function syncModelControls() {
  const k=state.kind;
  $("spin-range").disabled=k==="schwarzschild"||k==="rn";
  $("charge-range").disabled=k==="schwarzschild"||k==="kerr";
  $("spin-range").style.opacity=$("spin-range").disabled?".35":"1";
  $("charge-range").style.opacity=$("charge-range").disabled?".35":"1";
}
function updateComparison() {
  const vals=["schwarzschild","kerr","rn","kn"].map(k=>{
    const a=k==="kerr"||k==="kn"?state.a:0;
    const q=k==="rn"||k==="kn"?state.q:0;
    return {k,H:horizonData(k,a,q)};
  });
  $("comparison-grid").innerHTML=vals.map(v=>'<div class="comparison-item"><span>'+names[v.k].toUpperCase()+'</span><b>'+(v.H.exists?fmt(v.H.outer)+" M":"No horizon")+'</b><small>'+(v.H.exists?(v.H.extremal?"Extremal outer horizon":"Outer horizon"):"Over-extremal parameter domain")+'</small></div>').join("");
}
function updateClock() {
  const ratio=Number($("clock-range").value),rate=Math.sqrt(Math.max(0,1-1/ratio));
  $("clock-radius-label").textContent="r / rₛ = "+fmt(ratio,2);
  $("clock-result").textContent=fmt(rate,3);
  $("clock-percent").textContent=fmt(rate*100,1)+"% of distant clock rate";
}
function drawPotential() {
  const c=$("potential-canvas"),ctx=c.getContext("2d"),w=c.width,h=c.height;
  ctx.clearRect(0,0,w,h);ctx.fillStyle="#111316";ctx.fillRect(0,0,w,h);
  const left=55,right=w-20,top=20,bottom=h-35,x=r=>left+(r-2)/18*(right-left),y=v=>bottom-(v+.12)/1.15*(bottom-top);
  ctx.strokeStyle="#ffffff20";ctx.lineWidth=1;
  for(let i=0;i<5;i++){const yy=top+i*(bottom-top)/4;ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.stroke();}
  ctx.strokeStyle="#d66d5f";ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(x(2),top);ctx.lineTo(x(2),bottom);ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle="#d6a15f";ctx.lineWidth=2;ctx.beginPath();let started=false;
  for(let r=2.12;r<=20;r+=.08){const v=(1-2/r)*(1+9/(r*r)),yy=y(v);if(!Number.isFinite(yy))continue;started?ctx.lineTo(x(r),yy):ctx.moveTo(x(r),yy);started=true;}
  ctx.stroke();ctx.fillStyle="#a0a3a8";ctx.font="12px 'DM Mono'";
  ctx.fillText("2M",x(2)-7,bottom+20);ctx.fillText("10M",x(10)-14,bottom+20);ctx.fillText("20M",x(20)-20,bottom+20);
}

/* Three-dimensional renderer. The computed equatorial coordinates are embedded in 3D;
   the horizon shell and accretion-disk guide are explicitly schematic. */
const scene3D = (() => {
  let renderer,scene,camera,root,marker,trajectoryPoints=[],playing=false,progress=0,lastTime=0;
  let azimuth=-.82,polar=1.03,distance=13,drag=null,activeKind="schwarzschild",resizeObserver=null;
  const host=$("orbit-3d"),scale=.5;
  const reducedMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const worldPoint=p=>new THREE.Vector3(p.x*scale,p.z*scale,0);
  function clearRoot() {
    if(!root)return;
    while(root.children.length){
      const obj=root.children[0];root.remove(obj);
      obj.traverse?.(child=>{
        if(child.geometry)child.geometry.dispose();
        if(child.material){const mats=Array.isArray(child.material)?child.material:[child.material];mats.forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}
      });
    }
  }
  function lineLoop(radius,color,opacity=.22) {
    const pts=[];for(let i=0;i<181;i++){const a=i/180*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(a)*radius,Math.sin(a)*radius,0));}
    const g=new THREE.BufferGeometry().setFromPoints(pts);
    return new THREE.Line(g,new THREE.LineBasicMaterial({color,transparent:true,opacity}));
  }
  function addStars() {
    let seed=731;const random=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
    const positions=[];
    for(let i=0;i<850;i++){
      const z=random()*2-1,a=random()*Math.PI*2,r=24+random()*32,s=Math.sqrt(1-z*z);
      positions.push(r*s*Math.cos(a),r*s*Math.sin(a),r*z);
    }
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0x8b929c,size:.055,transparent:true,opacity:.72,sizeAttenuation:true})));
  }
  function setCamera() {
    camera.position.set(distance*Math.sin(polar)*Math.cos(azimuth),distance*Math.sin(polar)*Math.sin(azimuth),distance*Math.cos(polar));
    camera.lookAt(0,0,0);
  }
  function init() {
    if(!host)return;
    if(!window.THREE||!THREE.WebGLRenderer){host.innerHTML='<div class="scene-fallback"><strong>3D renderer unavailable</strong><span>Enable WebGL or use a modern browser. The numerical experiment remains available in the data export.</span></div>';return;}
    try{
      scene=new THREE.Scene();scene.background=new THREE.Color(0x090a0c);scene.fog=new THREE.FogExp2(0x090a0c,.009);
      camera=new THREE.PerspectiveCamera(44,1,.1,150);camera.up.set(0,0,1);setCamera();
      renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
      if("outputColorSpace" in renderer)renderer.outputColorSpace=THREE.SRGBColorSpace;
      host.innerHTML="";host.appendChild(renderer.domElement);renderer.domElement.setAttribute("aria-label","Interactive three-dimensional black-hole geodesic simulation");
      scene.add(new THREE.AmbientLight(0x9aa4b3,.8));
      const key=new THREE.PointLight(0xffd3a0,2.1,70);key.position.set(-5,-4,8);scene.add(key);
      const rim=new THREE.PointLight(0x5b83ad,1.2,55);rim.position.set(5,4,-3);scene.add(rim);
      addStars();root=new THREE.Group();scene.add(root);
      renderer.domElement.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);});
      renderer.domElement.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};azimuth-=dx*.006;polar=Math.max(.18,Math.min(1.48,polar+dy*.006));setCamera();});
      const stopDrag=()=>{drag=null;};renderer.domElement.addEventListener("pointerup",stopDrag);renderer.domElement.addEventListener("pointercancel",stopDrag);
      renderer.domElement.addEventListener("wheel",e=>{e.preventDefault();distance=Math.max(5,Math.min(32,distance+e.deltaY*.012));setCamera();},{passive:false});
      if(window.ResizeObserver){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);}else window.addEventListener("resize",resize);
      resize();requestAnimationFrame(animate);
    }catch(err){host.innerHTML='<div class="scene-fallback"><strong>3D initialization failed</strong><span>'+String(err.message||err)+'</span></div>';}
  }
  function resize() {
    if(!renderer||!camera)return;
    const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  function buildBase(horizons,kind,a,q,r0) {
    clearRoot();
    root.add(lineLoop(1.25,0x59616d,.18),lineLoop(2.5,0x59616d,.18),lineLoop(4,0x59616d,.14),lineLoop(6,0x59616d,.11));
    const axes=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-7,0,0),new THREE.Vector3(7,0,0),new THREE.Vector3(0,-7,0),new THREE.Vector3(0,7,0)]);
    root.add(new THREE.LineSegments(axes,new THREE.LineDashedMaterial({color:0x68717d,dashSize:.12,gapSize:.12,transparent:true,opacity:.4})));
    const outer=Math.max(.08,(horizons.outer||2)*scale);
    const hole=new THREE.Mesh(new THREE.SphereGeometry(outer,56,40),new THREE.MeshStandardMaterial({color:0x010203,roughness:.28,metalness:.12,emissive:0x090705,emissiveIntensity:.22}));
    hole.scale.set(1,1,kind==="kerr"||kind==="kn"?Math.max(.78,1-.12*a):1);root.add(hole);
    const horizonWire=new THREE.Mesh(new THREE.SphereGeometry(outer*1.012,48,32),new THREE.MeshBasicMaterial({color:0xd66d5f,wireframe:true,transparent:true,opacity:.16}));
    horizonWire.scale.copy(hole.scale);root.add(horizonWire);
    const disk=new THREE.Mesh(new THREE.RingGeometry(outer*1.28,Math.max(outer*2.6,1.9),128),new THREE.MeshBasicMaterial({color:0xd6a15f,side:THREE.DoubleSide,transparent:true,opacity:.12,depthWrite:false}));
    disk.position.z=-.035;root.add(disk);
    const innerDisk=new THREE.Mesh(new THREE.RingGeometry(outer*1.32,Math.max(outer*1.65,1.25),128),new THREE.MeshBasicMaterial({color:0xf0c58e,side:THREE.DoubleSide,transparent:true,opacity:.22,depthWrite:false}));
    innerDisk.position.z=-.02;root.add(innerDisk);
    const photonReference=lineLoop(1.5,0xe0b77f,.25);photonReference.material.transparent=true;
    if(kind==="schwarzschild"&&Math.abs(a)<1e-8&&Math.abs(q)<1e-8){photonReference.scale.setScalar(1);root.add(photonReference);}
    const axisLabel=(text,x,y,z,color=0x9da4ae)=>{
      const canvas=document.createElement("canvas");canvas.width=256;canvas.height=64;const ctx=canvas.getContext("2d");
      ctx.clearRect(0,0,256,64);ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.font="22px monospace";ctx.fillText(text,8,40);
      const tex=new THREE.CanvasTexture(canvas);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));
      sprite.position.set(x,y,z);sprite.scale.set(2.2,.55,1);root.add(sprite);
    };
    axisLabel("r / M",r0*scale*.72,-.35,.12,0xd6a15f);
    axisLabel("equatorial plane",-.9,-5.7,.12,0x7f8996);
    const markerGeo=new THREE.SphereGeometry(.105,20,16);
    marker=new THREE.Mesh(markerGeo,new THREE.MeshStandardMaterial({color:0xffd39b,emissive:0xd68d39,emissiveIntensity:1.2,roughness:.28}));
    root.add(marker);
  }
  function addPath(points,color,width=2) {
    if(!points||points.length<2)return;
    const vectors=points.map(worldPoint),geometry=new THREE.BufferGeometry().setFromPoints(vectors);
    const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color,transparent:true,opacity:.94}));
    root.add(line);
  }
  function render(result,comparisons) {
    if(!renderer||!root)return;
    const p=params(),H=result?.horizons||horizonData(state.kind,p.a,p.q);
    buildBase(H,state.kind,p.a,p.q,state.r0);
    trajectoryPoints=result&&result.ok?result.points:[];
    if(comparisons&&comparisons.length){
      comparisons.forEach(entry=>{if(entry.result&&entry.result.ok)addPath(entry.result.points,colors[entry.kind]);});
    }else if(result&&result.ok)addPath(result.points,colors[state.kind]);
    progress=0;playing=!!(trajectoryPoints.length>1)&&!reducedMotion;
    if(trajectoryPoints.length){marker.position.copy(worldPoint(trajectoryPoints[0]));}
    $("scene-play").textContent=playing?"Pause":"Play trajectory";
    $("scene-readout").textContent=trajectoryPoints.length?"Computed equatorial geodesic · drag to orbit · scroll to zoom":"Run an experiment to generate a geodesic.";
  }
  function animate(time) {
    requestAnimationFrame(animate);
    if(!renderer||!scene)return;
    const dt=lastTime?Math.min(.05,(time-lastTime)/1000):0;lastTime=time;
    if(playing&&trajectoryPoints.length>1){
      progress+=dt*.095;
      if(progress>=1){progress=1;playing=false;$("scene-play").textContent="Replay trajectory";}
      const f=progress*(trajectoryPoints.length-1),i=Math.min(trajectoryPoints.length-2,Math.floor(f)),t=f-i;
      const a=worldPoint(trajectoryPoints[i]),b=worldPoint(trajectoryPoints[i+1]);marker.position.copy(a.lerp(b,t));
    }
    renderer.render(scene,camera);
  }
  function togglePlay() {
    if(!trajectoryPoints.length)return;
    if(progress>=1)progress=0;
    playing=!playing;$("scene-play").textContent=playing?"Pause":"Play trajectory";
  }
  function resetView(){azimuth=-.82;polar=1.03;distance=13;setCamera();}
  function isReady(){return !!renderer;}
  init();
  return {render,togglePlay,resetView,isReady};
})();

function run() {
  const p=params();setStatus("INTEGRATING","#d6a15f");
  const result=BlackHolePhysics.integrate({kind:state.kind,a:p.a,q:p.q,L:effectiveL(),r0:state.r0,photon:state.photon});
  state.result=result;state.comparison=null;
  if(!result.ok){
    setStatus("INVALID INITIAL DATA","#d66d5f");$("lab-note").textContent=result.error;
    $("steps-output").textContent="—";$("final-output").textContent="—";scene3D.render(null,null);return;
  }
  setStatus("INTEGRATION COMPLETE");
  $("plot-title").textContent=names[state.kind]+" / 3D equatorial geodesic";
  $("horizon-output").textContent=fmt(result.horizons.outer)+" M";
  $("inner-output").textContent=result.horizons.inner>1e-7?fmt(result.horizons.inner)+" M":"—";
  $("steps-output").textContent=result.steps.toLocaleString();
  $("final-output").textContent=fmt(result.finalRadius)+" M";
  $("lab-note").textContent=(state.photon?"Null geodesic":"Timelike geodesic")+" · "+(state.photon?"photon":"neutral "+state.object+" in point-particle approximation")+" · equatorial plane · RK4. The 3D path embeds the computed (r, φ) trajectory in the equatorial plane. The horizon shell and disk are visual guides, not a numerical-relativity rendering. Playback advances uniformly through stored samples and is not a physical-time clock. Boyer–Lindquist integration stops just outside r = "+fmt(result.stopRadius,3)+" M.";
  scene3D.render(result,null);
  $("scene-legend").innerHTML='<span><i class="legend-path"></i> '+names[state.kind]+' geodesic</span><span><i class="legend-horizon"></i> Horizon guide</span><span><i class="legend-disk"></i> Schematic disk</span><span>Visual guides are not solved matter.</span>';
}
function compareFour() {
  const models=["schwarzschild","kerr","rn","kn"];
  const results=models.map(kind=>{
    const a=kind==="kerr"||kind==="kn"?state.a:0,q=kind==="rn"||kind==="kn"?state.q:0;
    return {kind,result:BlackHolePhysics.integrate({kind,a,q,L:effectiveL(),r0:state.r0,photon:state.photon})};
  });
  state.comparison=results;updateComparison();
  const selected=results.find(entry=>entry.kind===state.kind);
  if(selected&&selected.result.ok){
    state.result=selected.result;
    $("horizon-output").textContent=fmt(selected.result.horizons.outer)+" M";
    $("inner-output").textContent=selected.result.horizons.inner>1e-7?fmt(selected.result.horizons.inner)+" M":"—";
  }
  scene3D.render(state.result,results);
  $("scene-legend").innerHTML=results.map(entry=>'<span><i style="background:#'+colors[entry.kind].toString(16).padStart(6,"0")+'"></i> '+names[entry.kind]+'</span>').join("")+'<span>Four numerical equatorial paths</span>';
  $("plot-title").textContent="Same initial data / four spacetime metrics";
  setStatus(results.every(x=>x.result.ok)?"4 MODELS INTEGRATED":"PARTIAL COMPARISON",results.every(x=>x.result.ok)?"#92b69a":"#d6a15f");
  $("lab-note").textContent="Four independent integrations share E = 1, initial radius, angular momentum and particle type. Spin and charge differ by metric family. Curves are neutral equatorial geodesics; each stops outside its own Boyer–Lindquist outer horizon. This controlled comparison is not an assertion of identical observational preparation.";
  $("steps-output").textContent=results.filter(x=>x.result.ok).length+"/4";
  $("final-output").textContent="Four paths";
}
function choose(k) {
  state.kind=k;$("metric-select").value=k;
  document.querySelectorAll(".solution-card").forEach(c=>c.classList.toggle("selected",c.dataset.solution===k));
  syncModelControls();updateControlLabels();updateComparison();run();
}
function exportCSV() {
  if(!state.result||!state.result.ok){$("lab-note").textContent="Run a valid integration before exporting trajectory data.";return;}
  const rows=[["sample","affine_parameter","r_over_M","phi_rad","x_over_M","z_over_M"],...state.result.points.map((p,i)=>[i,p.lambda,p.r,p.phi,p.x,p.z])];
  const csv=rows.map(row=>row.map(v=>String(v)).join(",")).join("\n");
  downloadFile(csv,"blackhole-"+state.kind+"-trajectory.csv","text/csv;charset=utf-8");
}
function exportJSON() {
  if(!state.result||!state.result.ok){$("lab-note").textContent="Run a valid integration before exporting experiment data.";return;}
  const payload={project:"BLACKHOLE Mathematical Laboratory",model:state.kind,parameters:{a:state.result.parameters.a,q:state.result.parameters.q,E:state.result.energy,L:state.result.angularMomentum,r0:state.r0,photon:state.photon},units:"G = c = M = 1",method:"fixed-step fourth-order Runge–Kutta",horizons:state.result.horizons,steps:state.result.steps,samples:state.result.samples,stepSize:state.result.stepSize,finalRadius:state.result.finalRadius,coordinateLimit:"Boyer–Lindquist integration terminates just outside the outer horizon.",points:state.result.points};
  downloadFile(JSON.stringify(payload,null,2),"blackhole-"+state.kind+"-experiment.json","application/json");
}
function downloadFile(content,name,type) {
  const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function applyPreset(name) {
  if(name==="radial"){state.trajectory="radial";$("trajectory-select").value="radial";state.L=0;state.photon=false;state.object="asteroid";$("object-select").value="asteroid";}
  if(name==="flyby"){state.trajectory="angular";$("trajectory-select").value="angular";state.L=4.4;state.photon=false;state.object="asteroid";$("object-select").value="asteroid";}
  if(name==="photon"){state.trajectory="angular";$("trajectory-select").value="angular";state.L=4;state.photon=true;state.object="photon";$("object-select").value="photon";}
  $("impact-range").value=state.L;updateControlLabels();run();
}

$("clock-range").addEventListener("input",updateClock);
$("mass-input").addEventListener("input",updateCalc);
$("mass-range").addEventListener("input",()=>{$("mass-input").value=$("mass-range").value;updateCalc();});
$("metric-select").addEventListener("change",e=>choose(e.target.value));
$("spin-range").addEventListener("input",e=>{state.a=Number(e.target.value);updateControlLabels();updateComparison();});
$("charge-range").addEventListener("input",e=>{state.q=Number(e.target.value);updateControlLabels();updateComparison();});
$("impact-range").addEventListener("input",e=>{state.L=Number(e.target.value);updateControlLabels();});
$("start-range").addEventListener("input",e=>{state.r0=Number(e.target.value);updateControlLabels();});
$("object-select").addEventListener("change",e=>{state.object=e.target.value;state.photon=e.target.value==="photon";});
$("trajectory-select").addEventListener("change",e=>{state.trajectory=e.target.value;updateControlLabels();});
$("run-button").addEventListener("click",run);
$("reset-button").addEventListener("click",()=>{
  state.kind="schwarzschild";state.a=.5;state.q=.3;state.L=3;state.r0=12;state.photon=false;state.object="asteroid";state.trajectory="angular";
  $("metric-select").value=state.kind;$("spin-range").value=.5;$("charge-range").value=.3;$("impact-range").value=3;$("start-range").value=12;
  $("object-select").value="asteroid";$("trajectory-select").value="angular";updateControlLabels();syncModelControls();choose("schwarzschild");
});
$("compare-button").addEventListener("click",compareFour);
$("scene-play").addEventListener("click",()=>scene3D.togglePlay());
$("scene-reset").addEventListener("click",()=>scene3D.resetView());
$("export-csv").addEventListener("click",exportCSV);
$("export-json").addEventListener("click",exportJSON);
document.querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",()=>applyPreset(b.dataset.preset)));
document.querySelectorAll("[data-pick]").forEach(b=>b.addEventListener("click",()=>{choose(b.dataset.pick);$("laboratory").scrollIntoView({behavior:"smooth"});}));
$("menu-toggle").addEventListener("click",()=>{const nav=document.querySelector(".nav"),open=nav.classList.toggle("open");$("menu-toggle").setAttribute("aria-expanded",String(open));});
document.querySelectorAll(".nav a").forEach(a=>a.addEventListener("click",()=>{document.querySelector(".nav").classList.remove("open");$("menu-toggle").setAttribute("aria-expanded","false");}));
updateCalc();updateControlLabels();syncModelControls();updateComparison();drawPotential();updateClock();run();
})();