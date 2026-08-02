import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Center } from '@react-three/drei';
import * as THREE from 'three';
import { QuadraticForm } from '../../lib/math';

interface Props {
  q: QuadraticForm;
}

const Surface: React.FC<Props> = ({ q }) => {
  const meshRef = React.useRef<THREE.Mesh>(null);
  
  const segments = 60;
  const size = 10;
  const halfSize = size / 2;

  const { geometry, meshPosition } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    const positions = geo.attributes.position.array;

    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const y = positions[i + 1];
      // Quadratic form: z = ax^2 + bxy + cy^2 + dx + ey
      // Rotate coordinates to match math orientation (Z is up in mathematics often, but Three.js Y is up)
      // Here we'll treat the plane as XY and displace in Z
      const z = q.a * x * x + q.b * x * y + q.c * y * y + q.d * x + q.e * y;
      
      // Scaling for visualization
      positions[i + 2] = z * 0.1; 
    }
    
    geo.computeVertexNormals();
    return { geometry: geo, meshPosition: [0, 0, 0] as [number, number, number] };
  }, [q, segments, size]);

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial 
          color="#6366f1" 
          side={THREE.DoubleSide} 
          wireframe={false} 
          flatShading={false}
          metalness={0.1}
          roughness={0.5}
          transparent
          opacity={0.8}
        />
      </mesh>
      <mesh geometry={geometry}>
        <meshBasicMaterial color="#4338ca" wireframe transparent opacity={0.2} />
      </mesh>
    </group>
  );
};

const SurfaceView: React.FC<Props> = ({ q }) => {
  return (
    <div className="w-full h-full bg-slate-50">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[12, 12, 12]} fov={40} />
        <OrbitControls makeDefault minDistance={5} maxDistance={50} />
        
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1.5} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />

        <Center top position={[0, -1.2, 0]}>
          <Surface q={q} />
        </Center>

        <Grid 
          infiniteGrid 
          fadeDistance={30} 
          fadeStrength={5} 
          sectionSize={1} 
          sectionColor="#cbd5e1" 
          cellColor="#f1f5f9"
        />
        
        <axesHelper args={[5]} />
      </Canvas>
      
      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur border border-slate-200 p-3 rounded-lg text-[10px] space-y-1 font-mono text-slate-500 shadow-sm">
        <p className="font-bold text-slate-800 uppercase mb-2">3D Surface Legend</p>
        <p>Formula: z = {q.a.toFixed(2)}x² + {q.b.toFixed(2)}xy + {q.c.toFixed(2)}y² {q.d !== 0 ? `+ ${q.d.toFixed(2)}x` : ''} {q.e !== 0 ? `+ ${q.e.toFixed(2)}y` : ''}</p>
        <p>Grid: 1 unit × 1 unit</p>
        <p className="italic text-indigo-500">Rotate to see curvature peaks/valleys</p>
      </div>
    </div>
  );
};

export default SurfaceView;
