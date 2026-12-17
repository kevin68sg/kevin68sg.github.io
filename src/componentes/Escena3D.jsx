import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";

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
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
    camera.position.set(0, 0.1, 8.6);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const world = new THREE.Group();
    scene.add(world);
    scene.add(new THREE.AmbientLight(0x9da9ff, 1.3));

    const keyLight = new THREE.PointLight(0x9e7bff, 70, 18);
    keyLight.position.set(-3.5, 3.2, 4);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x5de4ff, 34, 15);
    rimLight.position.set(3.2, -1.5, -2);
    scene.add(rimLight);

    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(1.48, 64, 64),
      new THREE.MeshStandardMaterial({ color: 0x5748a6, roughness: 0.72, metalness: 0.12, emissive: 0x171130, emissiveIntensity: 0.25 }),
    );
    planet.rotation.z = -0.22;
    world.add(planet);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.56, 48, 48),
      new THREE.MeshBasicMaterial({ color: 0x9f85ff, transparent: true, opacity: 0.11, side: THREE.BackSide }),
    );
    world.add(atmosphere);

    const orbitGroup = new THREE.Group();
    world.add(orbitGroup);
    const ringMaterial = new THREE.MeshStandardMaterial({ color: 0x91dcff, metalness: 0.72, roughness: 0.28, transparent: true, opacity: 0.8, emissive: 0x1e4b7a, emissiveIntensity: 0.45 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.025, 8, 160), ringMaterial);
    ring.rotation.set(1.15, 0.12, -0.16);
    orbitGroup.add(ring);
    const farRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.72, 0.008, 6, 160),
      new THREE.MeshBasicMaterial({ color: 0xc3a7ff, transparent: true, opacity: 0.38 }),
    );
    farRing.rotation.set(1.2, 0.12, -0.16);
    orbitGroup.add(farRing);

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xa6eaff, roughness: 0.48, metalness: 0.2, emissive: 0x163c59, emissiveIntensity: 0.35 }),
    );
    moon.position.set(2.27, 0.25, 0.1);
    orbitGroup.add(moon);
    const satellite = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.13, 1),
      new THREE.MeshStandardMaterial({ color: 0xd8b4ff, roughness: 0.4, metalness: 0.35, emissive: 0x3c1e6b, emissiveIntensity: 0.3 }),
    );
    satellite.position.set(-2.2, -0.5, 0.3);
    orbitGroup.add(satellite);

    const starPositions = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i += 1) {
      starPositions[i * 3] = (Math.random() - 0.5) * 15;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      starPositions[i * 3 + 2] = -2 - Math.random() * 12;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xdcd3ff, size: 0.025, transparent: true, opacity: 0.82, sizeAttenuation: true }));
    scene.add(stars);

    const resize = () => {
      const { width, height } = stage.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 560 ? 10.4 : 8.6;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    resize();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (event) => {
      const bounds = stage.getBoundingClientRect();
      pointer.targetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.32;
      pointer.targetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.2;
    };
    const onPointerLeave = () => { pointer.targetX = 0; pointer.targetY = 0; };
    stage.addEventListener("pointermove", onPointerMove, { passive: true });
    stage.addEventListener("pointerleave", onPointerLeave);

    const renderFrame = (time = 0) => {
      const seconds = time * 0.001;
      if (!reducedMotion) {
        pointer.x += (pointer.targetX - pointer.x) * 0.035;
        pointer.y += (pointer.targetY - pointer.y) * 0.035;
        world.rotation.y = seconds * 0.045 + pointer.x;
        world.rotation.x = pointer.y;
        orbitGroup.rotation.z = seconds * 0.09;
        planet.rotation.y = seconds * 0.07;
        stars.rotation.z = seconds * 0.003;
        satellite.rotation.y = seconds * 0.32;
      }
      renderer.render(scene, camera);
    };
    if (reducedMotion) renderFrame(0);
    else renderer.setAnimationLoop(renderFrame);
    setWebglAvailable(true);

    return () => {
      observer.disconnect();
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      renderer.setAnimationLoop(null);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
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
        {projects.slice(0, 2).map((project, index) => (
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