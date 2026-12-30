
async function startAPEX() {
  const canvas = document.querySelector("#carCanvas");

  if (!canvas) {
    document.body.insertAdjacentHTML("beforeend",
      '<div style="color:red">APEX ERROR: Canvas missing</div>');
    return;
  }

  try {
    const THREE = await import(
      "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
    );

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38, 1, 0.1, 100
    );
    camera.position.set(5.5, 3.1, 7);
    camera.lookAt(0, 0.65, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;

    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const key = new THREE.DirectionalLight(0xffffff, 3);
    key.position.set(4, 7, 5);
    scene.add(key);

    const redLight = new THREE.PointLight(0xff2020, 35, 9);
    redLight.position.set(-3, 2, -3);
    scene.add(redLight);

    const blueLight = new THREE.PointLight(0x477aff, 25, 8);
    blueLight.position.set(3, 2, 3);
    scene.add(blueLight);

    const car = new THREE.Group();
    scene.add(car);

    const paint = new THREE.MeshStandardMaterial({
      color: 0xb80d18,
      metalness: 0.85,
      roughness: 0.23
    });

    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x111820,
      metalness: 0.5,
      roughness: 0.12,
      transparent: true,
      opacity: 0.88
    });

    const black = new THREE.MeshStandardMaterial({
      color: 0x090909,
      metalness: 0.7,
      roughness: 0.35
    });

    const silver = new THREE.MeshStandardMaterial({
      color: 0xaaaaaa,
      metalness: 0.95,
      roughness: 0.2
    });

    function box(parent, size, pos, material) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(...size),
        material
      );
      mesh.position.set(...pos);
      parent.add(mesh);
      return mesh;
    }

    // Main body
    box(car, [4.2, 0.48, 1.85], [0, 0.67, 0], paint);
    box(car, [3.5, 0.22, 1.9], [0, 0.94, 0], black);

    // Sculpted cabin
    box(car, [2.05, 0.76, 1.48], [-0.12, 1.35, 0], glass);

    // Hood and rear deck
    box(car, [1.25, 0.16, 1.82], [1.35, 0.94, 0], paint);
    box(car, [0.9, 0.18, 1.82], [-1.58, 0.94, 0], paint);

    // Front splitter and rear diffuser
    box(car, [0.45, 0.12, 2.05], [2.12, 0.42, 0], black);
    box(car, [0.35, 0.14, 1.95], [-2.05, 0.43, 0], black);

    // Wheels
    for (const x of [-1.35, 1.35]) {
      for (const z of [-0.98, 0.98]) {
        const tire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.49, 0.49, 0.24, 32),
          black
        );
        tire.rotation.x = Math.PI / 2;
        tire.position.set(x, 0.52, z);
        car.add(tire);

        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.29, 0.29, 0.255, 24),
          silver
        );
        rim.rotation.x = Math.PI / 2;
        rim.position.set(x, 0.52, z * 1.01);
        car.add(rim);

        const hub = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.09, 0.27, 16),
          black
        );
        hub.rotation.x = Math.PI / 2;
        hub.position.set(x, 0.52, z * 1.02);
        car.add(hub);
      }
    }

    // Headlights
    const headlight = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 3
    });

    box(car, [0.07, 0.12, 0.48], [2.13, 0.78, -0.57], headlight);
    box(car, [0.07, 0.12, 0.48], [2.13, 0.78, 0.57], headlight);

    // Rear lights
    const tail = new THREE.MeshStandardMaterial({
      color: 0xff1010,
      emissive: 0xff0000,
      emissiveIntensity: 2.5
    });

    box(car, [0.06, 0.1, 1.3], [-2.13, 0.78, 0], tail);

    // Ground glow
    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(2.8, 64),
      new THREE.MeshBasicMaterial({
        color: 0x8e0710,
        transparent: true,
        opacity: 0.22
      })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.02;
    car.add(glow);

    car.position.y = 0.12;

    function resize() {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;

      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    window.addEventListener("resize", resize);
    resize();

    let targetX = 0;
    let targetY = 0;

    window.addEventListener("pointermove", e => {
      targetY = (e.clientX / window.innerWidth - 0.5) * 0.3;
      targetX = (e.clientY / window.innerHeight - 0.5) * 0.12;
    });

    function animate() {
      requestAnimationFrame(animate);

      car.rotation.y += (targetY - car.rotation.y) * 0.035;
      car.rotation.x += (targetX - car.rotation.x) * 0.035;

      renderer.render(scene, camera);
    }

    animate();

  } catch (error) {
    console.error("APEX 3D ERROR:", error);

    const message = document.createElement("div");
    message.textContent = "3D ENGINE ERROR: " + error.message;
    message.style.cssText =
      "position:fixed;bottom:10px;left:10px;right:10px;" +
      "z-index:999999;background:#300;color:white;padding:15px;" +
      "font:12px Arial;overflow-wrap:anywhere";

    document.body.appendChild(message);
  }
}

startAPEX();
