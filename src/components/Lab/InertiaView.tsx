import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Info } from 'lucide-react';
import { QuadraticForm, getEigenvalues } from '../../lib/math';

interface Props {
  q: QuadraticForm;
}

const InertiaView: React.FC<Props> = ({ q }) => {
  const { l1, l2 } = useMemo(() => getEigenvalues(q), [q]);

  const p = [l1, l2].filter(l => l > 0.0001).length;
  const n = [l1, l2].filter(l => l < -0.0001).length;
  const z = 2 - p - n;

  // Definiteness type
  const getDefiniteness = () => {
    if (p === 2) return { text: "正定 (Positive Definite)", color: "text-emerald-500", bg: "bg-emerald-500" };
    if (n === 2) return { text: "负定 (Negative Definite)", color: "text-rose-500", bg: "bg-rose-500" };
    if (p > 0 && n > 0) return { text: "不定 (Indefinite)", color: "text-amber-500", bg: "bg-amber-500" };
    if (p > 0 && z > 0) return { text: "半正定 (Positive Semi-definite)", color: "text-teal-400", bg: "bg-teal-400" };
    if (n > 0 && z > 0) return { text: "半负定 (Negative Semi-definite)", color: "text-orange-400", bg: "bg-orange-400" };
    return { text: "零矩阵 (Zero Matrix)", color: "text-slate-400", bg: "bg-slate-400" };
  };

  const status = getDefiniteness();

  return (
    <div className="mt-8 pt-8 border-t border-slate-100 flex flex-col gap-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-indigo-500" />
          <h3 className="text-[10px] font-bold text-slate-800 uppercase tracking-widest">惯性定理变化看板</h3>
        </div>
        <div className={`px-2 py-0.5 rounded-full ${status.bg.replace('bg-', 'bg-')}/10 border ${status.bg.replace('bg-', 'border-')}/20 text-[9px] font-bold ${status.color} uppercase tracking-tighter`}>
          {status.text}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {/* Positive Index */}
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col items-center justify-center relative overflow-hidden group">
          <div className="text-[9px] font-bold text-slate-400 uppercase mb-1">正惯性指数 (p)</div>
          <div className="text-xl font-mono font-bold text-slate-800">{p}</div>
          <div className={`absolute bottom-0 left-0 h-1 transition-all duration-500 ${p > 0 ? 'bg-emerald-500 w-full' : 'bg-slate-200 w-0'}`} />
          {p > 0 && <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]" />}
        </div>

        {/* Negative Index */}
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col items-center justify-center relative overflow-hidden group">
          <div className="text-[9px] font-bold text-slate-400 uppercase mb-1">负惯性指数 (q)</div>
          <div className="text-xl font-mono font-bold text-slate-800">{n}</div>
          <div className={`absolute bottom-0 left-0 h-1 transition-all duration-500 ${n > 0 ? 'bg-rose-500 w-full' : 'bg-slate-200 w-0'}`} />
          {n > 0 && <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]" />}
        </div>

        {/* Zero Index */}
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col items-center justify-center relative overflow-hidden group">
          <div className="text-[9px] font-bold text-slate-400 uppercase mb-1">退化指数 (z)</div>
          <div className="text-xl font-mono font-bold text-slate-800">{z}</div>
          <div className={`absolute bottom-0 left-0 h-1 transition-all duration-500 ${z > 0 ? 'bg-amber-400 w-full' : 'bg-slate-200 w-0'}`} />
          {z > 0 && <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shadow-[0_0_8px_rgba(251,191,36,0.6)]" />}
        </div>
      </div>

      <div className="p-3 bg-indigo-50/50 rounded-lg border border-indigo-100/50 flex gap-3 items-start">
        <Info size={14} className="text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-[10px] text-indigo-600 leading-relaxed italic">
          惯性定理指出：二次型在任意坐标变换下的正、负惯性指数保持不变。正是这些指数决定了二次曲面的基础几何分类（椭圆、双曲线或退化线段）。
        </p>
      </div>
    </div>
  );
};

export default InertiaView;
