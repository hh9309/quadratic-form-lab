import React from 'react';
import { motion } from 'motion/react';
import { QuadraticForm } from '../../lib/math';
import { MathBlock } from './AlgebraView';
import { Target, Zap, RotateCw, Scaling, X } from 'lucide-react';

interface Props {
  q: QuadraticForm;
  eigenData: { l1: number, l2: number, theta: number, v1: number[], v2: number[] };
  onClose?: () => void;
}

const EigenValueView: React.FC<Props> = ({ q, eigenData, onClose }) => {
  const { l1, l2, theta, v1, v2 } = eigenData;

  return (
    <div className="w-full h-full p-8 pb-16 flex flex-col bg-white rounded-xl shadow-2xl relative overflow-y-auto">
      {onClose && (
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all z-20"
        >
          <X size={20} />
        </button>
      )}
      <div className="flex items-center justify-between mb-8 pr-10">
        <div>
          <h2 className="text-xl font-bold text-slate-800">特征值与特征向量</h2>
          <p className="text-sm text-slate-500 mt-1">Eigenvalues & Eigenvectors: 揭示矩阵变换的核心力量</p>
        </div>
        <div className="flex gap-2">
          <div className="px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
            Diagonalization
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Mathematical Concepts */}
        <div className="space-y-8">
          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-700 uppercase tracking-wider">
              <Target size={16} className="text-indigo-500" />
              1. 特征值方程
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {"寻找一个标量 $\\lambda$ 和一个非零向量 $\\mathbf{v}$，使得变换后的方向保持不变："}
            </p>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <MathBlock formula="A\mathbf{v} = \lambda\mathbf{v} \iff (A - \lambda I)\mathbf{v} = 0" />
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-700 uppercase tracking-wider">
              <Zap size={16} className="text-amber-500" />
              2. 本次实验室数据的解
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                <p className="text-[10px] font-bold text-indigo-400 uppercase mb-2">主特征值 λ₁</p>
                <div className="text-2xl font-mono font-bold text-indigo-600">{l1.toFixed(2)}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">次特征值 λ₂</p>
                <div className="text-2xl font-mono font-bold text-slate-600">{l2.toFixed(2)}</div>
              </div>
            </div>
            <div className="p-4 bg-slate-900 rounded-xl text-white">
              <p className="text-[10px] font-bold text-slate-500 uppercase mb-3">特征向量的方向</p>
              <div className="space-y-2 font-mono text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-indigo-400">{"$\\mathbf{v}_1$:"}</span>
                  <span>({v1[0].toFixed(2)}, {v1[1].toFixed(2)})</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">{"$\\mathbf{v}_2$:"}</span>
                  <span>({v2[0].toFixed(2)}, {v2[1].toFixed(2)})</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Explanations */}
        <div className="space-y-8">
          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-700 uppercase tracking-wider">
              <RotateCw size={16} className="text-indigo-500" />
              变换的几何本质
            </h3>
            <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
              <div className="p-4 bg-amber-50 border-l-4 border-amber-400 rounded-r-xl">
                <p className="font-bold text-amber-800 mb-1">主轴定理 (Principal Axis Theorem)</p>
                {"矩阵 $A$ 的特征向量给出了二次型在大地坐标系下的“主方向”。当我们将坐标系旋转到这些方向时，交叉项 $xy$ 就会消失。"}
              </div>
              
              <div className="flex gap-4">
                <div className="flex-1 p-4 border border-slate-100 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="font-bold text-slate-800">旋转</span>
                  </div>
                  <p className="text-xs text-slate-500">坐标系旋转 $\theta = {(theta * 180 / Math.PI).toFixed(2)}^\circ$ 对齐特征向量。</p>
                </div>
                <div className="flex-1 p-4 border border-slate-100 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="font-bold text-slate-800">伸缩</span>
                  </div>
                  <p className="text-xs text-slate-500">在新坐标轴下，二次型沿轴的伸缩比例由 $\lambda_1, \lambda_2$ 决定。</p>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-700 uppercase tracking-wider">
              <Scaling size={16} className="text-indigo-500" />
              为什么特征值决定形状？
            </h3>
            <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
              <ul className="space-y-3">
                {[
                  { cond: "λ₁, λ₂ 同号", res: "椭圆 (Ellipse)", desc: "能量面在该方向上有界闭合" },
                  { cond: "λ₁, λ₂ 异号", res: "双曲线 (Hyperbola)", desc: "存在鞍点，在一个方向发散而在另一个收缩" },
                  { cond: "λ₁ 或 λ₂ 为 0", res: "抛物线 (Parabola)", desc: "变换在特定方向上失去维数" }
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-indigo-300 shrink-0" />
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <span className="text-[11px] font-bold text-slate-400">{item.cond}</span>
                        <span className="text-[11px] font-bold text-indigo-600">{item.res}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>

      <div className="mt-12 p-6 bg-indigo-900 text-white rounded-2xl shadow-indigo-200/50 shadow-xl overflow-hidden relative">
        <div className="relative z-10">
          <h4 className="text-base font-bold mb-2">矩阵对角化的终极统一</h4>
          <p className="text-sm opacity-80 leading-relaxed max-w-2xl">
            {"当我们求出特征值和特征向量后，原始矩阵 $A$ 可以分解为 $A = P D P^T$。在二次型 $f(\\mathbf{x}) = \\mathbf{x}^T A \\mathbf{x}$ 中代入 $\\mathbf{x} = P \\mathbf{u}$，我们得到 $f(\\mathbf{x}) = \\mathbf{u}^T (P^T A P) \\mathbf{u} = \\mathbf{u}^T D \\mathbf{u}$。这个对角矩阵 $D$ 的对角线元素正是特征值 $\\lambda$。"}
          </p>
        </div>
        <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute right-12 top-1/2 -translate-y-1/2 text-8xl font-black opacity-10 select-none">
          λ
        </div>
      </div>
    </div>
  );
};

export default EigenValueView;
