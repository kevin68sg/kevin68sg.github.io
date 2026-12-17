import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";

function makePlanetMap() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) return null;

  const sea = context.createLinearGradient(0, 0, 0, canvas.height);
  sea.addColorStop(0, "#a887df");
  sea.addColorStop(0.38, "#514a9e");
  sea.addColorStop(1, "#171b4a");
  context.fillStyle = sea;
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let index = 0; index < 18; index += 1) {
    const y = index * 31 + Math.random() * 18;
    context.beginPath();
    context.moveTo(0, y);
    context.bezierCurveTo(250, y - 38, 690, y + 34, canvas.width, y - 10);
    context.lineWidth = 5 + Math.random() * 14;
    context.strokeStyle = `rgba(208, 183, 255, ${0.035 + Math.random() * 0.07})`;
    context.stroke();
  }

  for (let index = 0; index < 38; index += 1) {
    const x = Math.random() * canvas.width;
    const y = 35 + Math.random() * (canvas.height - 70);
    context.beginPath();
    context.ellipse(x, y, 16 + Math.random() * 45, 9 + Math.random() * 24, Math.random() * Math.PI, 0, Math.PI * 2);
    context.fillStyle = `rgba(110, 211, 224, ${0.05 + Math.random() * 0.13})`;
    context.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const glow = context.createRadialGradient(128, 128, 3, 128, 128, 126);
  glow.addColorStop(0, "rgba(186, 139, 255, 0.45)");
  glow.addColorStop(0.42, "rgba(105, 94, 255, 0.18)");
  glow.addColorStop(1, "rgba(65, 123, 255, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

function makeRingTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 32;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const bands = context.createLinearGradient(0, 0, 512, 0);
  bands.addColorStop(0, "rgba(87, 181, 255, 0.05)");
  bands.addColorStop(0.18, "rgba(129, 218, 255, 0.72)");
  bands.addColorStop(0.31, "rgba(175, 147, 255, 0.28)");
  bands.addColorStop(0.48, "rgba(238, 210, 255, 0.88)");
  bands.addColorStop(0.63, "rgba(107, 197, 255, 0.3)");
  bands.addColorStop(0.81, "rgba(205, 162, 255, 0.7)");
  bands.addColorStop(1, "rgba(87, 181, 255, 0.04)");
  context.fillStyle = bands;
  context.fillRect(0, 0, 512, 32);
  return new THREE.CanvasTexture(canvas);
}

function addSatellite() {
  const satellite = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xe9e5ff, metalness: 0.82, roughness: 0.25 });
  const solar = new THREE.MeshStandardMaterial({ color: 0x5ca8ff, metalness: 0.45, roughness: 0.35, emissive: 0x12356c, emissiveIntensity: 0.5 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.28, 12), metal);
  body.rotation.z = Math.PI / 2;
  satellite.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.17, 12), metal);
  nose.rotation.z = -Math.PI / 2;
  nose.position.x = 0.2;
  satellite.add(nose);
  [-1, 1].forEach((side) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.018), solar);
    panel.position.set(0, side * 0.24, 0);
    satellite.add(panel);
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), metal);
    strut.position.set(0, side * 0.15, 0);
    satellite.add(strut);
  });
  const antenna = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 24), metal);
  antenna.position.x = -0.13;
  antenna.rotation.y = Math.PI / 2;
  satellite.add(antenna);
  satellite.scale.setScalar(0.78);
  return satellite;
}

export default function Escena3D({ projects = [] }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const [webglAvailable, setWebglAvailable] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      setWebglAvailable(false);
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 90);
    camera.position.set(0, 0.1, 9.2);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const world = new THREE.Group();
    scene.add(world);
    scene.add(new THREE.HemisphereLight(0xb7c9ff, 0x130b2e, 1.65));

    const keyLight = new THREE.PointLight(0xc69aff, 82, 20);
    keyLight.position.set(-3.6, 3.6, 4.5);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x55dfff, 48, 18);
    rimLight.position.set(4.2, -1.2, -2.5);
    scene.add(rimLight);
    const warmLight = new THREE.PointLight(0xffa767, 24, 12);
    warmLight.position.set(-4, -2.5, 1);
    scene.add(warmLight);

    const nebulaTexture = makeGlowTexture();
    if (nebulaTexture) {
      const nebula = new THREE.Sprite(new THREE.SpriteMaterial({ map: nebulaTexture, transparent: true, opacity: 0.85, depthWrite: false }));
      nebula.position.set(-1.6, 0.5, -5);
      nebula.scale.set(8.5, 8.5, 1);
      scene.add(nebula);
      const distantGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: nebulaTexture, color: 0x479cff, transparent: true, opacity: 0.55, depthWrite: false }));
      distantGlow.position.set(3.2, -1.2, -7);
      distantGlow.scale.set(7, 7, 1);
      scene.add(distantGlow);
    }

    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(1.42, 72, 72),
      new THREE.MeshStandardMaterial({ map: makePlanetMap(), color: 0xdcd2ff, roughness: 0.74, metalness: 0.12, emissive: 0x1b1245, emissiveIntensity: 0.27 }),
    );
    planet.rotation.z = -0.23;
    world.add(planet);

    const cloudLayer = new THREE.Mesh(
      new THREE.SphereGeometry(1.455, 56, 56),
      new THREE.MeshBasicMaterial({ color: 0xd9c7ff, transparent: true, opacity: 0.085, wireframe: true, depthWrite: false }),
    );
    world.add(cloudLayer);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.53, 56, 56),
      new THREE.MeshBasicMaterial({ color: 0x9f85ff, transparent: true, opacity: 0.16, side: THREE.BackSide, depthWrite: false }),
    );
    world.add(atmosphere);

    const orbitGroup = new THREE.Group();
    world.add(orbitGroup);
    const ringMap = makeRingTexture();
    const saturnRing = new THREE.Mesh(
      new THREE.RingGeometry(1.88, 3.02, 192),
      new THREE.MeshBasicMaterial({ color: 0xffffff, map: ringMap, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false }),
    );
    saturnRing.rotation.x = Math.PI / 2.45;
    saturnRing.rotation.z = -0.14;
    saturnRing.scale.y = 0.74;
    orbitGroup.add(saturnRing);

    const orbitLine = new THREE.Mesh(
      new THREE.TorusGeometry(2.28, 0.018, 8, 192),
      new THREE.MeshStandardMaterial({ color: 0x9de7ff, metalness: 0.7, roughness: 0.24, emissive: 0x276baa, emissiveIntensity: 0.65, transparent: true, opacity: 0.85 }),
    );
    orbitLine.rotation.set(1.16, 0.13, -0.16);
    orbitGroup.add(orbitLine);
    const outerOrbit = new THREE.Mesh(
      new THREE.TorusGeometry(3.24, 0.009, 6, 192),
      new THREE.MeshBasicMaterial({ color: 0xc3a7ff, transparent: true, opacity: 0.42 }),
    );
    outerOrbit.rotation.set(1.16, 0.13, -0.16);
    orbitGroup.add(outerOrbit);
    const innerOrbit = new THREE.Mesh(
      new THREE.TorusGeometry(1.83, 0.008, 6, 160),
      new THREE.MeshBasicMaterial({ color: 0x73ddff, transparent: true, opacity: 0.38 }),
    );
    innerOrbit.rotation.set(0.72, -0.18, 0.22);
    orbitGroup.add(innerOrbit);

    const moonOrbit = new THREE.Group();
    orbitGroup.add(moonOrbit);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0xa6eaff, roughness: 0.48, metalness: 0.22, emissive: 0x163c59, emissiveIntensity: 0.55 }),
    );
    moon.position.set(2.26, 0.2, 0.1);
    moonOrbit.add(moon);
    const moonHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.29, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0x62dfff, transparent: true, opacity: 0.12, side: THREE.BackSide, depthWrite: false }),
    );
    moonHalo.position.copy(moon.position);
    moonOrbit.add(moonHalo);

    const asteroidField = new THREE.Group();
    world.add(asteroidField);
    const asteroidGeometry = new THREE.DodecahedronGeometry(0.055, 0);
    const asteroidMaterial = new THREE.MeshStandardMaterial({ color: 0xa89bce, metalness: 0.42, roughness: 0.72, emissive: 0x211c42, emissiveIntensity: 0.24 });
    const asteroidCount = 180;
    const asteroids = new THREE.InstancedMesh(asteroidGeometry, asteroidMaterial, asteroidCount);
    const asteroidTransform = new THREE.Object3D();
    for (let index = 0; index < asteroidCount; index += 1) {
      const angle = (index / asteroidCount) * Math.PI * 2;
      const radius = 2.55 + Math.random() * 0.58;
      asteroidTransform.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 0.45, Math.sin(angle) * radius * 0.45);
      asteroidTransform.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      asteroidTransform.scale.setScalar(0.35 + Math.random() * 1.25);
      asteroidTransform.updateMatrix();
      asteroids.setMatrixAt(index, asteroidTransform.matrix);
    }
    asteroidField.add(asteroids);
    asteroidField.rotation.x = 0.28;

    const satelliteOrbit = new THREE.Group();
    world.add(satelliteOrbit);
    const satellite = addSatellite();
    satellite.position.set(-2.2, -0.48, 0.28);
    satelliteOrbit.add(satellite);

    const smallWorld = new THREE.Group();
    smallWorld.position.set(-3.15, 1.78, -1.8);
    world.add(smallWorld);
    const tealPlanet = new THREE.Mesh(
      new THREE.SphereGeometry(0.43, 40, 40),
      new THREE.MeshStandardMaterial({ color: 0x69dcf4, roughness: 0.42, metalness: 0.28, emissive: 0x0b435d, emissiveIntensity: 0.68 }),
    );
    smallWorld.add(tealPlanet);
    const tealRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.63, 0.022, 8, 72),
      new THREE.MeshStandardMaterial({ color: 0x83efff, emissive: 0x187aa0, emissiveIntensity: 0.7, metalness: 0.65, roughness: 0.25 }),
    );
    tealRing.rotation.set(1.12, 0.18, 0.12);
    smallWorld.add(tealRing);
    const goldPlanet = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0xffc28d, roughness: 0.45, metalness: 0.2, emissive: 0x783c36, emissiveIntensity: 0.7 }),
    );
    goldPlanet.position.set(3.28, 1.28, -2.6);
    world.add(goldPlanet);
    const goldOrbit = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.012, 6, 64),
      new THREE.MeshBasicMaterial({ color: 0xffbf93, transparent: true, opacity: 0.58 }),
    );
    goldOrbit.position.copy(goldPlanet.position);
    goldOrbit.rotation.set(1.05, 0.24, 0.1);
    world.add(goldOrbit);

    const prism = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({ color: 0xe4c3ff, metalness: 0.76, roughness: 0.2, emissive: 0x633fbd, emissiveIntensity: 0.72, wireframe: true }),
    );
    prism.position.set(2.8, -1.72, -0.3);
    world.add(prism);
    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.12, 1),
      new THREE.MeshStandardMaterial({ color: 0x72edff, metalness: 0.6, roughness: 0.24, emissive: 0x167da7, emissiveIntensity: 1.2 }),
    );
    beacon.position.set(-2.62, -1.76, 0.2);
    world.add(beacon);

    const starCount = 920;
    const starPositions = new Float32Array(starCount * 3);
    for (let index = 0; index < starCount; index += 1) {
      starPositions[index * 3] = (Math.random() - 0.5) * 19;
      starPositions[index * 3 + 1] = (Math.random() - 0.5) * 12;
      starPositions[index * 3 + 2] = -3 - Math.random() * 20;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xe7dfff, size: 0.026, transparent: true, opacity: 0.88, sizeAttenuation: true }));
    scene.add(stars);

    const resize = () => {
      const { width, height } = stage.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 560 ? 10.1 : width < 900 ? 9.7 : 9.2;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    resize();

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (event) => {
      const bounds = stage.getBoundingClientRect();
      pointer.targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.34;
      pointer.targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.22;
    };
    const onPointerLeave = () => { pointer.targetX = 0; pointer.targetY = 0; };
    stage.addEventListener("pointermove", onPointerMove, { passive: true });
    stage.addEventListener("pointerleave", onPointerLeave);

    const renderFrame = (time = 0) => {
      const seconds = time * 0.001;
      pointer.x += (pointer.targetX - pointer.x) * 0.035;
      pointer.y += (pointer.targetY - pointer.y) * 0.035;
      world.rotation.y = seconds * 0.032 + pointer.x;
      world.rotation.x = pointer.y;
      orbitGroup.rotation.z = seconds * 0.065;
      moonOrbit.rotation.y = seconds * 0.34;
      asteroidField.rotation.y = seconds * 0.025;
      satelliteOrbit.rotation.y = seconds * 0.19;
      satellite.rotation.y = seconds * 0.55;
      planet.rotation.y = seconds * 0.065;
      cloudLayer.rotation.y = -seconds * 0.085;
      tealPlanet.rotation.y = -seconds * 0.12;
      smallWorld.rotation.z = Math.sin(seconds * 0.4) * 0.05;
      goldPlanet.rotation.y = seconds * 0.12;
      prism.rotation.x = seconds * 0.22;
      prism.rotation.y = seconds * 0.3;
      beacon.rotation.y = -seconds * 0.35;
      stars.rotation.z = seconds * 0.0025;
      renderer.render(scene, camera);
    };

    let inView = true;
    const updateAnimation = () => {
      if (reducedMotionQuery.matches || document.hidden || !inView) {
        renderer.setAnimationLoop(null);
        renderFrame(0);
      } else {
        renderer.setAnimationLoop(renderFrame);
      }
    };
    const intersectionObserver = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateAnimation();
    }, { threshold: 0.05 });
    intersectionObserver?.observe(stage);
    if (reducedMotionQuery.matches) renderFrame(0);
    else if (!intersectionObserver) renderer.setAnimationLoop(renderFrame);

    const onMotionPreferenceChange = () => updateAnimation();
    const onVisibilityChange = () => updateAnimation();
    const onContextLost = (event) => {
      event.preventDefault();
      renderer.setAnimationLoop(null);
      setWebglAvailable(false);
    };
    reducedMotionQuery.addEventListener?.("change", onMotionPreferenceChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    canvas.addEventListener("webglcontextlost", onContextLost, false);
    setWebglAvailable(true);

    return () => {
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      reducedMotionQuery.removeEventListener?.("change", onMotionPreferenceChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("webglcontextlost", onContextLost, false);
      renderer.setAnimationLoop(null);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            [material.map, material.alphaMap, material.emissiveMap].filter(Boolean).forEach((texture) => texture.dispose());
            material.dispose();
          });
        }
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div className={`scene-3d${webglAvailable ? " scene-3d--webgl" : " scene-3d--fallback"}`}>
      <div className="scene-stage" ref={stageRef}>
        <canvas className="scene-canvas" ref={canvasRef} aria-hidden="true" />
        <div className="scene-fallback-planet" aria-hidden="true" />
        <span className="scene-label scene-label--top" aria-hidden="true">KEVIN / PORTAFOLIO</span>
        <span className="scene-label scene-label--bottom" aria-hidden="true">EXPLORA LOS PROYECTOS</span>
        {projects.slice(0, 3).map((project, index) => (
          <Link
            key={project.slug}
            to={`/proyectos/${project.slug}`}
            className={`scene-project-card scene-project-card--${index + 1}`}
            aria-label={`Ver proyecto ${project.nombre}`}
          >
            <span>PROYECTO 0{index + 1}</span>
            <strong>{project.nombre}</strong>
            <small>{project.tecnologias.slice(0, 3).join(" · ")}</small>
          </Link>
        ))}
      </div>
      <p className="scene-caption">Una órbita interactiva por mis proyectos y tecnologías.</p>
    </div>
  );
}
