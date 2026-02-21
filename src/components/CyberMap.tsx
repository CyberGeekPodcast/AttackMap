import { useEffect, useRef, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import * as THREE from "three";

interface Attack {
  _id: string;
  type: string;
  sourceCoords: number[];
  targetCoords: number[];
  severity: number;
  source: string;
  timestamp: number;
  sourceCountry: string;
  targetCountry: string;
}

export function CyberMap() {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const globeRef = useRef<THREE.Mesh | null>(null);
  const attacksRef = useRef<THREE.Group | null>(null);
  const [lastUpdate, setLastUpdate] = useState(Date.now());
  
  const attacks = useQuery(api.attacks.getRecentAttacks, { 
    since: lastUpdate - 30000, // Last 30 seconds
    limit: 50 
  });

  // Initialize Three.js scene
  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 3;
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    rendererRef.current = renderer;
    mountRef.current.appendChild(renderer.domElement);

    // Globe with enhanced materials
    const globeGeometry = new THREE.SphereGeometry(1, 128, 64);
    const globeMaterial = new THREE.MeshBasicMaterial({
      color: 0x002244,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    });
    const globe = new THREE.Mesh(globeGeometry, globeMaterial);
    scene.add(globe);
    globeRef.current = globe;

    // Add inner glow effect
    const glowGeometry = new THREE.SphereGeometry(0.98, 64, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ff44,
      transparent: true,
      opacity: 0.1,
      side: THREE.BackSide
    });
    const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(glowMesh);

    // Attacks group
    const attacksGroup = new THREE.Group();
    scene.add(attacksGroup);
    attacksRef.current = attacksGroup;

    // Add enhanced continent outlines
    addContinentOutlines(scene);

    // Add ambient particles
    addAmbientParticles(scene);

    // Controls (mouse rotation)
    let mouseDown = false;
    let mouseX = 0;
    let mouseY = 0;

    const onMouseDown = (event: MouseEvent) => {
      mouseDown = true;
      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    const onMouseUp = () => {
      mouseDown = false;
    };

    const onMouseMove = (event: MouseEvent) => {
      if (!mouseDown) return;
      
      const deltaX = event.clientX - mouseX;
      const deltaY = event.clientY - mouseY;
      
      globe.rotation.y += deltaX * 0.01;
      globe.rotation.x += deltaY * 0.01;
      glowMesh.rotation.y += deltaX * 0.01;
      glowMesh.rotation.x += deltaY * 0.01;
      
      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    renderer.domElement.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);

    // Enhanced animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      
      // Slow auto-rotation
      if (!mouseDown) {
        globe.rotation.y += 0.001;
        glowMesh.rotation.y += 0.001;
      }
      
      // Pulse the glow
      glowMaterial.opacity = 0.05 + Math.sin(Date.now() * 0.002) * 0.03;
      
      renderer.render(scene, camera);
    };
    animate();

    // Handle resize
    const handleResize = () => {
      if (!mountRef.current) return;
      const newWidth = mountRef.current.clientWidth;
      const newHeight = mountRef.current.clientHeight;
      
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Add new attacks to the scene
  useEffect(() => {
    if (!attacks || !attacksRef.current) return;

    // Clear old attacks
    while (attacksRef.current.children.length > 0) {
      attacksRef.current.remove(attacksRef.current.children[0]);
    }

    attacks.forEach((attack) => {
      addAttackVisualization(attack, attacksRef.current!);
    });

    setLastUpdate(Date.now());
  }, [attacks]);

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-black via-gray-900/50 to-black">
      <div ref={mountRef} className="w-full h-full" />
      
      {/* Enhanced grid overlay */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="w-full h-full opacity-10" style={{
          backgroundImage: `
            linear-gradient(rgba(34, 197, 94, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34, 197, 94, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}></div>
      </div>
    </div>
  );
}

function latLngToVector3(lat: number, lng: number, radius: number = 1): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  
  return new THREE.Vector3(x, y, z);
}

function addAttackVisualization(attack: Attack, group: THREE.Group) {
  const sourcePos = latLngToVector3(attack.sourceCoords[0], attack.sourceCoords[1], 1.02);
  const targetPos = latLngToVector3(attack.targetCoords[0], attack.targetCoords[1], 1.02);
  
  // Create enhanced arc between source and target
  const midPoint = sourcePos.clone().add(targetPos).multiplyScalar(0.5);
  const distance = sourcePos.distanceTo(targetPos);
  const height = Math.max(0.3, distance * 0.5);
  midPoint.normalize().multiplyScalar(1 + height);
  
  const curve = new THREE.QuadraticBezierCurve3(sourcePos, midPoint, targetPos);
  const points = curve.getPoints(100);
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  
  // Enhanced color based on severity with glow effect
  let color = 0x00ff00; // Green for low
  if (attack.severity > 0.7) color = 0xff0000; // Red for high
  else if (attack.severity > 0.4) color = 0xff8800; // Orange for medium
  
  const material = new THREE.LineBasicMaterial({ 
    color,
    transparent: true,
    opacity: 0.9
  });
  
  const line = new THREE.Line(geometry, material);
  group.add(line);
  
  // Enhanced source marker with pulse
  const sourceGeometry = new THREE.SphereGeometry(0.015, 16, 16);
  const sourceMaterial = new THREE.MeshBasicMaterial({ 
    color,
    transparent: true,
    opacity: 0.8
  });
  const sourceMarker = new THREE.Mesh(sourceGeometry, sourceMaterial);
  sourceMarker.position.copy(sourcePos);
  group.add(sourceMarker);
  
  // Enhanced target marker with animated rings
  const targetGeometry = new THREE.RingGeometry(0.02, 0.05, 32);
  const targetMaterial = new THREE.MeshBasicMaterial({ 
    color,
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide
  });
  const targetMarker = new THREE.Mesh(targetGeometry, targetMaterial);
  targetMarker.position.copy(targetPos);
  targetMarker.lookAt(new THREE.Vector3(0, 0, 0));
  group.add(targetMarker);
  
  // Add expanding ring effect
  const ringGeometry = new THREE.RingGeometry(0.01, 0.02, 16);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.5,
    side: THREE.DoubleSide
  });
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.position.copy(targetPos);
  ring.lookAt(new THREE.Vector3(0, 0, 0));
  group.add(ring);
  
  // Animate the attack with enhanced effects
  let startTime = Date.now();
  const animate = () => {
    const elapsed = Date.now() - startTime;
    const progress = elapsed / 10000; // 10 second duration
    
    if (progress < 1) {
      // Fade out over time
      const opacity = 1 - progress;
      material.opacity = opacity * 0.9;
      sourceMaterial.opacity = opacity * 0.8;
      targetMaterial.opacity = opacity * 0.7;
      ringMaterial.opacity = opacity * 0.5;
      
      // Expand ring
      const scale = 1 + progress * 2;
      ring.scale.set(scale, scale, 1);
      
      // Pulse source
      const pulse = 1 + Math.sin(elapsed * 0.01) * 0.2;
      sourceMarker.scale.set(pulse, pulse, pulse);
      
      requestAnimationFrame(animate);
    } else {
      // Remove after animation
      group.remove(line);
      group.remove(sourceMarker);
      group.remove(targetMarker);
      group.remove(ring);
    }
  };
  animate();
}

function addContinentOutlines(scene: THREE.Scene) {
  // Enhanced continent outlines with better positioning
  const continents = [
    // North America
    { lat: 45, lng: -100, size: 0.35, name: "North America" },
    // Europe
    { lat: 50, lng: 10, size: 0.25, name: "Europe" },
    // Asia
    { lat: 35, lng: 100, size: 0.45, name: "Asia" },
    // Africa
    { lat: 0, lng: 20, size: 0.3, name: "Africa" },
    // South America
    { lat: -15, lng: -60, size: 0.25, name: "South America" },
    // Australia
    { lat: -25, lng: 135, size: 0.18, name: "Australia" },
  ];
  
  continents.forEach(continent => {
    const pos = latLngToVector3(continent.lat, continent.lng, 1.005);
    const geometry = new THREE.CircleGeometry(continent.size, 32);
    const material = new THREE.MeshBasicMaterial({
      color: 0x004422,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(pos);
    mesh.lookAt(new THREE.Vector3(0, 0, 0));
    scene.add(mesh);
    
    // Add continent border
    const borderGeometry = new THREE.RingGeometry(continent.size * 0.98, continent.size, 32);
    const borderMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ff44,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide
    });
    const border = new THREE.Mesh(borderGeometry, borderMaterial);
    border.position.copy(pos);
    border.lookAt(new THREE.Vector3(0, 0, 0));
    scene.add(border);
  });
}

function addAmbientParticles(scene: THREE.Scene) {
  const particleCount = 200;
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount; i++) {
    const radius = 1.5 + Math.random() * 2;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI;
    
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
  }
  
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  
  const material = new THREE.PointsMaterial({
    color: 0x00ff44,
    size: 0.02,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending
  });
  
  const particles = new THREE.Points(geometry, material);
  scene.add(particles);
}
