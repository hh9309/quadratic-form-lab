import React, { useEffect, useRef } from 'react';
import katex from 'katex';
import { QuadraticForm } from '../../lib/math';

interface Props {
  q: QuadraticForm;
  eigenData: { l1: number, l2: number, theta: number, v1: number[], v2: number[] };
}

const MathBlock: React.FC<{ formula: string }> = ({ formula }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) {
      katex.render(formula, ref.current, { displayMode: true, throwOnError: false });
    }
  }, [formula]);
  return <div ref={ref} className="py-1" />;
};

const MappingDiagram: React.FC<{ theta: number }> = ({ theta }) => {
  const size = 180;
  const center = size / 2;
  const axisLen = 70;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  
  // A sample point P in the rotated system (fixed for visual clarity)
  const p_u = 40;
  const p_v = 30;
  
  // Transform P to original system (x, y) = R * (u, v)
  const p_x = p_u * cos - p_v * sin;
  const p_y = p_u * sin + p_v * cos;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        {/* Original System View */}
        <div className="flex flex-col items-center p-4 bg-slate-50 border border-slate-200 rounded-xl shadow-inner relative overflow-hidden">
          <div className="absolute top-2 right-2 text-[8px] font-bold text-slate-300">WORLD FRAME</div>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <defs>
              <marker id="arrowhead-slate" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#cbd5e1" />
              </marker>
              <marker id="arrowhead-indigo" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#4f46e5" />
              </marker>
            </defs>

            {/* Grid Lines */}
            <line x1={center - axisLen} y1={center} x2={center + axisLen} y2={center} stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4,4" markerEnd="url(#arrowhead-slate)" />
            <line x1={center} y1={center + axisLen} x2={center} y2={center - axisLen} stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4,4" markerEnd="url(#arrowhead-slate)" />
            
            {/* Rotated Axes (ghost) */}
            <g transform={`rotate(${-theta * 180 / Math.PI}, ${center}, ${center})`}>
              <line x1={center} y1={center} x2={center + axisLen} y2={center} stroke="#4f46e5" strokeWidth="1.5" opacity="0.3" markerEnd="url(#arrowhead-indigo)" />
              <line x1={center} y1={center} x2={center} y2={center - axisLen} stroke="#4f46e5" strokeWidth="1.5" opacity="0.3" markerEnd="url(#arrowhead-indigo)" />
            </g>

            {/* Point P Coordinates in Original system */}
            <line x1={center + p_x} y1={center} x2={center + p_x} y2={center - p_y} stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="2,2" opacity="0.4" />
            <line x1={center} y1={center - p_y} x2={center + p_x} y2={center - p_y} stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="2,2" opacity="0.4" />
            
            <circle cx={center + p_x} cy={center - p_y} r="4" fill="#f43f5e" className="animate-pulse" />
            <text x={center + p_x + 6} y={center - p_y - 6} fontSize="10" fill="#f43f5e" fontWeight="bold">P(x,y)</text>
            
            <text x={center + axisLen + 4} y={center + 12} fontSize="11" fill="#94a3b8" fontWeight="bold">X</text>
            <text x={center - 12} y={center - axisLen - 4} fontSize="11" fill="#94a3b8" fontWeight="bold">Y</text>
          </svg>
          <span className="mt-2 text-[9px] font-bold text-slate-500 uppercase tracking-tighter">大地坐标系 (XY)</span>
        </div>

        {/* Principal System View */}
        <div className="flex flex-col items-center p-4 bg-indigo-50 border border-indigo-100 rounded-xl shadow-inner relative overflow-hidden">
          <div className="absolute top-2 right-2 text-[8px] font-bold text-indigo-200 uppercase">Principal Frame</div>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            {/* Reuse markers defined in first SVG if they are on same page, but better re-define for safety or use global */}
            <defs>
              <marker id="arrowhead-indigo-2" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#4f46e5" />
              </marker>
            </defs>

            {/* Principal axes aligned */}
            <line x1={center - axisLen} y1={center} x2={center + axisLen} y2={center} stroke="#4f46e5" strokeWidth="2.5" markerEnd="url(#arrowhead-indigo-2)" />
            <line x1={center} y1={center + axisLen} x2={center} y2={center - axisLen} stroke="#4f46e5" strokeWidth="2.5" markerEnd="url(#arrowhead-indigo-2)" />

            {/* Point P Coordinates in Principal system */}
            <line x1={center + p_u} y1={center} x2={center + p_u} y2={center - p_v} stroke="#4f46e5" strokeWidth="1.5" strokeDasharray="2,2" opacity="0.4" />
            <line x1={center} y1={center - p_v} x2={center + p_u} y2={center - p_v} stroke="#4f46e5" strokeWidth="1.5" strokeDasharray="2,2" opacity="0.4" />
            
            <circle cx={center + p_u} cy={center - p_v} r="4" fill="#4f46e5" />
            <text x={center + p_u + 6} y={center - p_v - 6} fontSize="10" fill="#4f46e5" fontWeight="bold">P(x',y')</text>
            
            <text x={center + axisLen + 4} y={center + 12} fontSize="11" fill="#4f46e5" fontWeight="bold">x'</text>
            <text x={center - 12} y={center - axisLen - 4} fontSize="11" fill="#4f46e5" fontWeight="bold">y'</text>
          </svg>
          <span className="mt-2 text-[9px] font-bold text-indigo-600 uppercase tracking-tighter">主轴坐标系 (x'y')</span>
        </div>
      </div>
      
      <div className="flex items-center justify-center gap-4 text-[10px] text-slate-400 font-medium">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full border border-slate-300 border-dashed" />
          <span>静止参考系</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-indigo-500" />
          <span>随体坐标系 (主轴方向)</span>
        </div>
      </div>
    </div>
  );
};

const TransformationInfo: React.FC<Props> = ({ q, eigenData }) => {
  const c = Math.cos(eigenData.theta).toFixed(2);
  const s = Math.sin(eigenData.theta).toFixed(2);
  const ns = (-Math.sin(eigenData.theta)).toFixed(2);

  // Values for the matrix A
  const a = q.a;
  const h_coef = q.b / 2; // b is for xy, so coefficient is b/2
  const c_val = q.c;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 w-full mt-8">
      {/* Orthogonalization Module */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">正交化 (Orthogonalization)</h4>
          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[8px] font-bold rounded uppercase">Step-by-step Process</span>
        </div>
        
        <div className="space-y-6">
          {/* Step 1: Matrix A */}
          <div className="space-y-2">
            <h5 className="text-[10px] font-bold text-slate-800 flex items-center gap-2">
              <span className="w-4 h-4 bg-slate-900 text-white rounded-full flex items-center justify-center text-[8px]">1</span>
              构造对称矩阵 A
            </h5>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center">
              <MathBlock formula={`A = \\begin{bmatrix} ${a.toFixed(2)} & ${h_coef.toFixed(2)} \\\\ ${h_coef.toFixed(2)} & ${c_val.toFixed(2)} \\end{bmatrix}`} />
            </div>
          </div>

          {/* Step 2: Eigenvalues */}
          <div className="space-y-2">
            <h5 className="text-[10px] font-bold text-slate-800 flex items-center gap-2">
              <span className="w-4 h-4 bg-slate-900 text-white rounded-full flex items-center justify-center text-[8px]">2</span>
              计算特征值
            </h5>
            <p className="text-[10px] text-slate-500 italic">解特征方程：|λI - A| = 0</p>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center">
              <MathBlock formula={`\\lambda_1 = ${eigenData.l1.toFixed(2)}, \\quad \\lambda_2 = ${eigenData.l2.toFixed(2)}`} />
            </div>
          </div>

          {/* Step 3: Orthogonal Matrix P */}
          <div className="space-y-2">
            <h5 className="text-[10px] font-bold text-slate-800 flex items-center gap-2">
              <span className="w-4 h-4 bg-slate-900 text-white rounded-full flex items-center justify-center text-[8px]">3</span>
              构造正交矩阵 P (特征向量列)
            </h5>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-center">
              <MathBlock formula={`P = \\begin{bmatrix} v_1 & v_2 \\end{bmatrix} = \\begin{bmatrix} ${eigenData.v1[0].toFixed(2)} & ${eigenData.v2[0].toFixed(2)} \\\\ ${eigenData.v1[1].toFixed(2)} & ${eigenData.v2[1].toFixed(2)} \\end{bmatrix}`} />
            </div>
          </div>

          {/* Step 4: Normal Form Result */}
          <div className="space-y-2">
            <h5 className="text-[10px] font-bold text-slate-800 flex items-center gap-2">
              <span className="w-4 h-4 bg-indigo-600 text-white rounded-full flex items-center justify-center text-[8px]">4</span>
              对角化结果 (正交变换)
            </h5>
            <div className="p-3 bg-indigo-50/30 rounded-lg border border-indigo-100 flex items-center justify-center">
              <MathBlock formula={`P^T A P = \\begin{bmatrix} ${eigenData.l1.toFixed(2)} & 0 \\\\ 0 & ${eigenData.l2.toFixed(2)} \\end{bmatrix}`} />
            </div>
          </div>
        </div>
      </div>

      {/* Coordinate Mapping Relationships */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col h-full">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">坐标映射关系 (Coordinate Mapping)</h4>
          <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-[8px] font-bold rounded uppercase">Geometric View</span>
        </div>
        
        <div className="flex-1 grid grid-cols-1 gap-6">
          <div className="space-y-6">
            {/* Forward Mapping */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-600">{"1. 正向变换 (Forward: $\\mathbf{x} = P \\mathbf{x}'$)"}</p>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <MathBlock formula={`\\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} ${c} & ${ns} \\\\ ${s} & ${c} \\end{bmatrix} \\begin{bmatrix} x' \\\\ y' \\end{bmatrix}`} />
              </div>
            </div>

            {/* Inverse Mapping */}
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-slate-600">{"2. 逆向变换 (Inverse: $\\mathbf{x}' = P^T \\mathbf{x}$)"}</p>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <MathBlock formula={`\\begin{bmatrix} x' \\\\ y' \\end{bmatrix} = \\begin{bmatrix} ${c} & ${s} \\\\ ${ns} & ${c} \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix}`} />
              </div>
            </div>

            <p className="text-[10px] text-slate-400 italic">
              {"* 变换矩阵 $P$ 为旋转角 $\\theta = " + (eigenData.theta * 180 / Math.PI).toFixed(2) + "^\\circ$ 的正交旋转矩阵，满足 $P^{-1} = P^T$。"}
            </p>
          </div>

          <div className="pt-2">
            <h5 className="text-[10px] font-bold text-slate-800 mb-3 flex items-center gap-2">
              <span className="w-1.5 h-3 bg-amber-500 rounded-full" />
              几何映射示意
            </h5>
            <MappingDiagram theta={eigenData.theta} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransformationInfo;
