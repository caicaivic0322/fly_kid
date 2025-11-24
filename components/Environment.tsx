import React from 'react';
import { Sky, Stars } from '@react-three/drei';
import { GAME_COLORS } from '../types';

export const Environment = () => {
  return (
    <>
      <Sky sunPosition={[100, 20, 100]} turbidity={0.5} rayleigh={0.5} mieCoefficient={0.005} mieDirectionalG={0.8} />
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[100, 100, 50]} intensity={1} castShadow shadow-mapSize={[1024, 1024]} />
      
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial color={GAME_COLORS.ground} />
      </mesh>

      {/* Grid helper for reference */}
      <gridHelper args={[1000, 50, 0xffffff, 0xffffff]} position={[0, 0.01, 0]} />
    </>
  );
};
