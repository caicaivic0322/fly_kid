
import React, { useEffect, useState } from 'react';

interface UIProps {
  score: number;
  gameStatus: 'start' | 'playing' | 'crashed' | 'paused' | 'level_complete' | 'level_failed';
  health: number;
  level: number;
  togglePause: () => void;
  nextLevel: () => void;
  restartLevel: () => void;
  stickVisuals: {
    leftStickRef: React.RefObject<HTMLDivElement | null>;
    rightStickRef: React.RefObject<HTMLDivElement | null>;
  }
  totalObstacles: number;
}

export const UI = ({ 
    score, 
    gameStatus, 
    health, 
    level, 
    togglePause, 
    nextLevel, 
    restartLevel, 
    stickVisuals,
    totalObstacles
}: UIProps) => {
  const [gamepadConnected, setGamepadConnected] = useState(false);

  useEffect(() => {
    const handleConnect = () => setGamepadConnected(true);
    const handleDisconnect = () => setGamepadConnected(false);

    window.addEventListener("gamepadconnected", handleConnect);
    window.addEventListener("gamepaddisconnected", handleDisconnect);
    
    if (navigator.getGamepads()[0]) setGamepadConnected(true);

    return () => {
        window.removeEventListener("gamepadconnected", handleConnect);
        window.removeEventListener("gamepaddisconnected", handleDisconnect);
    };
  }, []);

  const healthColor = health > 50 ? 'bg-blue-400' : health > 20 ? 'bg-orange-400' : 'bg-red-600 animate-pulse';
  const successRate = Math.round((score / totalObstacles) * 100);

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 font-sans select-none">
      {/* Top Bar */}
      <div className="flex justify-between items-start w-full">
        <div className="flex flex-col gap-2">
            {/* Title Card */}
            <div className="bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-lg border-2 border-pink-300 pointer-events-auto">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-purple-600 mb-1 leading-none">Sky Kid FPV</h1>
                        <div className="text-sm text-gray-600 font-medium">Level {level}</div>
                    </div>
                    {gameStatus === 'playing' || gameStatus === 'paused' ? (
                         <button 
                            onClick={togglePause}
                            className="w-10 h-10 flex items-center justify-center bg-yellow-400 hover:bg-yellow-500 text-white rounded-full shadow-md transition-transform transform active:scale-95"
                         >
                            {gameStatus === 'paused' ? '▶' : '⏸'}
                         </button>
                    ) : null}
                </div>
            </div>

            {/* Status Panel */}
            <div className="bg-white/80 backdrop-blur-md p-3 rounded-2xl shadow-lg border-2 border-gray-300 w-64">
                <div>
                    <div className="flex justify-between text-xs font-bold text-gray-600 mb-1">
                        <span>INTEGRITY</span>
                        <span>{health}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div className={`h-2.5 rounded-full transition-all duration-300 ${healthColor}`} style={{ width: `${health}%` }}></div>
                    </div>
                </div>
            </div>
        </div>

        {/* Score Card */}
        <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-lg border-4 border-yellow-300 transform rotate-1">
            <div className="text-center">
                <div className="text-xs text-gray-500 uppercase font-bold tracking-wider">Rings</div>
                <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
                    {score} <span className="text-2xl text-gray-400">/ {totalObstacles}</span>
                </div>
                <div className="text-xs font-bold text-gray-400 mt-1">{successRate}% Completed</div>
            </div>
        </div>
      </div>

      {/* Modals / Center Messages */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {gameStatus === 'paused' && (
             <div className="bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-2xl border-4 border-yellow-400 text-center pointer-events-auto">
                <h2 className="text-4xl font-black text-yellow-500 mb-4">PAUSED</h2>
                <button onClick={togglePause} className="px-8 py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-full font-bold shadow-lg text-xl">
                    Resume
                </button>
             </div>
          )}

          {gameStatus === 'crashed' && (
             <div className="bg-white p-8 rounded-3xl shadow-2xl border-4 border-red-400 text-center animate-bounce pointer-events-auto">
                <h2 className="text-4xl font-black text-red-500 mb-2">CRASHED!</h2>
                <p className="text-gray-600 mb-4">The drone took too much damage.</p>
                <button onClick={restartLevel} className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-full font-bold shadow-lg transition transform hover:scale-105">
                    Try Again
                </button>
             </div>
          )}

        {gameStatus === 'level_complete' && (
             <div className="bg-white p-10 rounded-3xl shadow-2xl border-4 border-green-400 text-center animate-pulse pointer-events-auto">
                <h2 className="text-5xl font-black text-green-500 mb-2">LEVEL FINISHED!</h2>
                <div className="text-2xl font-bold text-gray-700 mb-4">Success Rate: {successRate}%</div>
                
                {successRate >= 80 ? (
                    <>
                        <p className="text-green-600 font-bold mb-6">Excellent flying! You unlocked the next level.</p>
                        <button onClick={nextLevel} className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white rounded-full font-bold shadow-lg text-xl transition transform hover:scale-105">
                            Next Level ➜
                        </button>
                    </>
                ) : (
                    <>
                        <p className="text-orange-500 font-bold mb-6">You need 80% to pass. Try again!</p>
                        <button onClick={restartLevel} className="px-8 py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-full font-bold shadow-lg text-xl transition transform hover:scale-105">
                            Retry Level ↻
                        </button>
                    </>
                )}
             </div>
          )}
      </div>

       {/* Bottom Bar */}
       <div className="flex justify-between items-end w-full">
            {/* Left: Stick Visualization */}
            <div className="flex gap-4 bg-white/50 backdrop-blur-sm p-3 rounded-2xl border border-white/50">
                <div className="text-center">
                    <div className="relative w-20 h-20 rounded-full border-2 border-gray-400 bg-gray-200 shadow-inner flex items-center justify-center overflow-hidden">
                        {/* Crosshairs */}
                        <div className="absolute w-full h-[1px] bg-gray-300"></div>
                        <div className="absolute h-full w-[1px] bg-gray-300"></div>
                        {/* Stick Dot */}
                        <div ref={stickVisuals.leftStickRef} className="w-6 h-6 rounded-full bg-blue-500 shadow-md relative z-10 transition-transform duration-75 ease-linear will-change-transform"></div>
                    </div>
                    <div className="text-xs font-bold text-blue-600 mt-1">L-STICK</div>
                </div>

                <div className="text-center">
                    <div className="relative w-20 h-20 rounded-full border-2 border-gray-400 bg-gray-200 shadow-inner flex items-center justify-center overflow-hidden">
                        {/* Crosshairs */}
                        <div className="absolute w-full h-[1px] bg-gray-300"></div>
                        <div className="absolute h-full w-[1px] bg-gray-300"></div>
                         {/* Stick Dot */}
                        <div ref={stickVisuals.rightStickRef} className="w-6 h-6 rounded-full bg-pink-500 shadow-md relative z-10 transition-transform duration-75 ease-linear will-change-transform"></div>
                    </div>
                     <div className="text-xs font-bold text-pink-600 mt-1">R-STICK</div>
                </div>
            </div>

            {/* Controls Guide (Mode 2) */}
            <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border-2 border-blue-200 max-w-sm hidden md:block">
                <div className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-widest border-b pb-1">Mode 2 Controls</div>
                <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                        <div className="font-bold text-blue-600">Left Stick</div>
                        <div className="text-gray-500">Throttle & Yaw</div>
                    </div>
                    <div>
                        <div className="font-bold text-pink-500">Right Stick</div>
                         <div className="text-gray-500">Pitch & Roll</div>
                    </div>
                </div>
            </div>
       </div>
    </div>
  );
};
