// src/components/TextNode.tsx

import { NodeProps, Handle, Position } from 'reactflow';
import { useCallback } from 'react';
import { NodeResizer } from '@reactflow/node-resizer'; // <-- 1. Importar
import '@reactflow/node-resizer/dist/style.css';

// La 'data' del nodo contendrá el texto y una función para notificar cambios
export interface TextNodeData {
  label: string;
  onLabelChange: (label: string) => void;
}

export function TextNode({ data, selected }: NodeProps<TextNodeData>) {
  const onChange = useCallback((evt: React.ChangeEvent<HTMLTextAreaElement>) => {
    // Cuando el textarea cambia, llamamos a la función que nos pasaron
    data.onLabelChange(evt.target.value);
  }, [data]);

  return (
  // El div principal ya no necesita 'relative' por ahora
  <div className="bg-slate-800 border-2 border-slate-600 rounded-md p-2 text-white">
    <NodeResizer isVisible={selected} minWidth={100} minHeight={40} />
    {/* --- MANIJAS SIMPLES, IGUAL QUE EN ImageNode --- */}
    <Handle type="target" position={Position.Top} />
    <Handle type="source" position={Position.Bottom} />
    
    <textarea
      defaultValue={data.label}
      onChange={onChange}
      // La clase 'nodrag' se queda en el textarea, que es donde debe estar
      className="w-full h-full bg-transparent text-center text-white outline-none resize-none nodrag"
      rows={3}
    />
  </div>
);
}