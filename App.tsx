
import React, { useRef, useState, Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from './components/Environment';
import { Drone } from './components/Drone';
import { Obstacles } from './components/Obstacles';
import { GameLogic } from './components/GameLogic';
import { UI } from './components/UI';
import * as THREE from 'three';
import { ObstacleData, LEVELS } from './types';

const App = () => {
  const droneRef = useRef<THREE.Group>(null);
  const obstaclesRef = useRef<ObstacleData[]>([]);
  
  // Game State
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(100);
  const [gameStatus, setGameStatus] = useState<'start' | 'playing' | 'crashed' | 'paused' | 'level_complete' | 'level_failed'>('start');
  const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [resetToken, setResetToken] = useState(0);

  // Stick Refs for UI Visualization (Passed to both UI and GameLogic)
  const leftStickRef = useRef<HTMLDivElement>(null);
  const rightStickRef = useRef<HTMLDivElement>(null);

  const currentLevelConfig = LEVELS[currentLevelIdx];

  // Reset Drone Position Helper
  const resetDrone = () => {
      if (droneRef.current) {
          droneRef.current.position.set(0, 2, 0);
          droneRef.current.rotation.set(0, 0, 0);
      }
      setScore(0);
      setHealth(100);
      setGameStatus('playing');
      setIsPaused(false);
      setResetToken(prev => prev + 1);
  };

  useEffect(() => {
      resetDrone();
  }, [currentLevelIdx]);

  const togglePause = () => {
      if (gameStatus === 'playing') {
          setGameStatus('paused');
          setIsPaused(true);
      } else if (gameStatus === 'paused') {
          setGameStatus('playing');
          setIsPaused(false);
      }
  };

  const handleNextLevel = () => {
      if (currentLevelIdx < LEVELS.length - 1) {
          setCurrentLevelIdx(prev => prev + 1);
      } else {
          // Game Completed Loop (or show victory screen)
          alert("YOU BEAT THE GAME! Starting over.");
          setCurrentLevelIdx(0);
      }
  };

  const handleRestartLevel = () => {
      // Force re-render of obstacles by momentarily clearing or just calling reset
      resetDrone();
      
      // We manually clear passed flags
      if (obstaclesRef.current) {
          obstaclesRef.current.forEach(o => o.passed = false);
      }
  };

  return (
    <div className="w-full h-screen bg-sky-200 relative select-none">
      {/* 3D Scene */}
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 5, 10], fov: 60 }}>
        <Suspense fallback={null}>
            <Environment />
            <Drone ref={droneRef} />
            <Obstacles 
                obstaclesRef={obstaclesRef} 
                levelConfig={currentLevelConfig} 
            />
            <GameLogic 
                droneRef={droneRef} 
                setScore={setScore} 
                setGameStatus={setGameStatus}
                obstaclesRef={obstaclesRef}
                setHealth={setHealth}
                gameStatus={gameStatus}
                isPaused={isPaused}
                levelConfig={currentLevelConfig}
                stickVisuals={{ leftStickRef, rightStickRef }}
                resetToken={resetToken}
            />
        </Suspense>
      </Canvas>

      {/* Overlay UI */}
      <UI 
        score={score} 
        gameStatus={gameStatus} 
        health={health} 
        level={currentLevelConfig.level}
        togglePause={togglePause}
        nextLevel={handleNextLevel}
        restartLevel={handleRestartLevel}
        stickVisuals={{ leftStickRef, rightStickRef }}
        totalObstacles={currentLevelConfig.obstacleCount}
      />
    </div>
  );
};

export default App;
