import { Vector3 } from 'three';

export interface DroneState {
  position: Vector3;
  velocity: Vector3;
  rotation: Vector3;
  speed: number;
}

export interface ObstacleData {
  id: string;
  position: Vector3;
  passed: boolean;
  color: string;
  isFinishLine?: boolean;
}

export const GAME_COLORS = {
  pink: "#F472B6",   // pink-400
  blue: "#38BDF8",   // sky-400
  yellow: "#FDE047", // yellow-300
  purple: "#C084FC", // purple-400
  ground: "#A5F3FC", // cyan-200 (light ground)
};

export const WORLD_SIZE = 500;

export interface LevelConfig {
    level: number;
    obstacleCount: number;
    spacing: number;
    curveIntensity: number; // How winding the path is
    heightVariation: number; // How much up/down movement
    moveObstacles: boolean; // Do obstacles move?
}

export const LEVELS: LevelConfig[] = [
    {
        level: 1,
        obstacleCount: 10,
        spacing: 30,
        curveIntensity: 10,
        heightVariation: 2,
        moveObstacles: false
    },
    {
        level: 2,
        obstacleCount: 15,
        spacing: 28,
        curveIntensity: 25,
        heightVariation: 15, // Introduce elevation changes
        moveObstacles: false
    },
    {
        level: 3,
        obstacleCount: 20,
        spacing: 25,
        curveIntensity: 45, // Sharp turns
        heightVariation: 25,
        moveObstacles: false
    },
    {
        level: 4,
        obstacleCount: 25,
        spacing: 22,
        curveIntensity: 60,
        heightVariation: 40, // Extreme verticality
        moveObstacles: true // Moving rings
    }
];