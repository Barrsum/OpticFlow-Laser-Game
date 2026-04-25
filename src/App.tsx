import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Info, Cpu, Github, Linkedin, Play, Pause, RotateCw, Trophy, Zap, ScanLine } from 'lucide-react';
import { levels, LevelData, Direction, MirrorType } from './data/levels';

type GameStage = 'home' | 'how-to-play' | 'playing' | 'paused' | 'level-complete' | 'all-cleared';

interface Point { x: number; y: number; }

export default function App() {
  const [stage, setStage] = useState<GameStage>('home');
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [mirrors, setMirrors] = useState<LevelData['mirrors']>([]);
  const [laserPoints, setLaserPoints] = useState<Point[]>([]);
  const [hitTarget, setHitTarget] = useState(false);

  // Load level data
  useEffect(() => {
    if (stage === 'playing') {
      const level = levels[currentLevelIndex];
      setMirrors(level.mirrors);
      setHitTarget(false);
    }
  }, [currentLevelIndex, stage]);

  // Compute Laser Path whenever mirrors change
  useEffect(() => {
    if (stage === 'playing') {
      computeLaserPath(levels[currentLevelIndex]);
    }
  }, [mirrors, stage]);

  const toggleMirror = (id: number) => {
    if (hitTarget) return; // Disallow changes after winning
    setMirrors(prev => prev.map(m =>
        m.id === id ? { ...m, type: m.type === '/' ? '\\' : '/' } : m
    ));
  };

  const computeLaserPath = (level: LevelData) => {
    const dirs: Record<Direction, {dx: number, dy: number}> = {
      up: { dx: 0, dy: -1 },
      down: { dx: 0, dy: 1 },
      right: { dx: 1, dy: 0 },
      left: { dx: -1, dy: 0 }
    };

    const reflect = (dir: Direction, mirror: MirrorType): Direction => {
        if (mirror === '/') {
            if (dir === 'up') return 'right';
            if (dir === 'right') return 'up';
            if (dir === 'down') return 'left';
            if (dir === 'left') return 'down';
        } else { // '\'
            if (dir === 'up') return 'left';
            if (dir === 'left') return 'up';
            if (dir === 'down') return 'right';
            if (dir === 'right') return 'down';
        }
        return dir;
    };

    let curr = { ...level.emitter };
    // Start slightly inside the emitter
    let pts = [{ x: curr.x + 0.5, y: curr.y + 0.5 }];
    let steps = 0;
    let hitT = false;
    const visited = new Set<string>();

    while (steps < 200) {
        const stateKey = `${curr.x},${curr.y},${curr.dir}`;
        if (visited.has(stateKey)) break; // infinite loop detected
        visited.add(stateKey);

        curr.x += dirs[curr.dir].dx;
        curr.y += dirs[curr.dir].dy;

        // Out of bounds
        if (curr.x < 0 || curr.x >= level.cols || curr.y < 0 || curr.y >= level.rows) {
            pts.push({ x: curr.x + 0.5 - dirs[curr.dir].dx*0.5, y: curr.y + 0.5 - dirs[curr.dir].dy*0.5 });
            break;
        }

        // Wall collision
        const wall = level.walls.find(w => w.x === curr.x && w.y === curr.y);
        if (wall) {
            pts.push({ x: curr.x + 0.5 - dirs[curr.dir].dx*0.5, y: curr.y + 0.5 - dirs[curr.dir].dy*0.5 });
            break;
        }

        // Mirror interaction
        const mirror = mirrors.find(m => m.x === curr.x && m.y === curr.y);
        if (mirror) {
            pts.push({ x: curr.x + 0.5, y: curr.y + 0.5 });
            curr.dir = reflect(curr.dir, mirror.type);
        } else if (curr.x === level.target.x && curr.y === level.target.y) {
            // Target hit
            pts.push({ x: curr.x + 0.5, y: curr.y + 0.5 });
            hitT = true;
            break;
        } else {
            // Empty space, keep going without plotting intermediate corners unless necessary, but plotting is fine
            pts.push({ x: curr.x + 0.5, y: curr.y + 0.5 });
        }
        steps++;
    }

    setLaserPoints(pts);
    
    if (hitT && !hitTarget) {
        setHitTarget(true);
        setTimeout(() => {
            setStage('level-complete');
        }, 1500);
    }
  };

  const pointsString = laserPoints.map(p => `${p.x},${p.y}`).join(' ');

  const handleNextLevel = () => {
    if (currentLevelIndex < levels.length - 1) {
      setCurrentLevelIndex(prev => prev + 1);
      setStage('playing');
    } else {
      setStage('all-cleared');
    }
  };

  return (
    <div className="h-[100dvh] w-full flex flex-col font-sans select-none overflow-hidden cyber-bg relative bg-[var(--color-optics-bg)]">
      
      {/* HEADER */}
      <header className="absolute top-0 left-0 w-full z-20 px-4 py-3 sm:py-4 sm:px-6 border-b border-white/10 bg-[#040509]/90 backdrop-blur-md flex justify-between items-center shadow-[0_5px_20px_rgba(0,240,255,0.05)]">
         <div className="flex items-center gap-2 sm:gap-3">
             <div className="w-8 h-8 rounded-lg bg-[var(--color-optics-laser)]/10 flex items-center justify-center border border-[var(--color-optics-laser)]/30">
               <ScanLine className="text-[var(--color-optics-laser)] w-5 h-5" />
             </div>
             <h1 className="text-sm sm:text-xl font-black tracking-widest uppercase text-white truncate shadow-neon">
               Optic<span className="text-[var(--color-optics-laser)]">Flow</span>
             </h1>
          </div>
          <div className="text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-[#888] text-right">
            By <span className="text-white">Ram Bapat</span>
          </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 w-full flex flex-col relative overflow-y-auto pt-[60px] sm:pt-20 pb-4">
         <AnimatePresence mode='wait'>
            
            {/* HOME STAGE */}
            {stage === 'home' && (
              <motion.div 
                key="home"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="z-10 p-4 sm:p-6 w-full max-w-md mx-auto my-auto flex flex-col items-center text-center"
              >
                 <div className="optics-card p-6 sm:p-8 rounded-2xl w-full flex flex-col items-center">
                    <ScanLine size={64} className="text-[var(--color-optics-laser)] mb-4 filter drop-shadow-[0_0_10px_rgba(0,240,255,0.8)]" strokeWidth={1} />
                    
                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2 uppercase">
                      Optic<span className="text-[var(--color-optics-laser)]">Flow</span>
                    </h1>
                    <p className="text-[10px] sm:text-xs text-[#888] font-mono tracking-widest uppercase mb-8">Quantum Protocol</p>
                    
                    <p className="text-sm text-[#ccc] mb-8 leading-relaxed">
                      A personal hobby project built to explore dynamic React state management, SVG path generation, and immersive CSS styling. Guide the neon matrix to its target.
                    </p>
                    
                    <div className="flex flex-col w-full gap-4">
                       <button 
                         onClick={() => { setCurrentLevelIndex(0); setStage('playing'); }}
                         className="btn-neon w-full py-4 rounded-xl flex items-center justify-center gap-2 font-black uppercase tracking-widest text-[#fff] text-sm hover:scale-105 active:scale-95 cursor-pointer"
                       >
                         <Play size={18} /> Initialize
                       </button>
                       <button 
                         onClick={() => setStage('how-to-play')}
                         className="w-full py-3 rounded-xl flex items-center justify-center gap-2 font-bold uppercase tracking-widest text-[#888] text-xs hover:bg-white/5 transition-colors"
                       >
                         <Info size={16} /> Data Log
                       </button>
                    </div>
                 </div>
              </motion.div>
            )}

            {/* HOW TO PLAY */}
            {stage === 'how-to-play' && (
              <motion.div 
                key="how-to-play"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, y: 50 }}
                className="z-10 p-4 sm:p-6 w-full max-w-md mx-auto my-auto"
               >
                  <div className="optics-card p-6 sm:p-8 rounded-2xl flex flex-col">
                     <h2 className="text-xl font-black text-white uppercase tracking-widest mb-6 border-b border-white/10 pb-4 flex items-center gap-3">
                        <Info className="text-[var(--color-optics-laser)]" /> System Core Data
                     </h2>
                     <ul className="space-y-4 mb-8 text-sm text-[#bbb] flex-1">
                        <li className="flex gap-3">
                          <span className="text-[var(--color-optics-laser)] font-bold">1.</span>
                          <span>The <strong className="text-[var(--color-optics-laser)]">Laser Emitter</strong> continuously fires a quantum beam.</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="text-[var(--color-optics-mirror)] font-bold">2.</span>
                          <span>Click on <strong className="text-[var(--color-optics-mirror)]">Mirrors</strong> to rotate them.</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="text-[var(--color-optics-target)] font-bold">3.</span>
                          <span>Redirect the beam to the <strong className="text-[var(--color-optics-target)]">Target Node</strong>.</span>
                        </li>
                     </ul>
                     <button 
                        onClick={() => setStage('home')}
                        className="btn-neon w-full py-4 rounded-xl font-bold uppercase tracking-widest text-white text-sm"
                     >
                        Acknowledge
                     </button>
                  </div>
              </motion.div>
            )}

            {/* PAUSED */}
            {stage === 'paused' && (
              <motion.div 
                key="paused"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="z-10 p-4 sm:p-6 w-full max-w-sm mx-auto my-auto"
               >
                  <div className="optics-card p-6 sm:p-8 rounded-2xl flex flex-col items-center">
                     <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-8">
                        Paused
                     </h2>
                     <div className="flex flex-col w-full gap-3">
                        <button 
                          onClick={() => setStage('playing')}
                          className="btn-neon w-full py-3 rounded-lg font-bold uppercase tracking-widest text-white text-sm"
                        >
                          Resume
                        </button>
                        <button 
                          onClick={() => setStage('how-to-play')}
                          className="w-full py-3 rounded-lg font-bold uppercase tracking-widest border border-white/10 text-[#aaa] hover:text-white hover:bg-white/5 transition-colors text-xs"
                        >
                          How To Play
                        </button>
                        <button 
                          onClick={() => setStage('home')}
                          className="w-full py-3 rounded-lg font-bold uppercase tracking-widest border border-red-500/30 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-xs"
                        >
                          Abort Mission
                        </button>
                     </div>
                  </div>
              </motion.div>
            )}

            {/* PLAYING */}
            {stage === 'playing' && (
              <motion.div 
               key="playing"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               className="w-full max-w-lg px-4 sm:px-6 mx-auto my-auto flex flex-col items-center justify-center z-10 py-4"
              >
                 <div className="w-full flex justify-between items-center mb-6">
                    <div className="flex-1 text-left">
                       <span className="text-[10px] sm:text-xs font-bold text-[#888] uppercase tracking-[0.2em] font-mono">
                          Level: <span className="text-white">{currentLevelIndex + 1} / {levels.length}</span>
                       </span>
                    </div>
                    <div className="flex-1 flex justify-end">
                        <button 
                          onClick={() => setStage('paused')}
                          className="flex items-center gap-2 text-[10px] sm:text-xs font-bold bg-white/5 hover:bg-white/10 text-white px-3 py-1.5 rounded-md uppercase tracking-widest transition-all border border-white/10"
                        >
                          <Pause size={12} /> Pause
                        </button>
                    </div>
                 </div>

                 {/* Grid Board */}
                 <div className="w-full aspect-square optics-card rounded-xl p-1 relative select-none">
                     <div 
                         className="w-full h-full"
                         style={{ 
                             display: 'grid', 
                             gridTemplateColumns: `repeat(${levels[currentLevelIndex].cols}, 1fr)`,
                             gridTemplateRows: `repeat(${levels[currentLevelIndex].rows}, 1fr)`
                         }}
                     >
                         {Array.from({ length: levels[currentLevelIndex].rows }).map((_, y) => (
                             Array.from({ length: levels[currentLevelIndex].cols }).map((_, x) => {
                                 const isEmitter = levels[currentLevelIndex].emitter.x === x && levels[currentLevelIndex].emitter.y === y;
                                 const isTarget = levels[currentLevelIndex].target.x === x && levels[currentLevelIndex].target.y === y;
                                 const isWall = levels[currentLevelIndex].walls.some(w => w.x === x && w.y === y);
                                 const mirror = mirrors.find(m => m.x === x && m.y === y);
                                 
                                 return (
                                     <div 
                                         key={`${x}-${y}`} 
                                         className={`relative border border-white/5 flex items-center justify-center
                                            ${mirror && !hitTarget ? 'cursor-pointer hover:bg-white/5 active:scale-95 transition-transform' : ''}
                                            ${isWall ? 'bg-[#111]' : ''}
                                         `}
                                         onClick={() => mirror && toggleMirror(mirror.id)}
                                     >
                                         {isWall && (
                                            <div className="w-full h-full opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjMDAwIj48L3JlY3Q+CjxwYXRoIGQ9Ik0wIDBMOCA4Wk04IDBMMCA4WiIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjEiPjwvcGF0aD4KPC9zdmc+')]"></div>
                                         )}
                                         
                                         {isEmitter && (
                                             <div className="w-1/2 h-1/2 bg-[var(--color-optics-laser)] rounded-sm shadow-[0_0_15px_var(--color-optics-laser)] flex items-center justify-center z-20">
                                                 <div className="w-1/2 h-1/2 bg-white rounded-full"></div>
                                             </div>
                                         )}

                                         {isTarget && (
                                             <div className={`w-2/3 h-2/3 rounded-full border-[3px] border-[var(--color-optics-target)] shadow-[0_0_15px_var(--color-optics-target)] flex items-center justify-center z-20 ${hitTarget ? 'bg-[var(--color-optics-target)] scale-110 transition-all duration-500' : ''}`}>
                                                 <div className={`w-1/3 h-1/3 bg-[var(--color-optics-target)] rounded-full ${hitTarget ? '' : 'target-pulsate'}`} />
                                             </div>
                                         )}

                                         {mirror && (
                                             <motion.div 
                                                 animate={{ rotate: mirror.type === '/' ? -45 : 45 }}
                                                 className="w-[80%] h-1.5 bg-[var(--color-optics-mirror)] shadow-[0_0_10px_var(--color-optics-mirror)] rounded-full z-20"
                                             />
                                         )}
                                     </div>
                                 );
                             })
                         ))}
                     </div>
                     
                     {/* Overlay SVG for Laser Beams */}
                     <svg className="absolute top-1 left-1 pointer-events-none z-10" width="calc(100% - 8px)" height="calc(100% - 8px)" viewBox={`0 0 ${levels[currentLevelIndex].cols} ${levels[currentLevelIndex].rows}`} preserveAspectRatio="none">
                         <polyline points={pointsString} className="laser-beam" />
                         <polyline points={pointsString} className="laser-core" />
                     </svg>
                 </div>
                 
                 <div className="mt-8 text-center px-4 w-full h-[60px]">
                    <h3 className="text-[var(--color-optics-laser)] font-black uppercase tracking-widest text-lg">{levels[currentLevelIndex].name}</h3>
                 </div>
              </motion.div>
            )}

            {/* LEVEL COMPLETE */}
            {stage === 'level-complete' && (
              <motion.div 
                key="level-complete"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="z-10 p-4 sm:p-6 w-full max-w-md mx-auto my-auto text-center"
               >
                  <div className="optics-card p-6 sm:p-8 rounded-2xl flex flex-col items-center">
                     <div className="w-20 h-20 bg-[var(--color-optics-target)]/20 rounded-full flex items-center justify-center mb-6 border border-[var(--color-optics-target)] shadow-[0_0_30px_var(--color-optics-target)]">
                        <Zap size={40} className="text-[var(--color-optics-target)]" />
                     </div>
                     <h2 className="text-2xl font-black text-white uppercase tracking-widest mb-2">Neural Link established</h2>
                     <p className="text-[var(--color-optics-target)] text-sm mb-8 tracking-widest uppercase font-mono">Sync Complete</p>
                     
                     <div className="flex flex-col w-full gap-3">
                         <button 
                           onClick={handleNextLevel}
                           className="btn-neon w-full py-4 rounded-xl font-bold uppercase tracking-widest text-[#fff] text-sm hover:scale-105 transition-transform"
                         >
                           Proceed Next Node
                         </button>
                         <button 
                           onClick={() => setStage('home')}
                           className="w-full py-3 rounded-lg font-bold uppercase tracking-widest text-[#888] hover:text-white transition-colors text-xs"
                         >
                           Return to Core
                         </button>
                     </div>
                  </div>
              </motion.div>
            )}

            {/* ALL CLEARED */}
            {stage === 'all-cleared' && (
              <motion.div 
                key="all-cleared"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="z-10 p-4 sm:p-6 w-full max-w-md mx-auto my-auto text-center"
               >
                  <div className="optics-card p-6 sm:p-8 rounded-2xl flex flex-col items-center">
                     <div className="w-24 h-24 bg-[#FFD700]/20 rounded-full flex items-center justify-center mb-6 border border-[#FFD700] shadow-[0_0_30px_#FFD700] relative">
                         <Trophy size={48} className="text-[#FFD700]" />
                         <div className="absolute inset-0 border-2 border-[#FFD700] rounded-full animate-ping opacity-20"></div>
                     </div>
                     <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-2">System Unlocked</h2>
                     <p className="text-[#FFD700] text-sm mb-8 tracking-widest uppercase font-mono">Master Hacker</p>
                     
                     <p className="text-sm text-[#ccc] mb-8 leading-relaxed">
                        You have successfully circumvented all quantum firewalls. The network is yours.
                     </p>
                     
                     <div className="flex flex-col w-full gap-3">
                         <button 
                           onClick={() => setStage('home')}
                           className="btn-neon w-full py-4 rounded-xl font-bold uppercase tracking-widest text-[#fff] text-sm hover:scale-105 transition-transform"
                         >
                           Disconnect
                         </button>
                     </div>
                  </div>
              </motion.div>
            )}
            
         </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="w-full p-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-4 z-20 bg-[#040509] border-t border-white/10 shrink-0 mt-auto shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
         <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
            <div className="flex items-center gap-2">
               <span className="text-[9px] sm:text-[10px] font-black tracking-[0.15em] sm:tracking-[0.2em] uppercase text-[#666]">- Made By <span className="text-white">Ram Bapat</span> -</span>
               <div className="w-1 h-1 rounded-full bg-[var(--color-optics-laser)] hidden sm:block shadow-[0_0_5px_var(--color-optics-laser)]" />
               <Cpu size={14} className="text-[#666] hidden sm:block" />
            </div>
            
            <div className="hidden sm:block w-px h-3 bg-[#333]"></div>
            
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
               <span className="text-[8px] sm:text-[9px] font-bold tracking-[0.1em] sm:tracking-[0.2em] uppercase text-[#666]">April Vibe Coding <span className="text-[var(--color-optics-laser)] shadow-neon">Day 26</span></span>
               <div className="w-1 h-1 rounded-full bg-[#444] sm:hidden" />
               <div className="hidden sm:block w-px h-3 bg-[#333]"></div>
               <span className="text-[8px] sm:text-[9px] font-bold tracking-[0.1em] sm:tracking-[0.2em] uppercase text-[#666]">Open Source Protocol</span>
            </div>
         </div>
         
         <div className="flex items-center gap-4 mt-2 sm:mt-0">
            <a href="https://github.com/Barrsum/OpticFlow-Laser-Game.git" target="_blank" rel="noopener noreferrer" className="text-[#666] hover:text-white hover:scale-110 transition-all">
              <Github size={18} />
            </a>
            <a href="https://www.linkedin.com/in/ram-bapat-barrsum-diamos" target="_blank" rel="noopener noreferrer" className="text-[#666] hover:text-[#0A66C2] hover:scale-110 transition-all">
              <Linkedin size={18} />
            </a>
         </div>
      </footer>
    </div>
  );
}
