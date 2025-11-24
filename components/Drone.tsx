import React, { forwardRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GAME_COLORS } from '../types';

// Simple Drone Model using Cubes
export const Drone = forwardRef<THREE.Group>((_, ref) => {
  return (
    <group ref={ref} position={[0, 2, 0]} castShadow>
      {/* Main Body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1, 0.3, 1]} />
        <meshStandardMaterial color={GAME_COLORS.purple} />
      </mesh>
      
      {/* Arms */}
      <mesh position={[0.6, 0, 0.6]} castShadow>
         <boxGeometry args={[0.4, 0.1, 0.4]} />
         <meshStandardMaterial color={GAME_COLORS.yellow} />
      </mesh>
      <mesh position={[-0.6, 0, 0.6]} castShadow>
         <boxGeometry args={[0.4, 0.1, 0.4]} />
         <meshStandardMaterial color={GAME_COLORS.yellow} />
      </mesh>
      <mesh position={[0.6, 0, -0.6]} castShadow>
         <boxGeometry args={[0.4, 0.1, 0.4]} />
         <meshStandardMaterial color={GAME_COLORS.yellow} />
      </mesh>
      <mesh position={[-0.6, 0, -0.6]} castShadow>
         <boxGeometry args={[0.4, 0.1, 0.4]} />
         <meshStandardMaterial color={GAME_COLORS.yellow} />
      </mesh>

      {/* Propellers (Static visual, could animate rotation) */}
      <Propeller x={0.6} z={0.6} dir={1} />
      <Propeller x={-0.6} z={0.6} dir={-1} />
      <Propeller x={0.6} z={-0.6} dir={-1} />
      <Propeller x={-0.6} z={-0.6} dir={1} />

      {/* Front Indicator (Camera mount) */}
      <mesh position={[0, 0.1, -0.5]}>
        <boxGeometry args={[0.3, 0.3, 0.2]} />
        <meshStandardMaterial color="black" />
      </mesh>
    </group>
  );
});

const Propeller = ({ x, z, dir }: { x: number, z: number, dir: number }) => {
    const meshRef = React.useRef<THREE.Mesh>(null);
    useFrame((state, delta) => {
        if (meshRef.current) {
            meshRef.current.rotation.y += delta * 20 * dir;
        }
    });

    return (
        <mesh ref={meshRef} position={[x, 0.1, z]}>
            <boxGeometry args={[0.8, 0.02, 0.08]} />
            <meshStandardMaterial color="#333" />
        </mesh>
    );
};