
import { useFrame, useThree } from '@react-three/fiber';
import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { LevelConfig } from '../types';

interface GameLogicProps {
  droneRef: React.MutableRefObject<THREE.Group | null>;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  setGameStatus: React.Dispatch<React.SetStateAction<'start' | 'playing' | 'crashed' | 'paused' | 'level_complete' | 'level_failed'>>;
  obstaclesRef: React.MutableRefObject<any[]>;
  setHealth: (val: number) => void;
  gameStatus: string;
  isPaused: boolean;
  levelConfig: LevelConfig;
  stickVisuals: {
    leftStickRef: React.RefObject<HTMLDivElement | null>;
    rightStickRef: React.RefObject<HTMLDivElement | null>;
  };
  resetToken: number;
}

export const GameLogic = ({ 
  droneRef, 
  setScore, 
  setGameStatus, 
  obstaclesRef, 
  setHealth,
  gameStatus,
  isPaused,
  levelConfig,
  stickVisuals,
  resetToken
}: GameLogicProps) => {
  const { camera } = useThree();
  
  // Physics State
  const velocity = useRef(new THREE.Vector3(0, 0, 0));
  
  // Simulation State
  const healthRef = useRef(100);

  // Constants
  const GRAVITY = 25.0; 
  const BASE_THRUST = 25.0; // Counteracts gravity
  const MAX_ADDITIONAL_THRUST = 30.0; 
  const DRAG = 1.0; // Air resistance

  useEffect(() => {
    // Reset Logic when level changes or game restarts
    if (gameStatus === 'start' || gameStatus === 'playing') {
      if (gameStatus === 'playing' && velocity.current.length() > 50) {
          // Prevent instant reset if just unpausing
      }
    }
  }, [gameStatus, levelConfig]);

  // Reset physics when level changes or resetToken increments (Try Again)
  useEffect(() => {
      velocity.current.set(0,0,0);
      healthRef.current = 100;
      setHealth(100);
      // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelConfig, resetToken]); 


  const vibrate = (duration: number, weak: number, strong: number) => {
    const gamepads = navigator.getGamepads();
    const gp = gamepads ? gamepads[0] : null;
    if (gp && gp.vibrationActuator) {
      // @ts-ignore
      gp.vibrationActuator.playEffect("dual-rumble", {
        startDelay: 0,
        duration: duration,
        weakMagnitude: weak,
        strongMagnitude: strong,
      });
    }
  };

  useFrame((state, delta) => {
    if (!droneRef.current) return;
    if (gameStatus !== 'playing') return;
    if (isPaused) return;

    const drone = droneRef.current;

    if (drone.rotation.order !== 'YXZ') {
        drone.rotation.order = 'YXZ';
    }

    // --- 1. Poll Gamepad (Mode 2) ---
    const gamepads = navigator.getGamepads();
    const gp = gamepads ? gamepads[0] : null;

    let yawInput = 0;      // L-Stick X: Rotate Left/Right
    let throttleInput = 0; // L-Stick Y: Up/Down (Power)
    let rollInput = 0;     // R-Stick X: Bank Left/Right
    let pitchInput = 0;    // R-Stick Y: Nose Down/Up
    let turbo = 0;         // R2

    if (gp) {
      const applyDeadzone = (val: number) => (Math.abs(val) > 0.05 ? val : 0);

      // Left Stick (Height & Heading)
      yawInput = applyDeadzone(gp.axes[0]); 
      throttleInput = applyDeadzone(gp.axes[1]) * -1; // Invert so Up is +1

      // Right Stick (Pitch & Roll)
      rollInput = applyDeadzone(gp.axes[2]); 
      pitchInput = applyDeadzone(gp.axes[3]); 
      
      if (gp.buttons[7]) turbo = gp.buttons[7].value;
    }

    // --- Update Stick Visualizers (Direct DOM Manipulation) ---
    if (stickVisuals.leftStickRef.current) {
        // Map inputs (-1 to 1) to pixels (e.g., +/- 20px)
        const x = gp ? gp.axes[0] * 20 : 0;
        const y = gp ? gp.axes[1] * 20 : 0;
        stickVisuals.leftStickRef.current.style.transform = `translate(${x}px, ${y}px)`;
    }
    if (stickVisuals.rightStickRef.current) {
        const x = gp ? gp.axes[2] * 20 : 0;
        const y = gp ? gp.axes[3] * 20 : 0;
        stickVisuals.rightStickRef.current.style.transform = `translate(${x}px, ${y}px)`;
    }

    // --- 2. Orientation Physics ---
    drone.rotation.y -= yawInput * delta * 2.0; 

    const maxTilt = Math.PI / 3.5; 
    const targetPitch = pitchInput * maxTilt; 
    const targetRoll = -rollInput * maxTilt;

    drone.rotation.x = THREE.MathUtils.lerp(drone.rotation.x, targetPitch, delta * 8);
    drone.rotation.z = THREE.MathUtils.lerp(drone.rotation.z, targetRoll, delta * 8);

    // --- 3. Thrust Physics (Local Nose-Based) ---
    const liftVector = new THREE.Vector3(0, 1, 0);
    liftVector.applyEuler(drone.rotation);

    const activeThrust = (BASE_THRUST + (throttleInput * MAX_ADDITIONAL_THRUST) + (turbo * 20));
    const thrustForce = liftVector.multiplyScalar(activeThrust * delta);
    const gravityForce = new THREE.Vector3(0, -GRAVITY * delta, 0);

    velocity.current.add(thrustForce);
    velocity.current.add(gravityForce);
    velocity.current.multiplyScalar(1 - (DRAG * delta));

    drone.position.add(velocity.current.clone().multiplyScalar(delta));

    // --- Constraints ---
    if (drone.position.y < 1) {
      drone.position.y = 1;
      if (velocity.current.y < -5) {
         healthRef.current -= 10;
         setHealth(healthRef.current);
         vibrate(200, 0.8, 1.0);
         velocity.current.y *= -0.4; 
      } else {
         velocity.current.y = 0;
      }
      velocity.current.x *= 0.95; 
      velocity.current.z *= 0.95;
    }
    if (drone.position.y > 100) {
      drone.position.y = 100;
      velocity.current.y = 0;
    }

    // Camera Follow
    const camOffset = new THREE.Vector3(0, 3, 8); 
    const yawOnlyRot = new THREE.Euler(0, drone.rotation.y, 0, 'YXZ');
    camOffset.applyEuler(yawOnlyRot);
    
    const targetCamPos = drone.position.clone().add(camOffset);
    camera.position.lerp(targetCamPos, 0.1);
    camera.lookAt(drone.position.clone().add(new THREE.Vector3(0, 1, 0))); 

    // --- Obstacle Logic ---
    const dPos = drone.position;
    
    // Check for level end (passed last obstacle)
    const lastObstacle = obstaclesRef.current[obstaclesRef.current.length - 1];
    if (lastObstacle) {
        // If we are significantly past the last obstacle (Z is negative)
        // Obstacles are at negative Z. If drone Z is smaller (more negative) than last obstacle - 10
        if (dPos.z < lastObstacle.position.z - 10) {
            // Level Complete Trigger
            setGameStatus('level_complete');
            return;
        }
    }

    obstaclesRef.current.forEach((obs) => {
      const dx = Math.abs(dPos.x - obs.position.x);
      const dy = Math.abs(dPos.y - obs.position.y);
      const dz = Math.abs(dPos.z - obs.position.z);

      if (dx < 1.8 && dy < 1.8 && dz < 1.0) {
        if (!obs.passed) {
          obs.passed = true;
          setScore(s => s + 1);
          vibrate(50, 0.5, 0); 
        }
      } 
      else if (dz < 1.0 && dx < 3.0 && dy < 3.0 && (!obs.passed)) {
         if (dx > 1.5 || dy > 1.5) {
             const speed = velocity.current.length();
             if (speed > 5) { 
                healthRef.current -= 5;
                setHealth(healthRef.current);
                vibrate(100, 0.5, 0.5);
                const bounce = drone.position.clone().sub(obs.position).normalize();
                velocity.current.add(bounce.multiplyScalar(15));
             }
         }
      }
    });
    
    if (healthRef.current <= 0) {
        setGameStatus('crashed');
    }
  });

  return null;
};
