/* ================================================
   THREE-SCENE.JS
   3D Galaxy background with floating objects,
   particle system, dynamic lighting, and
   mouse-based camera movement.
   ================================================ */

(function () {
  "use strict";

  // ---- Scene Setup ----
  const canvas = document.querySelector("#bg");
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050510, 0.0018);

  const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    2000
  );
  camera.position.set(0, 0, 50);

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  // ---- Lighting ----
  const ambientLight = new THREE.AmbientLight(0x111133, 0.6);
  scene.add(ambientLight);

  // Primary point light (cyan)
  const pointLight1 = new THREE.PointLight(0x00f0ff, 2.5, 200);
  pointLight1.position.set(30, 30, 30);
  scene.add(pointLight1);

  // Secondary point light (purple)
  const pointLight2 = new THREE.PointLight(0x7b2ff7, 2, 200);
  pointLight2.position.set(-30, -20, 20);
  scene.add(pointLight2);

  // Accent point light (pink)
  const pointLight3 = new THREE.PointLight(0xff2d75, 1.5, 150);
  pointLight3.position.set(0, 40, -30);
  scene.add(pointLight3);

  // ---- Galaxy Particle System ----
  const galaxyParams = {
    count: 6000,
    radius: 120,
    branches: 5,
    spin: 1.2,
    randomness: 0.5,
    randomnessPower: 3,
    insideColor: 0x00f0ff,
    outsideColor: 0x7b2ff7,
  };

  let galaxyGeometry = null;
  let galaxyMaterial = null;
  let galaxyPoints = null;

  function generateGalaxy() {
    // Clean up previous galaxy
    if (galaxyPoints !== null) {
      galaxyGeometry.dispose();
      galaxyMaterial.dispose();
      scene.remove(galaxyPoints);
    }

    galaxyGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(galaxyParams.count * 3);
    const colors = new Float32Array(galaxyParams.count * 3);

    const insideColor = new THREE.Color(galaxyParams.insideColor);
    const outsideColor = new THREE.Color(galaxyParams.outsideColor);

    for (let i = 0; i < galaxyParams.count; i++) {
      const i3 = i * 3;
      const radius = Math.random() * galaxyParams.radius;
      const spinAngle = radius * galaxyParams.spin;
      const branchAngle =
        ((i % galaxyParams.branches) / galaxyParams.branches) * Math.PI * 2;

      const randomX =
        Math.pow(Math.random(), galaxyParams.randomnessPower) *
        (Math.random() < 0.5 ? 1 : -1) *
        galaxyParams.randomness *
        radius;
      const randomY =
        Math.pow(Math.random(), galaxyParams.randomnessPower) *
        (Math.random() < 0.5 ? 1 : -1) *
        galaxyParams.randomness *
        radius;
      const randomZ =
        Math.pow(Math.random(), galaxyParams.randomnessPower) *
        (Math.random() < 0.5 ? 1 : -1) *
        galaxyParams.randomness *
        radius;

      positions[i3] =
        Math.cos(branchAngle + spinAngle) * radius + randomX;
      positions[i3 + 1] = randomY;
      positions[i3 + 2] =
        Math.sin(branchAngle + spinAngle) * radius + randomZ;

      // Color gradient from inside to outside
      const mixedColor = insideColor
        .clone()
        .lerp(outsideColor, radius / galaxyParams.radius);
      colors[i3] = mixedColor.r;
      colors[i3 + 1] = mixedColor.g;
      colors[i3 + 2] = mixedColor.b;
    }

    galaxyGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    galaxyGeometry.setAttribute(
      "color",
      new THREE.BufferAttribute(colors, 3)
    );

    galaxyMaterial = new THREE.PointsMaterial({
      size: 0.15,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });

    galaxyPoints = new THREE.Points(galaxyGeometry, galaxyMaterial);
    galaxyPoints.position.y = -10;
    scene.add(galaxyPoints);
  }

  generateGalaxy();

  // ---- Floating Particles ----
  const particleCount = 800;
  const particleGeometry = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSizes = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 300;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 300;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 300;
    particleSizes[i] = Math.random() * 2 + 0.5;
  }

  particleGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(particlePositions, 3)
  );
  particleGeometry.setAttribute(
    "size",
    new THREE.BufferAttribute(particleSizes, 1)
  );

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.3,
    color: 0xffffff,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  // ---- Floating 3D Objects ----
  const floatingObjects = [];

  // Rotating sphere (icosphere wireframe)
  const sphereGeo = new THREE.IcosahedronGeometry(4, 1);
  const sphereMat = new THREE.MeshStandardMaterial({
    color: 0x00f0ff,
    wireframe: true,
    emissive: 0x00f0ff,
    emissiveIntensity: 0.3,
  });
  const sphere = new THREE.Mesh(sphereGeo, sphereMat);
  sphere.position.set(25, 8, -15);
  scene.add(sphere);
  floatingObjects.push({
    mesh: sphere,
    rotSpeed: { x: 0.003, y: 0.005 },
    floatSpeed: 0.8,
    floatAmp: 2,
  });

  // Cube
  const cubeGeo = new THREE.BoxGeometry(3, 3, 3);
  const cubeMat = new THREE.MeshStandardMaterial({
    color: 0x7b2ff7,
    wireframe: true,
    emissive: 0x7b2ff7,
    emissiveIntensity: 0.3,
  });
  const cube = new THREE.Mesh(cubeGeo, cubeMat);
  cube.position.set(-22, -5, -20);
  scene.add(cube);
  floatingObjects.push({
    mesh: cube,
    rotSpeed: { x: 0.006, y: 0.004 },
    floatSpeed: 1.0,
    floatAmp: 3,
  });

  // Torus
  const torusGeo = new THREE.TorusGeometry(3.5, 0.5, 16, 40);
  const torusMat = new THREE.MeshStandardMaterial({
    color: 0xff2d75,
    wireframe: true,
    emissive: 0xff2d75,
    emissiveIntensity: 0.25,
  });
  const torus = new THREE.Mesh(torusGeo, torusMat);
  torus.position.set(-15, 20, -25);
  scene.add(torus);
  floatingObjects.push({
    mesh: torus,
    rotSpeed: { x: 0.004, y: 0.008 },
    floatSpeed: 0.6,
    floatAmp: 2.5,
  });

  // Octahedron
  const octGeo = new THREE.OctahedronGeometry(2.5, 0);
  const octMat = new THREE.MeshStandardMaterial({
    color: 0x00ff88,
    wireframe: true,
    emissive: 0x00ff88,
    emissiveIntensity: 0.3,
  });
  const octahedron = new THREE.Mesh(octGeo, octMat);
  octahedron.position.set(18, -15, -10);
  scene.add(octahedron);
  floatingObjects.push({
    mesh: octahedron,
    rotSpeed: { x: 0.005, y: 0.003 },
    floatSpeed: 1.2,
    floatAmp: 1.8,
  });

  // Torus Knot
  const knotGeo = new THREE.TorusKnotGeometry(2.5, 0.4, 80, 12);
  const knotMat = new THREE.MeshStandardMaterial({
    color: 0xffcc00,
    wireframe: true,
    emissive: 0xffcc00,
    emissiveIntensity: 0.2,
  });
  const torusKnot = new THREE.Mesh(knotGeo, knotMat);
  torusKnot.position.set(30, -20, -30);
  scene.add(torusKnot);
  floatingObjects.push({
    mesh: torusKnot,
    rotSpeed: { x: 0.002, y: 0.006 },
    floatSpeed: 0.9,
    floatAmp: 2.2,
  });

  // ---- Mouse Tracking ----
  const mouse = { x: 0, y: 0 };
  const targetRotation = { x: 0, y: 0 };

  document.addEventListener("mousemove", function (event) {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  });

  // ---- Scroll Tracking (parallax) ----
  let scrollY = 0;
  window.addEventListener("scroll", function () {
    scrollY = window.scrollY || document.documentElement.scrollTop;
  });

  // Observe main-content scroll if it scrolls instead of window
  const mainContent = document.getElementById("mainContent");
  if (mainContent) {
    mainContent.addEventListener("scroll", function () {
      scrollY = mainContent.scrollTop;
    });
  }

  // ---- Resize Handler ----
  window.addEventListener("resize", function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  });

  // ---- Clock ----
  const clock = new THREE.Clock();

  // ---- Animation Loop ----
  function animate() {
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    // Smooth camera follow mouse
    targetRotation.x += (mouse.y * 0.3 - targetRotation.x) * 0.05;
    targetRotation.y += (mouse.x * 0.3 - targetRotation.y) * 0.05;

    camera.position.x += (mouse.x * 8 - camera.position.x) * 0.03;
    camera.position.y += (mouse.y * 5 - camera.position.y) * 0.03;
    camera.rotation.x = targetRotation.x * 0.15;
    camera.rotation.y = targetRotation.y * 0.15;

    // Parallax on scroll
    camera.position.z = 50 - scrollY * 0.008;

    // Rotate galaxy
    if (galaxyPoints) {
      galaxyPoints.rotation.y = elapsed * 0.04;
    }

    // Float particles
    particles.rotation.y = elapsed * 0.015;
    particles.rotation.x = elapsed * 0.008;

    // Animate floating objects
    floatingObjects.forEach(function (obj) {
      obj.mesh.rotation.x += obj.rotSpeed.x;
      obj.mesh.rotation.y += obj.rotSpeed.y;
      obj.mesh.position.y +=
        Math.sin(elapsed * obj.floatSpeed) * 0.015 * obj.floatAmp;
    });

    // Dynamic lights orbit
    pointLight1.position.x = Math.sin(elapsed * 0.4) * 40;
    pointLight1.position.z = Math.cos(elapsed * 0.4) * 40;
    pointLight2.position.x = Math.cos(elapsed * 0.3) * 35;
    pointLight2.position.z = Math.sin(elapsed * 0.3) * 35;
    pointLight3.position.x = Math.sin(elapsed * 0.5) * 30;
    pointLight3.position.y = Math.cos(elapsed * 0.5) * 25 + 15;

    renderer.render(scene, camera);
  }

  animate();
})();
