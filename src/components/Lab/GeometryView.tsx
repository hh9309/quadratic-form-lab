import React, { useRef, useEffect } from 'react';
import { QuadraticForm, getCenter } from '../../lib/math';

interface Props {
  q: QuadraticForm;
  eigenData: { l1: number, l2: number, theta: number, v1: number[], v2: number[] };
  mode: 'algebra' | 'geometry' | 'surface';
}

const drawArrow = (ctx: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number, color: string) => {
  const headlen = 10;
  const angle = Math.atan2(toY - fromY, toX - fromX);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
};

const GeometryView: React.FC<Props> = ({ q, eigenData, mode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI screens
    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      draw();
    };

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const scale = Math.min(width, height) / 14; 

      const matrix = [
        [q.a, q.b / 2],
        [q.b / 2, q.c]
      ];

      // Draw Background Grid (Static)
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      for (let x = -10; x <= 10; x += 1) {
        ctx.moveTo(centerX + x * scale, 0); ctx.lineTo(centerX + x * scale, height);
        ctx.moveTo(0, centerY + x * scale); ctx.lineTo(width, centerY + x * scale);
      }
      ctx.stroke();

      // Mode Specific Drawing
      if (mode === 'algebra') {
        // --- MATRIX TRANSFORMATION MODE ---
        // Draw the transformed grid
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        
        // Vertical lines mapping
        for (let x = -5; x <= 5; x++) {
          ctx.beginPath();
          for (let y = -5; y <= 5; y += 0.2) {
            const tx = x * matrix[0][0] + y * matrix[0][1];
            const ty = x * matrix[1][0] + y * matrix[1][1];
            if (y === -5) ctx.moveTo(centerX + tx * scale, centerY - ty * scale);
            else ctx.lineTo(centerX + tx * scale, centerY - ty * scale);
          }
          ctx.stroke();
        }
        // Horizontal lines mapping
        for (let y = -5; y <= 5; y++) {
          ctx.beginPath();
          for (let x = -5; x <= 5; x += 0.2) {
            const tx = x * matrix[0][0] + y * matrix[0][1];
            const ty = x * matrix[1][0] + y * matrix[1][1];
            if (x === -5) ctx.moveTo(centerX + tx * scale, centerY - ty * scale);
            else ctx.lineTo(centerX + tx * scale, centerY - ty * scale);
          }
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Label for transformation
        ctx.fillStyle = '#6366f1';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('矩阵变换: 线性空间的伸缩与旋转', 20, 30);
        ctx.font = '10px JetBrains Mono';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('A [x y]ᵀ = [x\' y\']ᵀ', 20, 45);

        // Draw Transformation of Basis Vectors
        drawArrow(ctx, centerX, centerY, centerX + matrix[0][0] * scale, centerY - matrix[1][0] * scale, '#f43f5e'); // i-hat transformed
        drawArrow(ctx, centerX, centerY, centerX + matrix[0][1] * scale, centerY - matrix[1][1] * scale, '#8b5cf6'); // j-hat transformed
        
      } else {
        // --- GEOMETRY PROJECTION / LEVEL SET MODE ---
        const { l1, l2, theta } = eigenData;
        const { h, k } = getCenter(q);
        const drawCX = centerX + h * scale;
        const drawCY = centerY - k * scale;

        // Label
        ctx.fillStyle = '#6366f1';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('几何投影: 二次型的等值线 (Level Set)', 20, 30);
        ctx.font = '10px JetBrains Mono';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('xᵀAx = Constant', 20, 45);

        // Principal Axes (Rotated)
        ctx.save();
        ctx.translate(drawCX, drawCY);
        ctx.rotate(-theta);
        
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)';
        ctx.beginPath();
        ctx.moveTo(-width, 0); ctx.lineTo(width, 0);
        ctx.moveTo(0, -height); ctx.lineTo(0, height);
        ctx.stroke();
        ctx.setLineDash([]);

        const constant = 4; // Standard visual constant
        
        const drawEllipse = (val1: number, val2: number, c: number, stroke: string, fill?: string) => {
          const a = Math.sqrt(c / Math.abs(val1)) * scale;
          const b = Math.sqrt(c / Math.abs(val2)) * scale;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(0, 0, a, b, 0, 0, 2 * Math.PI);
          ctx.stroke();
          if (fill) {
            ctx.fillStyle = fill;
            ctx.fill();
          }
        };

        if (l1 > 0 && l2 > 0) {
          drawEllipse(l1, l2, constant, '#6366f1', 'rgba(99, 102, 241, 0.05)');
        } else if (l1 < 0 && l2 < 0) {
          ctx.setLineDash([5, 5]);
          drawEllipse(l1, l2, constant, '#ef4444', 'rgba(239, 68, 68, 0.03)');
          ctx.setLineDash([]);
        } else if ((l1 * l2) < 0) {
          // Hyperbola
          const positiveL = l1 > 0 ? l1 : l2;
          const negativeL = l1 > 0 ? l2 : l1;
          const isXPositive = l1 > 0;
          const a = Math.sqrt(constant / positiveL) * scale;
          const b = Math.sqrt(constant / Math.abs(negativeL)) * scale;
          
          ctx.strokeStyle = '#6366f1';
          ctx.lineWidth = 3;
          const drawHyperbolaBranch = (sign: number) => {
            ctx.beginPath();
            for (let t = -2.5; t <= 2.5; t += 0.05) {
              const x = sign * a * Math.cosh(t);
              const y = b * Math.sinh(t);
              const px = isXPositive ? x : y;
              const py = isXPositive ? y : x;
              if (t === -2.5) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
          };
          drawHyperbolaBranch(1);
          drawHyperbolaBranch(-1);
        }
        ctx.restore();

        // Eigenvectors
        const arrowLen = 1.5 * scale;
        drawArrow(ctx, drawCX, drawCY, drawCX + Math.cos(theta) * arrowLen, drawCY - Math.sin(theta) * arrowLen, '#6366f1');
        drawArrow(ctx, drawCX, drawCY, drawCX - Math.sin(theta) * arrowLen, drawCY - Math.cos(theta) * arrowLen, '#94a3b8');
      }

      // Origin
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(centerX, centerY, 3, 0, 2 * Math.PI);
      ctx.fill();

      // Main Axes (Static)
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, centerY); ctx.lineTo(width, centerY);
      ctx.moveTo(centerX, 0); ctx.lineTo(centerX, height);
      ctx.stroke();
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    return () => window.removeEventListener('resize', resizeCanvas);
  }, [q, eigenData]);

  return <canvas ref={canvasRef} className="w-full h-full" />;
};

export default GeometryView;
