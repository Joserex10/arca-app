// src/components/ShapeNode.tsx

import { NodeProps, Handle, Position } from 'reactflow';
import { useCallback } from 'react';
import { NodeResizer } from '@reactflow/node-resizer'; // <-- 1. Importar
import '@reactflow/node-resizer/dist/style.css'; // <-- 1. Importar estilos

type ShapeType = 'rectangle' | 'ellipse' | 'diamond' | 'parallelogram' | 'cylinder' | 'terminator';

interface ShapeNodeData {
  shape: ShapeType;
  label: string;
  onLabelChange: (label: string) => void;
}

const Shape = ({ shape }: { shape: ShapeType }) => {
  switch (shape) {
    case 'ellipse':
      return <ellipse cx="50" cy="50" rx="50" ry="35" className="fill-slate-700 stroke-slate-500" strokeWidth="2" />;
    case 'diamond':
      return <polygon points="50,0 100,50 50,100 0,50" className="fill-slate-700 stroke-slate-500" strokeWidth="2" />;
    case 'parallelogram':
      return <polygon points="25,0 100,0 75,100 0,100" className="fill-slate-700 stroke-slate-500" strokeWidth="2" />;
    case 'cylinder':
      return (
        <g className="fill-slate-700 stroke-slate-500" strokeWidth="2">
          <ellipse cx="50" cy="15" rx="48" ry="15" />
          <path d="M 2 15 V 85 C 2 96.045, 98 96.045, 98 85 V 15" />
          <ellipse cx="50" cy="85" rx="48" ry="15" />
        </g>
      );
    case 'terminator':
      return <rect x="0" y="0" width="100" height="100" rx="50" className="fill-slate-700 stroke-slate-500" strokeWidth="2" />;
    case 'rectangle':
    default:
      return <rect width="100" height="100" rx="8" className="fill-slate-700 stroke-slate-500" strokeWidth="2" />;
  }
};

export function ShapeNode({ data, selected }: NodeProps<ShapeNodeData>) {
  const onChange = useCallback((evt: React.ChangeEvent<HTMLTextAreaElement>) => {
    data.onLabelChange(evt.target.value);
  }, [data]);

  return (
    <div className="relative w-full h-full">
      <NodeResizer 
      isVisible={selected} 
      minWidth={100} 
      minHeight={60} 
      // ¡La clave para el círculo! Mantiene la proporción 1:1 al redimensionar
      keepAspectRatio={data.shape === 'ellipse' || data.shape === 'diamond'}
      />
      {/* --- PUNTOS DE ANCLAJE SIMPLES Y FUNCIONALES --- */}
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute w-full h-full">
        <Shape shape={data.shape} />
      </svg>
      
      <div className="nodrag w-full h-full flex items-center justify-center p-4">
        <textarea
          defaultValue={data.label}
          onChange={onChange}
          className="w-full bg-transparent text-center text-white outline-none resize-none"
        />
      </div>
    </div>
  );
}