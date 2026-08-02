import React, { useEffect, useRef } from 'react';
import katex from 'katex';
import { QuadraticForm, Step } from '../../lib/math';

interface Props {
  q: QuadraticForm;
  steps: Step[];
}

export const MathText: React.FC<{ formula: string; display?: boolean }> = ({ formula, display = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      katex.render(formula, containerRef.current, {
        throwOnError: false,
        displayMode: display
      });
    }
  }, [formula, display]);

  return <div ref={containerRef} />;
};

export const MathBlock: React.FC<{ formula: string }> = ({ formula }) => (
  <div className="math-display">
    <MathText formula={formula} display />
  </div>
);

const AlgebraView: React.FC<Props> = ({ steps }) => {
  return (
    <div className="space-y-4">
      {steps.map((step, idx) => (
        <div key={idx} className="relative pl-6 border-l-2 border-slate-200 pb-2 group">
          <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-2 border-slate-200 group-last:border-indigo-500 transition-colors" />
          <p className={`text-[10px] font-bold mb-1 uppercase tracking-wider ${idx === steps.length - 1 ? 'text-indigo-600' : 'text-slate-400'}`}>
            Step {idx + 1}: {step.description}
          </p>
          <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg shadow-sm">
            <MathText formula={step.latex} display />
          </div>
        </div>
      ))}
    </div>
  );
};

export default AlgebraView;
