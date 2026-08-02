import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Center, Text } from '@react-three/drei';
import * as THREE from 'three';
import { QuadraticForm } from '../../lib/math';

interface Props {
  q: QuadraticForm;
}

const FunctionSurfaces: React.FC<Props> = ({ q }) => {
  const segments = 50;
  const size = 6;

  // The base complex function (Real)
  // We want it to be roughly matching the quadratic form at the origin, 
  // but with significant higher-order warping further away.
  const realGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    const positions = geo.attributes.position.array;

    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      
      // Taylor expansion components: 1/2 * (ax^2 + bxy + cy^2)
      // We divide by 2 because 2nd order Taylor term is 1/2 * x^T * H * x
      const base = 0.5 * (q.a * x * x + q.b * x * y + q.c * y * y);
      
      // Add some non-linear "noise" or higher order terms to make it a "complex function"
      // e.g., sin/cos terms or higher powers
      const higherOrder = 0.1 * (Math.pow(x, 3) - Math.pow(y, 3) + Math.cos(x * 2) * Math.sin(y * 2));
      
      const z = base + higherOrder;
      positions[i + 2] = z * 0.4; // Visual scaling factor
    }
    
    geo.computeVertexNormals();
    return geo;
  }, [q, size, segments]);

  // The Quadratic Approximation (Taylor)
  const approxGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(3, 3, 20, 20); // Smaller range to show local nature
    const positions = geo.attributes.position.array;

    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      
      // Pure quadratic form (Hessian term)
      const z = 0.5 * (q.a * x * x + q.b * x * y + q.c * y * y);
      
      positions[i + 2] = z * 0.4;
    }
    
    geo.computeVertexNormals();
    return geo;
  }, [q]);

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      {/* Real Complex Function */}
      <mesh geometry={realGeometry}>
        <meshStandardMaterial 
          color="#94a3b8" 
          side={THREE.DoubleSide} 
          transparent
          opacity={0.4}
          metalness={0.2}
          roughness={0.8}
        />
      </mesh>
      
      {/* Local Quadratic Approximation (Hessian) */}
      <mesh geometry={approxGeometry} position={[0, 0, 0.01]}>
        <meshStandardMaterial 
          color="#6366f1" 
          side={THREE.DoubleSide} 
          wireframe
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Point of expansion */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshBasicMaterial color="#f43f5e" />
      </mesh>
    </group>
  );
};

const TaylorExpansionView: React.FC<Props> = ({ q }) => {
  return (
    <div className="w-full h-full bg-slate-50 relative">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[8, 8, 8]} fov={40} />
        <OrbitControls makeDefault />
        
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 10, 5]} intensity={1} castShadow />
        <pointLight position={[-5, -5, -5]} intensity={0.5} />

        <Center top position={[0, -0.5, 0]}>
          <FunctionSurfaces q={q} />
        </Center>

        <Grid 
          infiniteGrid 
          fadeDistance={20} 
          fadeStrength={5} 
          sectionSize={1} 
          sectionColor="#cbd5e1" 
          cellColor="#f1f5f9"
        />
        
        <axesHelper args={[3]} />
      </Canvas>
      
      {/* Legend & Info */}
      <div className="absolute top-4 right-4 max-w-xs space-y-4">
        <div className="bg-white/90 backdrop-blur border border-slate-200 p-4 rounded-xl shadow-lg">
          <h3 className="text-sm font-bold text-slate-800 mb-2">泰勒展式与 Hessian 矩阵</h3>
          <p className="text-[10px] text-slate-600 leading-relaxed mb-3">
            在点 $P(0,0)$ 处，任意光滑函数 $f(x,y)$ 都可以近似为：
            <br />
            <span className="text-indigo-600 font-mono">f(x,y) ≈ f(P) + ∇f(P)ᵀv + ½vᵀHv</span>
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-slate-400 opacity-40 rounded"></div>
              <span className="text-[10px] text-slate-500 font-medium tracking-tight">复杂真实函数 (真实曲面)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 border border-indigo-500 rounded"></div>
              <span className="text-[10px] text-indigo-600 font-bold tracking-tight">二次型近似 (Hessian 决定)</span>
            </div>
          </div>
        </div>
        
        <div className="bg-indigo-600 text-white p-4 rounded-xl shadow-lg">
          <h4 className="text-[10px] font-bold uppercase tracking-widest mb-2 opacity-80">当前局部特征</h4>
          <div className="text-xs font-medium">
            {q.a * q.c - (q.b/2)*(q.b/2) > 0 ? (
              q.a > 0 ? "局部极小值 (碗状正定)" : "局部极大值 (覆碗状负定)"
            ) : (
              q.a * q.c - (q.b/2)*(q.b/2) < 0 ? "鞍点 (马鞍形不定)" : "退化点/临界情况"
            )}
          </div>
          <p className="text-[9px] mt-2 opacity-70 leading-normal">
            Hessian 矩阵的特征值符号直接决定了该临界点的属性。
          </p>
        </div>
      </div>
    </div>
  );
};

export default TaylorExpansionView;
