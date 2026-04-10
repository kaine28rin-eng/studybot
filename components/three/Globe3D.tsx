"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, MeshDistortMaterial, Stars } from "@react-three/drei";
import * as THREE from "three";

function AnimatedSphere() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = clock.getElapsedTime() * 0.15;
      meshRef.current.rotation.y = clock.getElapsedTime() * 0.25;
    }
  });

  return (
    <Sphere ref={meshRef} args={[1.4, 64, 64]}>
      <MeshDistortMaterial
        color="#16a34a"
        attach="material"
        distort={0.38}
        speed={1.8}
        roughness={0.2}
        metalness={0.3}
        opacity={0.85}
        transparent
      />
    </Sphere>
  );
}

function Ring() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.x = Math.PI / 3;
      ref.current.rotation.z = clock.getElapsedTime() * 0.3;
    }
  });
  return (
    <mesh ref={ref}>
      <torusGeometry args={[2, 0.015, 16, 100]} />
      <meshBasicMaterial color="#22c55e" opacity={0.4} transparent />
    </mesh>
  );
}

function Ring2() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.x = Math.PI / 5;
      ref.current.rotation.z = -clock.getElapsedTime() * 0.2;
    }
  });
  return (
    <mesh ref={ref}>
      <torusGeometry args={[2.4, 0.01, 16, 100]} />
      <meshBasicMaterial color="#4ade80" opacity={0.25} transparent />
    </mesh>
  );
}

export default function Globe3D() {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 4.5], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.4} />
        <pointLight position={[5, 5, 5]} intensity={1.2} color="#4ade80" />
        <pointLight position={[-5, -3, -5]} intensity={0.6} color="#166534" />
        <Stars radius={60} depth={30} count={1200} factor={3} saturation={0} fade speed={0.5} />
        <AnimatedSphere />
        <Ring />
        <Ring2 />
      </Canvas>
    </div>
  );
}
