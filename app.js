import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas = document.querySelector("#carCanvas");
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x08090b, 0.035);

const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(5.4, 3.0, 7.6);
camera.lookAt(0, 0.55, 0);

const renderer = new THREE.WebGLRenderer({
  canvas, antialias: true, alpha: true, powerPreference: "high-performance"
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;

scene.add(new THREE.HemisphereLight(0x9aa8c0, 0x171116, 2.0));

const key = new THREE.DirectionalLight(0xffffff, 4.2);
key.position.set(3, 7, 5);
scene.add(key);

const redLight = new THREE.PointLight(0xff2424, 38, 12);
redLight.position.set(-4, 2, -3);
scene.add(redLight);

const rimLight = new THREE.PointLight(0x5b91ff, 24, 10);
rimLight.position.set(2, 3, -5);
scene.add(rimLight);

const car = new THREE.Group();
scene.add(car);

const paint = new THREE.MeshPhysicalMaterial({
  color: 0x9da5b0, metalness: 0.92, roughness: 0.22,
  clearcoat: 1, clearcoatRoughness: 0.12
});
const dark = new THREE.MeshStandardMaterial({
  color: 0x101318, metalness: 0.65, roughness: 0.34
});
const glass = new THREE.MeshPhysicalMaterial({
  color: 0x101a25, metalness: 0.4, roughness: 0.12,
  transmission: 0.08, transparent: true, opacity: 0.88
});
const red = new THREE.MeshBasicMaterial({ color: 0xff302b });
const rubber = new THREE.MeshStandardMaterial({ color: 0x08090b, roughness: 0.88 });
const alloy = new THREE.MeshStandardMaterial({ color: 0x9da4ad, metalness: 0.95, roughness: 0.2 });

function mesh(geometry, material, parent, x=0, y=0, z=0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x,y,z);
  parent.add(m);
  return m;
}

// Sculpted lower body, extruded across the car's width.
const bodyShape = new THREE.Shape();
bodyShape.moveTo(-2.35, 0.42);
bodyShape.lineTo(-2.08, 0.72);
bodyShape.lineTo(-1.25, 0.88);
bodyShape.lineTo(-0.55, 0.91);
bodyShape.lineTo(0.65, 0.89);
bodyShape.lineTo(1.75, 0.72);
bodyShape.lineTo(2.28, 0.56);
bodyShape.lineTo(2.3, 0.38);
bodyShape.lineTo(1.9, 0.28);
bodyShape.lineTo(-1.95, 0.28);
bodyShape.close();
const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
  depth: 1.72, bevelEnabled: true, bevelSegments: 3,
  steps: 1, bevelSize: 0.09, bevelThickness: 0.08, curveSegments: 8
});
bodyGeo.translate(0,0,-0.86);
mesh(bodyGeo, paint, car);

// Tapered cabin.
const cabinShape = new THREE.Shape();
cabinShape.moveTo(-1.18, 0.87);
cabinShape.lineTo(-0.62, 1.55);
cabinShape.quadraticCurveTo(-0.5,1.67,-0.28,1.67);
cabinShape.lineTo(0.65,1.59);
cabinShape.quadraticCurveTo(0.83,1.56,0.96,1.39);
cabinShape.lineTo(1.38,0.83);
cabinShape.close();
const cabinGeo = new THREE.ExtrudeGeometry(cabinShape,{
  depth:1.36,bevelEnabled:true,bevelSegments:3,bevelSize:.035,bevelThickness:.035
});
cabinGeo.translate(0,0,-.68);
mesh(cabinGeo, glass, car);

// Roof spine and side blades.
mesh(new THREE.BoxGeometry(1.05,.045,.12), dark, car, .05,1.63,0);
for (const z of [-.89,.89]) {
  const sill = mesh(new THREE.BoxGeometry(2.8,.11,.09), dark, car, -.05,.48,z);
  sill.rotation.z = -.035;
  const blade = mesh(new THREE.BoxGeometry(1.45,.055,.06), paint, car, .25,.79,z);
  blade.rotation.z = -.12;
}

// Front splitter and rear diffuser.
mesh(new THREE.BoxGeometry(.42,.09,1.95), dark, car, 2.22,.34,0);
mesh(new THREE.BoxGeometry(.55,.13,1.8), dark, car, -2.1,.32,0);

// Wheels with metallic hubs and brake discs.
function makeWheel(x,z) {
  const wheel = new THREE.Group();
  wheel.position.set(x,.48,z);
  car.add(wheel);
  const tire = mesh(new THREE.CylinderGeometry(.48,.48,.28,48), rubber, wheel);
  tire.rotation.x = Math.PI/2;
  const rim = mesh(new THREE.CylinderGeometry(.31,.31,.295,32), alloy, wheel);
  rim.rotation.x = Math.PI/2;
  const hub = mesh(new THREE.CylinderGeometry(.105,.105,.31,24), dark, wheel);
  hub.rotation.x = Math.PI/2;
  for(let i=0;i<10;i++){
    const spoke = mesh(new THREE.BoxGeometry(.035,.39,.035), alloy, wheel);
    spoke.position.y = .0;
    spoke.rotation.z = i*Math.PI/5;
  }
  const ring = mesh(new THREE.TorusGeometry(.36,.018,8,48), dark, wheel);
  ring.position.z = .15;
  return wheel;
}
makeWheel(-1.45,-.91); makeWheel(-1.45,.91);
makeWheel(1.45,-.91); makeWheel(1.45,.91);

// Front light strips and rear light bar.
for (const z of [-.59,.59]) {
  const lamp = mesh(new THREE.BoxGeometry(.34,.035,.13), red, car, 2.12,.66,z);
  lamp.rotation.y = z > 0 ? -.18 : .18;
}
mesh(new THREE.BoxGeometry(.045,.055,1.15), red, car, -2.28,.63,0);

// Mirrors.
for(const z of [-.82,.82]){
  const stalk=mesh(new THREE.BoxGeometry(.25,.035,.045),dark,car,.45,1.03,z);
  stalk.rotation.z=.15;
  mesh(new THREE.BoxGeometry(.2,.09,.13),paint,car,.55,1.08,z*1.08);
}

// Ground and subtle illuminated platform.
const floor = mesh(new THREE.PlaneGeometry(200,200), new THREE.MeshStandardMaterial({
  color:0x090a0d, roughness:.8, metalness:.25
}), scene,0,-.05,0);
floor.rotation.x=-Math.PI/2;

const platform = mesh(new THREE.CylinderGeometry(3.15,3.3,.12,96), dark, scene,0,.02,0);
const platformRing = mesh(new THREE.TorusGeometry(3.12,.018,8,120), red, scene,0,.09,0);
platformRing.rotation.x=Math.PI/2;

const grid = new THREE.GridHelper(30,40,0x383b42,0x24262c);
grid.position.y=-.035;
scene.add(grid);

const clock = new THREE.Clock();
let pointerX=0, pointerY=0, targetX=0, targetY=0;
let scrollAmount=0;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

window.addEventListener("pointermove", e => {
  pointerX=(e.clientX/window.innerWidth-.5);
  pointerY=(e.clientY/window.innerHeight-.5);
},{passive:true});

window.addEventListener("scroll",()=>{
  scrollAmount=Math.min(window.scrollY/window.innerHeight,1.4);
},{passive:true});

function resize(){
  const w=canvas.clientWidth || window.innerWidth;
  const h=canvas.clientHeight || window.innerHeight;
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.updateProjectionMatrix();
}
const resizeObserver=new ResizeObserver(resize);
resizeObserver.observe(canvas);
resize();

function animate(){
  requestAnimationFrame(animate);
  const t=clock.getElapsedTime();
  targetX += (pointerX-targetX)*.035;
  targetY += (pointerY-targetY)*.035;
  car.rotation.y = (reduced?0:Math.sin(t*.22)*.055) + targetX*.28;
  car.rotation.x = targetY*.045;
  car.position.y = reduced?0:Math.sin(t*.8)*.035;
  platformRing.rotation.z = reduced?0:t*.12;
  redLight.intensity=34+Math.sin(t*1.7)*8;
  camera.position.x=5.4+targetX*.65;
  camera.position.y=3.0-targetY*.25-scrollAmount*.18;
  camera.lookAt(0,.65,0);
  renderer.render(scene,camera);
}
animate();

// Navigation panel
const menuButton=document.querySelector("#menuButton");
const menuPanel=document.querySelector("#menuPanel");
menuButton.addEventListener("click",()=>{
  const open=menuPanel.classList.toggle("open");
  menuButton.classList.toggle("active",open);
  menuButton.setAttribute("aria-expanded",String(open));
  menuPanel.setAttribute("aria-hidden",String(!open));
});
menuPanel.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{
  menuPanel.classList.remove("open");
  menuButton.classList.remove("active");
  menuButton.setAttribute("aria-expanded","false");
  menuPanel.setAttribute("aria-hidden","true");
}));

// Scroll reveal and progress.
if(window.gsap && window.ScrollTrigger){
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray(".reveal").forEach(el=>{
    gsap.fromTo(el,{y:35,opacity:0},{y:0,opacity:1,duration:1,
      ease:"power3.out",scrollTrigger:{trigger:el,start:"top 88%",once:true}});
  });
  gsap.from(".hero-title span",{y:100,opacity:0,stagger:.13,duration:1.1,ease:"power4.out",delay:.2});
  gsap.from(".hero-eyebrow",{opacity:0,x:-20,duration:.8,delay:.1});
}
const progressBar=document.querySelector("#progressBar");
window.addEventListener("scroll",()=>{
  const max=document.documentElement.scrollHeight-window.innerHeight;
  progressBar.style.width=(max>0?window.scrollY/max*100:0)+"%";
},{passive:true});
