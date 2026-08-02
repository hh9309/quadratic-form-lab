import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Square, RotateCcw, Box, Sparkles, BookOpen, ChevronRight, Info, HelpCircle, GraduationCap, Cpu } from 'lucide-react';
import { solveByCompletingSquare, getInitialMatrix, QuadraticForm, Step, getEigenvalues } from './lib/math';
import GeometryView from './components/Lab/GeometryView';
import AlgebraView from './components/Lab/AlgebraView';
import MatrixView from './components/Lab/MatrixView';
import AIHint from './components/Lab/AIHint';
import InertiaView from './components/Lab/InertiaView';
import InfoPanel from './components/Lab/InfoPanel';
import SurfaceView from './components/Lab/SurfaceView';
import TransformationInfo from './components/Lab/TransformationInfo';
import EigenValueView from './components/Lab/EigenValueView';

import TaylorExpansionView from './components/Lab/TaylorExpansionView';

export default function App() {
  const [q, setQ] = useState<QuadraticForm>({ a: 2, b: 4, c: 2, d: 0, e: 0 });
  const [activeTab, setActiveTab] = useState<'algebra' | 'geometry' | 'surface' | 'taylor'>('algebra');
  const [infoPanel, setInfoPanel] = useState<'knowledge' | 'ternary' | 'guide' | null>(null);
  const [isEigenOpen, setIsEigenOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  
  // Animation logic for shape transformation demo
  useEffect(() => {
    if (!isAnimating) return;
    let isActive = true;
    let startTime = Date.now();
    const duration = 12000; // 12 second cycle
    
    const animate = () => {
      if (!isActive) return;
      const elapsed = Date.now() - startTime;
      const t = (elapsed % duration) / duration;
      
      setQ(prev => {
        const next = { ...prev };
        if (t < 0.3) {
          // Phase 1: Ellipse variations
          const localT = t / 0.3;
          next.a = 2 + Math.sin(localT * Math.PI);
          next.c = 2 + Math.cos(localT * Math.PI);
          next.b = 2 * Math.sin(localT * Math.PI);
        } else if (t < 0.6) {
          // Phase 2: Transiting to Parabola-like (c -> 0)
          const localT = (t - 0.3) / 0.3;
          next.a = 2;
          next.c = 2 * (1 - localT); 
          next.b = 1 * Math.sin(localT * Math.PI);
        } else if (t < 0.9) {
          // Phase 3: Hyperbola (c goes negative)
          const localT = (t - 0.6) / 0.3;
          next.a = 2;
          next.c = -3 * localT;
          next.b = 1 - localT;
        } else {
          // Reset phase
          const localT = (t - 0.9) / 0.1;
          next.a = 2;
          next.c = -3 * (1 - localT) + 2 * localT;
          next.b = 2 * localT;
        }
        return next;
      });
      
      requestAnimationFrame(animate);
    };
    
    const handle = requestAnimationFrame(animate);
    return () => {
      isActive = false;
      cancelAnimationFrame(handle);
    };
  }, [isAnimating]);

  const steps = useMemo(() => solveByCompletingSquare(q), [q]);
  const eigenData = useMemo(() => getEigenvalues(q), [q]);

  const handleSliderChange = (key: keyof QuadraticForm, val: number) => {
    setQ(prev => ({ ...prev, [key]: val }));
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50 text-slate-900">
      <InfoPanel 
        isOpen={infoPanel !== null} 
        onClose={() => setInfoPanel(null)} 
        type={infoPanel || 'knowledge'} 
      />

      {/* Header */}
      <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 sticky top-0 z-50">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold">Q</div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-slate-800 flex items-center gap-2">
                二次型实验室
              </h1>
            </div>
          </div>

          <button 
            onClick={() => setIsEigenOpen(true)}
            className="px-3 py-1 bg-white hover:bg-slate-50 text-indigo-600 text-[11px] font-bold rounded-lg border border-slate-200 transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Cpu size={14} />
            特征值
          </button>

          <button 
            onClick={() => setIsAnimating(!isAnimating)}
            className={`px-3 py-1 text-[11px] font-bold rounded-lg border transition-all flex items-center gap-1.5 ${isAnimating ? 'bg-rose-500 text-white border-rose-600' : 'bg-white hover:bg-slate-50 text-emerald-600 border-slate-200 shadow-sm'}`}
          >
            {isAnimating ? <Square size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
            {isAnimating ? '停止演示' : '播放演化动画'}
          </button>

          <div className="hidden sm:flex items-center gap-1 bg-slate-50 border border-slate-200 p-0.5 rounded-lg">
            <button 
              onClick={() => setInfoPanel('knowledge')}
              className="px-3 py-1 text-[11px] font-bold text-slate-600 hover:text-indigo-600 hover:bg-white rounded transition-all flex items-center gap-1.5"
            >
              <GraduationCap size={14} />
              二次型知识
            </button>
            <div className="w-px h-3 bg-slate-200" />
            <button 
              onClick={() => setInfoPanel('ternary')}
              className="px-3 py-1 text-[11px] font-bold text-slate-600 hover:text-rose-600 hover:bg-white rounded transition-all flex items-center gap-1.5"
            >
              <Box size={14} />
              三元二次型
            </button>
            <div className="w-px h-3 bg-slate-200" />
            <button 
              onClick={() => setInfoPanel('guide')}
              className="px-3 py-1 text-[11px] font-bold text-slate-600 hover:text-amber-600 hover:bg-white rounded transition-all flex items-center gap-1.5"
            >
              <HelpCircle size={14} />
              实验指南
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full">
            <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
            <span className="text-[10px] font-medium text-indigo-700 uppercase tracking-wider">Active Visualization</span>
          </div>
          <button 
            onClick={() => setQ({ a: 1, b: 0, c: 1, d: 0, e: 0 })}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
            title="Reset to Circle"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left Side: Controls and Algebra (Workbench) */}
        <aside className="w-[320px] bg-white border-r border-slate-200 flex flex-col overflow-y-auto hidden lg:flex shrink-0">
          <div className="p-6 space-y-8">
            {/* Control Panel */}
            <section className="space-y-6">
              <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Algebra Workbench</h2>
              
              <div className="space-y-6">
                {[
                  { label: 'x² 系数 (a)', key: 'a' as const, value: q.a, min: -5, max: 5 },
                  { label: 'xy 交叉项 (b)', key: 'b' as const, value: q.b, min: -5, max: 5 },
                  { label: 'y² 系数 (c)', key: 'c' as const, value: q.c, min: -5, max: 5 },
                  { label: 'x 一次项 (d)', key: 'd' as const, value: q.d, min: -5, max: 5 },
                  { label: 'y 一次项 (e)', key: 'e' as const, value: q.e, min: -5, max: 5 }
                ].map(({ label, key, value, min, max }) => (
                  <div key={key} className="space-y-2">
                    <div className="flex justify-between text-[10px] font-mono text-slate-400 uppercase">
                      <span>{label}</span>
                      <span className="text-slate-900 font-bold">{value.toFixed(1)}</span>
                    </div>
                    <input 
                      type="range"
                      min={min}
                      max={max}
                      step="0.1"
                      value={value}
                      onChange={(e) => handleSliderChange(key, parseFloat(e.target.value))}
                      className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* Algebra View */}
            <section className="space-y-4">
              <h2 className="text-[10px] font-bold text-indigo-500 uppercase tracking-[0.2em] mb-4">Calculation Steps</h2>
              <AlgebraView q={q} steps={steps} />
            </section>

            {/* AI Hint Section */}
            <AIHint q={q} steps={steps} />

            {/* Inertia Theorem Section */}
            <InertiaView q={q} />
          </div>
        </aside>

        {/* Right Side: Visualization and Matrix */}
        <div className="flex-1 bg-slate-50 flex flex-col overflow-y-auto relative p-8">
           {/* Tab Switches (Mobile/Small Desktop) */}
          <div className="absolute top-12 left-12 z-40 bg-white/80 backdrop-blur border border-slate-200 rounded-lg p-1 flex shadow-sm">
            <button 
              onClick={() => setActiveTab('geometry')}
              className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === 'geometry' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              几何投影
            </button>
            <button 
              onClick={() => setActiveTab('surface')}
              className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === 'surface' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              3D 曲面
            </button>
            <button 
              onClick={() => setActiveTab('algebra')}
              className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === 'algebra' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              矩阵变换
            </button>
            <button 
              onClick={() => setActiveTab('taylor')}
              className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === 'taylor' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              泰勒展式
            </button>
          </div>

          <div className="flex flex-col gap-8">
            {/* Main Visualizer Area */}
            <div className="min-h-[500px] relative bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex items-center justify-center">
              {activeTab === 'surface' && <SurfaceView q={q} />}
              {activeTab === 'taylor' && <TaylorExpansionView q={q} />}
              {activeTab === 'geometry' && <GeometryView q={q} eigenData={eigenData} mode="geometry" />}
              {activeTab === 'algebra' && <GeometryView q={q} eigenData={eigenData} mode="algebra" />}
            </div>

            {/* Bottom Panel: Matrix and Meta Data */}
            <div className="h-64 flex gap-8 items-start">
              <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm flex-1">
                <MatrixView q={q} steps={steps} eigenData={eigenData} />
              </div>
              
              <div className="w-[300px] bg-white border border-slate-200 rounded-xl p-8 shadow-sm hidden xl:block shrink-0">
                <div className="flex items-center gap-2 mb-6">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Geometry Stats</h4>
                </div>
                <div className="space-y-4 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">λ₁ 特征值</span>
                    <span className="text-indigo-600 font-bold">{eigenData.l1.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">λ₂ 特征值</span>
                    <span className="text-indigo-600 font-bold">{eigenData.l2.toFixed(3)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">θ 旋转角</span>
                    <span className="font-bold">{(eigenData.theta * 180 / Math.PI).toFixed(1)}°</span>
                  </div>
                  <div className="flex flex-col gap-1 pt-2">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest">Eigenvectors (v₁, v₂)</span>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <div className="p-2 bg-indigo-50 border border-indigo-100 rounded text-[10px] text-indigo-700">
                        v₁: ({eigenData.v1[0].toFixed(2)}, {eigenData.v1[1].toFixed(2)})
                      </div>
                      <div className="p-2 bg-slate-50 border border-slate-100 rounded text-[10px] text-slate-600">
                        v₂: ({eigenData.v2[0].toFixed(2)}, {eigenData.v2[1].toFixed(2)})
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex flex-col gap-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-tighter">Geometric Form</span>
                    <span className="text-[11px] font-bold text-slate-800">
                      {eigenData.l1 * eigenData.l2 > 0 ? (eigenData.l1 > 0 ? "Positive Definite (Ellipse)" : "Negative Definite (Ellipse)") : (eigenData.l1 * eigenData.l2 < 0 ? "Indefinite (Hyperbola)" : "Semi-Definite")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <TransformationInfo q={q} eigenData={eigenData} />
          </div>
        </div>
      </main>

      {/* Footer */}
      {/* Eigenvalues Overlay */}
      <AnimatePresence>
        {isEigenOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEigenOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-6xl h-[90vh] max-h-[900px] overflow-hidden shadow-2xl rounded-2xl"
            >
              <EigenValueView q={q} eigenData={eigenData} onClose={() => setIsEigenOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="h-8 bg-slate-900 text-slate-400 flex items-center justify-between px-6 shrink-0 relative z-50">
        <div className="flex items-center gap-4 text-[9px] uppercase tracking-[0.2em] font-medium">
          <span className="text-indigo-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
            Compute Engine Ready
          </span>
          <span className="opacity-40">|</span>
          <span>Kernel: LinAlg-v4.2</span>
          <span className="hidden sm:inline">Coordinate Rotation Matrix: PᵀAP</span>
        </div>
        <div className="text-[9px] opacity-40 font-mono hidden sm:block">
          QUADRATIC_LAB_OS_v01 | LATENCY: 14ms
        </div>
      </footer>
    </div>
  );
}
