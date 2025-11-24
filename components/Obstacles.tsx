import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ObstacleData, GAME_COLORS, LevelConfig } from '../types';

interface ObstaclesProps {
  obstaclesRef: React.MutableRefObject<ObstacleData[]>;
  levelConfig: LevelConfig;
}

const CubeBlock = ({ position, size, color }: { position: [number, number, number], size: [number, number, number], color: string }) => (
  <mesh position={position} castShadow receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} />
  </mesh>
);

const Ring = ({ position, passed, id, moving }: { position: THREE.Vector3, passed: boolean, id: string, moving: boolean }) => {
  const group = useRef<THREE.Group>(null);
  const color = passed ? GAME_COLORS.blue : GAME_COLORS.pink;
  const thickness = 0.5;
  const size = 4;
  const halfSize = size / 2;

  useFrame((state) => {
    if (group.current) {
        // Base animation
        let yOffset = Math.sin(state.clock.elapsedTime + parseFloat(id)) * 0.5;
        let xOffset = 0;

        // Level 4 Moving Obstacles
        if (moving) {
            yOffset += Math.sin(state.clock.elapsedTime * 2 + parseFloat(id)) * 3;
            xOffset += Math.cos(state.clock.elapsedTime * 1.5 + parseFloat(id)) * 3;
        }

        group.current.position.y = position.y + yOffset;
        group.current.position.x = position.x + xOffset;
        
        // Rotate slowly
        group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5 + parseFloat(id)) * 0.1;
    }
  });

  return (
    <group ref={group} position={position}>
      {/* Top Bar */}
      <CubeBlock position={[0, halfSize, 0]} size={[size + thickness, thickness, thickness]} color={color} />
      {/* Bottom Bar */}
      <CubeBlock position={[0, -halfSize, 0]} size={[size + thickness, thickness, thickness]} color={color} />
      {/* Left Bar */}
      <CubeBlock position={[-halfSize, 0, 0]} size={[thickness, size, thickness]} color={color} />
      {/* Right Bar */}
      <CubeBlock position={[halfSize, 0, 0]} size={[thickness, size, thickness]} color={color} />
      
      {/* Inner Glow to guide player */}
      {!passed && (
        <pointLight position={[0,0,0]} intensity={1} distance={8} color={GAME_COLORS.yellow} />
      )}
    </group>
  );
};

export const Obstacles = ({ obstaclesRef, levelConfig }: ObstaclesProps) => {
  
  // Re-generate obstacles when levelConfig changes
  useMemo(() => {
    const tempObstacles: ObstacleData[] = [];
    
    const count = levelConfig.obstacleCount;
    
    for (let i = 0; i < count; i++) {
      // Path Generation Logic
      const z = -(i * levelConfig.spacing + 30); // Move forward along -Z
      
      // Calculate Curves using Sine waves based on intensity
      const frequency = 0.3 + (levelConfig.level * 0.1); 
      const amplitude = levelConfig.curveIntensity;
      const x = Math.sin(i * frequency) * amplitude; 
      
      // Calculate Height
      // Base height 5 + variations
      const hFreq = 0.5;
      const hAmp = levelConfig.heightVariation;
      const y = 8 + Math.abs(Math.cos(i * hFreq) * hAmp); 

      tempObstacles.push({
        id: i.toString(),
        position: new THREE.Vector3(x, y, z),
        passed: false,
        color: GAME_COLORS.pink,
        isFinishLine: i === count - 1
      });
    }
    obstaclesRef.current = tempObstacles;
  }, [levelConfig]);

  return (
    <>
      {obstaclesRef.current.map((obs) => (
         <ReactiveRing key={`${levelConfig.level}-${obs.id}`} obs={obs} moving={levelConfig.moveObstacles} />
      ))}
    </>
  );
};

// Wrapper to make the ring reactive to the ref property change
const ReactiveRing: React.FC<{ obs: ObstacleData, moving: boolean }> = ({ obs, moving }) => {
    const [passed, setPassed] = React.useState(obs.passed);
    
    useFrame(() => {
        if (obs.passed !== passed) {
            setPassed(obs.passed);
        }
    });

    return <Ring position={obs.position} passed={passed} id={obs.id} moving={moving} />;
}