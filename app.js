
const canvas = document.querySelector("#carCanvas");
const host = document.querySelector(".hero-stage");

async function startAPEX() {
  if (!canvas || !host) {
    console.error("APEX: Canvas or hero stage not found.");
    return;
  }

  let THREE;

  try {
    THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
  } catch (e) {
    try {
      THREE = await import("https://unpkg.com/three@0.160.0/build/three.module.js");
    } catch (error) {
      console.error("APEX: Three.js failed to load.", error);
      return;
    }
  }

  // SCENE
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    38,
    1,
    0.1,
    100
  );

  camera.position.set(5.5, 3, 7);
  camera.lookAt(0, 0.6, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // LIGHTING
  scene.add(new THREE.HemisphereLight(0xdce8ff, 0x16121a, 2));

  const keyLight = new THREE.DirectionalLight(0xffffff, 4);
  keyLight.position.set(4, 7, 5);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const redLight = new THREE.PointLight(0xff1724, 65, 15);
  redLight.position.set(-4, 2, -3);
  scene.add(redLight);

  const blueLight = new THREE.PointLight(0x526dff, 35, 12);
  blueLight.position.set(3, 2, -4);
  scene.add(blueLight);

  // MATERIALS
  const paint = new THREE.MeshStandardMaterial({
    color: 0xb9c1cc,
    metalness: 0.85,
    roughness: 0.23
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x111b29,
    metalness: 0.55,
    roughness: 0.12,
    transparent: true,
    opacity: 0.94
  });

  const dark = new THREE.MeshStandardMaterial({
    color: 0x101216,
    metalness: 0.65,
    roughness: 0.3
  });

  const rubber = new THREE.MeshStandardMaterial({
    color: 0x050505,
    roughness: 0.9
  });

  const alloy = new THREE.MeshStandardMaterial({
    color: 0xc5ccd5,
    metalness: 0.95,
    roughness: 0.2
  });

  const red = new THREE.MeshBasicMaterial({
    color: 0xff2634
  });

  const car = new THREE.Group();
  scene.add(car);

  function mesh(geometry, material, parent, x, y, z) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }

  // CAR BODY
  const body = mesh(
    new THREE.BoxGeometry(4.3, 0.65, 1.9),
    paint,
    car,
    0, 0.7, 0
  );

  // Hood
  const hood = mesh(
    new THREE.BoxGeometry(1.45, 0.22, 1.86),
    paint,
    car,
    1.35, 1.05, 0
  );
  hood.rotation.z = -0.06;

  // Rear deck
  mesh(
    new THREE.BoxGeometry(0.95, 0.22, 1.85),
    paint,
    car,
    -1.55, 1.03, 0
  );

  // Cabin
  const cabin = mesh(
    new THREE.BoxGeometry(2.05, 0.72, 1.5),
    glass,
    car,
    -0.15, 1.35, 0
  );
  cabin.rotation.z = -0.08;

  // Roof
  mesh(
    new THREE.BoxGeometry(1.15, 0.09, 1.48),
    dark,
    car,
    -0.12, 1.73, 0
  );

  // Front splitter and rear diffuser
  mesh(
    new THREE.BoxGeometry(0.55, 0.1, 2.05),
    dark,
    car,
    2.25, 0.43, 0
  );

  mesh(
    new THREE.BoxGeometry(0.55, 0.13, 1.9),
    dark,
    car,
    -2.2, 0.42, 0
  );

  // Side skirts
  for (const z of [-0.98, 0.98]) {
    mesh(
      new THREE.BoxGeometry(2.9, 0.12, 0.1),
      dark,
      car,
      0, 0.43, z
    );
  }

  // WHEELS
  const wheels = [];

  function createWheel(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0.48, z);
    car.add(group);

    const tire = mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.28, 40),
      rubber,
      group,
      0, 0, 0
    );
    tire.rotation.x = Math.PI / 2;

    const rim = mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.3, 32),
      alloy,
      group,
      0, 0, 0
    );
    rim.rotation.x = Math.PI / 2;

    for (let i = 0; i < 10; i++) {
      const spoke = mesh(
        new THREE.BoxGeometry(0.035, 0.38, 0.035),
        dark,
        group,
        0, 0, 0
      );
      spoke.rotation.z = i * Math.PI / 5;
    }

    wheels.push(group);
  }

  createWheel(-1.45, -0.98);
  createWheel(-1.45, 0.98);
  createWheel(1.45, -0.98);
  createWheel(1.45, 0.98);

  // LIGHT SIGNATURE
  for (const z of [-0.65, 0.65]) {
    mesh(
      new THREE.BoxGeometry(0.35, 0.055, 0.12),
      red,
      car,
      2.18, 0.87, z
    );
  }

  mesh(
    new THREE.BoxGeometry(0.05, 0.07, 1.3),
    red,
    car,
    -2.18, 0.82, 0
  );

  // FLOOR
  const floor = mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({
      color: 0x090a0d,
      roughness: 0.8
    }),
    scene,
    0, -0.04, 0
  );
  floor.rotation.x = -Math.PI / 2;

  // RED LIGHT RING
  const ring = mesh(
    new THREE.TorusGeometry(3.1, 0.018, 8, 120),
    red,
    scene,
    0, 0.02, 0
  );
  ring.rotation.x = Math.PI / 2;

  // RESPONSIVE SIZE
  function resize() {
    const width = Math.max(host.clientWidth, 1);
    const height = Math.max(host.clientHeight, 1);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
  }

  window.addEventListener("resize", resize);
  resize();

  // POINTER INTERACTION
  let mouseX = 0;
  let mouseY = 0;
  let smoothX = 0;
  let smoothY = 0;

  host.addEventListener("pointermove", event => {
    const rect = host.getBoundingClientRect();

    mouseX = (event.clientX - rect.left) / rect.width - 0.5;
    mouseY = (event.clientY - rect.top) / rect.height - 0.5;
  });

  host.addEventListener("pointerleave", () => {
    mouseX = 0;
    mouseY = 0;
  });

  // SCROLL MOTION
  let scrollProgress = 0;

  window.addEventListener("scroll", () => {
    const max = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );

    scrollProgress = window.scrollY / max;
  }, { passive: true });

  // ANIMATION LOOP
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    smoothX += (mouseX - smoothX) * 0.035;
    smoothY += (mouseY - smoothY) * 0.035;

    car.rotation.y =
      Math.sin(time * 0.25) * 0.04 +
      smoothX * 0.35 +
      scrollProgress * 0.5;

    car.rotation.x = -smoothY * 0.05;

    car.position.y = Math.sin(time * 0.8) * 0.025;

    camera.position.x = 5.5 + smoothX * 0.6;
    camera.position.y = 3 - smoothY * 0.25;
    camera.lookAt(0, 0.8, 0);

    ring.rotation.z = time * 0.12;

    redLight.intensity = 60 + Math.sin(time * 2) * 12;

    renderer.render(scene, camera);
  }

  animate();

  console.log("APEX 001: 3D ENGINE ONLINE");
}

// TEXT AND SCROLL ANIMATIONS
function startMotion() {
  if (!window.gsap) {
    console.warn("GSAP unavailable. Basic 3D scene will still work.");
    document.querySelectorAll(".reveal").forEach(el => {
      el.style.opacity = 1;
      el.style.transform = "none";
    });
    return;
  }

  if (window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray(".reveal").forEach(element => {
      gsap.fromTo(
        element,
        { opacity: 0, y: 55 },
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true
          }
        }
      );
    });
  }

  gsap.from(".hero-title span", {
    y: 110,
    opacity: 0,
    stagger: 0.16,
    duration: 1.2,
    ease: "power4.out",
    delay: 0.2
  });

  gsap.from(".hero-eyebrow", {
    x: -30,
    opacity: 0,
    duration: 0.9,
    delay: 0.1
  });

  gsap.from(".hero-bottom", {
    y: 25,
    opacity: 0,
    duration: 1,
    delay: 0.8
  });

  gsap.from(".hero-stage", {
    opacity: 0,
    duration: 1.6,
    delay: 0.3
  });
}

startAPEX();
startMotion();
