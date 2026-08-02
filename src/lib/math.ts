import { matrix, identity, multiply, transpose, inv } from 'mathjs';

export interface QuadraticForm {
  a: number;
  b: number; // coefficient of xy
  c: number;
  d: number; // coefficient of x
  e: number; // coefficient of y
}

export interface Step {
  description: string;
  latex: string;
  matrix: number[][];
  type: 'initial' | 'completing_square' | 'orthogonalization' | 'final';
}

export const getInitialMatrix = (q: QuadraticForm): number[][] => [
  [q.a, q.b / 2],
  [q.b / 2, q.c]
];

/**
 * Calculates the center of the conic section if it exists
 * ax^2 + bxy + cy^2 + dx + ey + f = 0
 * Center (h, k) satisfies:
 * 2ah + bk + d = 0
 * bh + 2ck + e = 0
 */
export const getCenter = (q: QuadraticForm): { h: number, k: number } => {
  const det = 4 * q.a * q.c - q.b * q.b;
  if (Math.abs(det) < 1e-6) return { h: 0, k: 0 }; // Singular
  
  const h = (q.b * q.e - 2 * q.c * q.d) / det;
  const k = (q.b * q.d - 2 * q.a * q.e) / det;
  return { h, k };
};

export const solveByCompletingSquare = (q: QuadraticForm): Step[] => {
  const steps: Step[] = [];
  const A = getInitialMatrix(q);
  
  const linearPart = `${q.d !== 0 ? (q.d > 0 ? ' + ' : ' - ') + Math.abs(q.d).toFixed(2) + 'x' : ''}${q.e !== 0 ? (q.e > 0 ? ' + ' : ' - ') + Math.abs(q.e).toFixed(2) + 'y' : ''}`;
  steps.push({
    description: "初始表达式",
    latex: `${q.a.toFixed(2)}x^2 ${q.b >= 0 ? '+' : ''}${q.b.toFixed(2)}xy ${q.c >= 0 ? '+' : ''}${q.c.toFixed(2)}y^2${linearPart}`,
    matrix: getInitialMatrix(q),
    type: 'initial'
  });

  if (q.b === 0 && q.d === 0 && q.e === 0) {
    steps.push({
      description: "已经是标准型",
      latex: `${q.a.toFixed(2)}x^2 + ${q.c.toFixed(2)}y^2`,
      matrix: getInitialMatrix(q),
      type: 'final'
    });
    return steps;
  }

  // Simplified: focusing on the quadratic core but noting the translation
  const { h, k } = getCenter(q);
  if (Math.abs(h) > 0.01 || Math.abs(k) > 0.01) {
    steps.push({
      description: "检测到一次项，核心位置发生平移",
      latex: `\\text{Center}: (${h.toFixed(2)}, ${k.toFixed(2)})`,
      matrix: getInitialMatrix(q),
      type: 'completing_square'
    });
  }

  if (q.a !== 0) {
    // Standard form approximation via completing square
    // f(x,y) = a(x + b/2a y + d/2a)^2 + (c - b^2/4a)y^2 + ...
    const coeffY2 = q.c - (q.b * q.b) / (4 * q.a);
    steps.push({
      description: "通过配方法消去交叉项 (示意)",
      latex: `${q.a.toFixed(2)}(x + ${(q.b / (2 * q.a)).toFixed(2)}y + ...) ^2 + ${coeffY2.toFixed(2)}y^2 + ...`,
      matrix: getInitialMatrix(q),
      type: 'completing_square'
    });
  }

  return steps;
};

export const getEigenvalues = (q: QuadraticForm) => {
  const a = q.a;
  const b = q.b / 2;
  const c = q.c;
  
  // Characteristic Eq: det(A - lambda*I) = 0
  // (a - l)(c - l) - b^2 = 0
  // l^2 - (a+c)l + ac - b^2 = 0
  const trace = a + c;
  const det = a * c - b * b;
  
  const delta = Math.sqrt(trace * trace - 4 * det);
  const l1 = (trace + delta) / 2;
  const l2 = (trace - delta) / 2;
  
  // Angle of rotation
  const theta = 0.5 * Math.atan2(2 * b, a - c);
  
  // Eigenvectors
  const v1 = [Math.cos(theta), Math.sin(theta)];
  const v2 = [-Math.sin(theta), Math.cos(theta)];
  
  return { l1, l2, theta, v1, v2 };
};
