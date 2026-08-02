import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info } from 'lucide-react';
import { QuadraticForm, Step } from '../../lib/math';

interface Props {
  q: QuadraticForm;
  steps: Step[];
  eigenData: { l1: number, l2: number, theta: number, v1: number[], v2: number[] };
}

interface MatrixGridProps {
  matrix: number[][];
  label: string;
  isAccent?: boolean;
  tooltip: string;
}

const MatrixGrid: React.FC<MatrixGridProps> = ({ matrix, label, isAccent, tooltip }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="flex flex-col items-center">
      <div className="relative mb-4 flex items-center gap-1.5 px-2 py-1 rounded-md transition-colors hover:bg-slate-50 cursor-help"
           onMouseEnter={() => setShowTooltip(true)}
           onMouseLeave={() => setShowTooltip(false)}>
        <p className={`text-[10px] font-mono font-bold tracking-widest ${isAccent ? 'text-indigo-400' : 'text-slate-400'}`}>
          [ {label} ]
        </p>
        <Info size={10} className={isAccent ? 'text-indigo-300' : 'text-slate-300'} />
        
        <AnimatePresence>
          {showTooltip && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-800 text-white text-[10px] rounded shadow-xl z-50 text-center pointer-events-none"
            >
              {tooltip}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className={`relative p-4 border-l-2 border-r-2 ${isAccent ? 'border-indigo-500' : 'border-slate-800'}`}>
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 font-mono text-xl text-center">
          {matrix.flat().map((val, i) => (
            <span key={i} className={val === 0 && isAccent ? 'text-slate-200' : (isAccent ? 'text-indigo-600' : 'text-slate-800')}>
              {val === 0 ? "0" : val.toFixed(2)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

const MatrixView: React.FC<Props> = ({ q, steps, eigenData }) => {
  const initialMatrix = [
    [q.a, q.b / 2],
    [q.b / 2, q.c]
  ];

  const diagonalMatrix = [
    [eigenData.l1, 0],
    [0, eigenData.l2]
  ];

  // Rotation Matrix P
  const c = Math.cos(eigenData.theta);
  const s = Math.sin(eigenData.theta);
  const pMatrix = [
    [c, -s],
    [s, c]
  ];

  return (
    <div className="flex flex-col h-full w-full">
      <h2 className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8">Matrix Transformation Dynamics</h2>
      
      <div className="flex items-center justify-around w-full">
        <MatrixGrid 
          matrix={initialMatrix} 
          label="A" 
          tooltip="原始二次型矩阵，描述在大地坐标系下的几何性质（含交叉项）。"
        />
        
        <div className="text-xl text-slate-300">→</div>

        <MatrixGrid 
          matrix={pMatrix} 
          label="P" 
          tooltip="正交变换矩阵（旋转矩阵），由特征向量组成，用于在不同坐标轴间建立映射。"
        />

        <div className="text-xl text-slate-300">→</div>

        <MatrixGrid 
          matrix={diagonalMatrix} 
          label="PᵀAP" 
          isAccent 
          tooltip="标准型矩阵（对角矩阵），消除了 xy 交叉项，其对角线元素即为特征值。"
        />
      </div>
    </div>
  );
};

export default MatrixView;
