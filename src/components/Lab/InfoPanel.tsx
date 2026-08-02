import React from 'react';
import { X, Book, HelpCircle, Box } from 'lucide-react';
import katex from 'katex';

interface InfoPanelProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'knowledge' | 'guide' | 'ternary';
}

const MathBlock: React.FC<{ formula: string }> = ({ formula }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (ref.current) {
      katex.render(formula, ref.current, { displayMode: true, throwOnError: false });
    }
  }, [formula]);
  return <div ref={ref} className="py-2" />;
};

const InfoPanel: React.FC<InfoPanelProps> = ({ isOpen, onClose, type }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" 
        onClick={onClose}
      />
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {type === 'knowledge' ? (
              <>
                <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
                  <Book size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-800">二次型数学知识</h2>
              </>
            ) : type === 'ternary' ? (
              <>
                <div className="w-8 h-8 bg-rose-100 text-rose-600 rounded-lg flex items-center justify-center">
                  <Box size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-800">三元二次型与空间切片</h2>
              </>
            ) : (
              <>
                <div className="w-8 h-8 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center">
                  <HelpCircle size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-800">实验操作指南</h2>
              </>
            )}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 overflow-y-auto space-y-8 scrollbar-thin">
          {type === 'knowledge' ? (
            <>
              <section className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-indigo-500">1. 基本定义</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {"二次型是关于变量 $x_1, x_2, \dots, x_n$ 的二次齐次多项式。在本实验室中，我们关注二维情况："}
                </p>
                <MathBlock formula="f(x, y) = ax^2 + bxy + cy^2" />
                <p className="text-sm text-slate-600">
                  {"它可以写成矩阵形式：$f(x, y) = \\mathbf{x}^T A \\mathbf{x}$，其中矩阵 $A$ 对称："}
                </p>
                <MathBlock formula="A = \begin{bmatrix} a & b/2 \\ b/2 & c \end{bmatrix}" />
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-indigo-500">2. 二次曲线分类</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 className="font-bold text-slate-800 mb-2">{"正定 (椭圆面)"}</h4>
                    <p className="text-xs text-slate-500 mb-3">{"$\\lambda_1, \\lambda_2 > 0$: 开口向上的椭圆抛物面。"}</p>
                    <MathBlock formula="z = \lambda_1 u^2 + \lambda_2 v^2" />
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 className="font-bold text-slate-800 mb-2">{"不定 (鞍面)"}</h4>
                    <p className="text-xs text-slate-500 mb-3">{"$\\lambda_1 \\lambda_2 < 0$: 马鞍形（双曲抛物面）。"}</p>
                    <MathBlock formula="z = \lambda_1 u^2 - |\lambda_2| v^2" />
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 className="font-bold text-slate-800 mb-2">{"3D 视角意义"}</h4>
                    <p className="text-xs text-slate-500 mb-3">{"在 3D 下，二次型表现为曲面：$z = f(x, y)$"}</p>
                    <MathBlock formula="f(x, y) = \text{const}" />
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <h4 className="font-bold text-slate-800 mb-2">标准型</h4>
                    <p className="text-xs text-slate-500 mb-3">通过正交变换消去交叉项 $xy$：</p>
                    <MathBlock formula="f = \lambda_1 u^2 + \lambda_2 v^2" />
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-indigo-500">3. 几何意义</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  特征值决定了曲线在该方向上的“伸缩系数”，而特征向量则决定了曲线的主轴方向。正交化的本质就是寻找一个新的坐标系（主轴坐标系），使得在这个坐标系下，描述物体的方程最为简单。
                </p>
              </section>
            </>
          ) : type === 'ternary' ? (
            <>
              <section className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-rose-500">1. 三元二次型定义</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {"三元二次型涉及三个变量 $x, y, z$，其一般形式为："}
                </p>
                <MathBlock formula="f(x, y, z) = a_{11}x^2 + a_{22}y^2 + a_{33}z^2 + 2a_{12}xy + 2a_{13}xz + 2a_{23}yz" />
                <p className="text-sm text-slate-600">
                  {"三元二次型在空间中通常表示一个二次曲面（如椭球面、双曲面等）。它的对称矩阵 $A$ 为 3×3 矩阵。"}
                </p>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-rose-500">2. 空间切片 (Slicing)</h3>
                <div className="p-4 bg-rose-50/50 rounded-xl border border-rose-100">
                  <p className="text-sm text-slate-700 leading-relaxed italic">
                    {"“切片”是将高维问题降维观察的利器。当我们令 $z = k$ (常数) 时，三元二次型就退化为一个二元二次曲线。"}
                  </p>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  通过在不同高度 $z$ 进行切片，我们可以完整重构出 3D 空间中的几何体。例如，椭球面的所有切片都是椭圆。
                </p>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-rose-500">3. 复杂案例详解 (配方法)</h3>
                <div className="space-y-4">
                  <div className="p-5 bg-slate-900 rounded-xl text-slate-300 font-mono text-[11px] leading-relaxed shadow-lg">
                    <p className="text-rose-400 font-bold mb-2">目标：化 $f(x,y,z) = x^2 + 2y^2 + 5z^2 + 2xy + 2xz + 6yz$ 为标准型</p>
                    
                    <div className="space-y-3">
                      <div>
                        <p className="text-white">步骤 1：针对 $x$ 配方</p>
                        <p className="pl-4">{"$f = (x^2 + 2xy + 2xz) + 2y^2 + 5z^2 + 6yz$"}</p>
                        <p className="pl-4 text-emerald-400">{"$f = (x + y + z)^2 - (y+z)^2 + 2y^2 + 5z^2 + 6yz$"}</p>
                      </div>

                      <div>
                        <p className="text-white">步骤 2：整理剩余项</p>
                        <p className="pl-4">{"$f = (x+y+z)^2 - y^2 - 2yz - z^2 + 2y^2 + 5z^2 + 6yz$"}</p>
                        <p className="pl-4">{"$f = (x+y+z)^2 + y^2 + 4yz + 4z^2$"}</p>
                      </div>

                      <div>
                        <p className="text-white">步骤 3：针对 $y$ 继续配方</p>
                        <p className="pl-4">{"$f = (x+y+z)^2 + (y^2 + 4yz + 4z^2)$"}</p>
                        <p className="pl-4 text-emerald-400">{"$f = (x+y+z)^2 + (y + 2z)^2 + 0z^2$"}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-700">
                        <p className="text-white">结论 (标准型)：</p>
                        <p className="pl-4 text-rose-300">{"令 $u = x+y+z, v = y+2z, w = z$"}</p>
                        <p className="pl-4 font-bold text-rose-400">{"$f = u^2 + v^2 + 0w^2$ (正半定)"}</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 italic">注：此例中 $z$ 项最后系数为 0，说明该几何体在空间中沿 $w$ 轴方向是无限延伸的柱面状结构。</p>
                </div>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-amber-500">操作说明</h3>
                <div className="space-y-4">
                  <div className="flex gap-4 p-4 hover:bg-slate-50 transition-colors rounded-xl border border-transparent hover:border-slate-100">
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 text-xs">1</div>
                    <div>
                      <h4 className="font-bold text-slate-800 mb-1">调整参数</h4>
                      <p className="text-sm text-slate-500">在左侧 Workbench 调整 $a, b, c$ 的滑块。注意 $b$ 为交叉项 $xy$ 的系数，它会导致曲线发生旋转。</p>
                    </div>
                  </div>
                  <div className="flex gap-4 p-4 hover:bg-slate-50 transition-colors rounded-xl border border-transparent hover:border-slate-100">
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 text-xs">2</div>
                    <div>
                      <h4 className="font-bold text-slate-800 mb-1">切换 3D 曲面</h4>
                      <p className="text-sm text-slate-500">点击“3D 曲面”切片，观察二元函数 $z = f(x,y)$ 的几何形状。你会发现椭圆对应的是抛物盆，双曲线对应的是马鞍面。</p>
                    </div>
                  </div>
                  <div className="flex gap-4 p-4 hover:bg-slate-50 transition-colors rounded-xl border border-transparent hover:border-slate-100">
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 text-xs">3</div>
                    <div>
                      <h4 className="font-bold text-slate-800 mb-1">观察代数配方</h4>
                      <p className="text-sm text-slate-500">Calculation Steps 区会自动动态展示配方法。对比配方后的表达式与几何图形，建立“消除 $xy$”即是“转正主轴”的直观印象。</p>
                    </div>
                  </div>
                  <div className="flex gap-4 p-4 hover:bg-slate-50 transition-colors rounded-xl border border-transparent hover:border-slate-100">
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 text-xs">3</div>
                    <div>
                      <h4 className="font-bold text-slate-800 mb-1">矩阵联动</h4>
                      <p className="text-sm text-slate-500">底部板展示矩阵 $A$ 经过正交矩阵 $P$ 变换为对角阵 $D$ 的过程。特征值 $\lambda$ 就是 $D$ 对角线上的元素。</p>
                    </div>
                  </div>
                </div>
              </section>
              
              <section className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                <p className="text-xs text-indigo-800 leading-relaxed">
                  <strong>专家建议：</strong>尝试将 $b$ 调节为 $0$，你会发现几何图形的主轴完美契合 $X, Y$ 轴。这便说明交叉项 $bxy$ 是导致旋转的根本原因。
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default InfoPanel;
