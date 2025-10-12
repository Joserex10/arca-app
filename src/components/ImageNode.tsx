import { useState, useEffect } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { NodeResizer } from '@reactflow/node-resizer'; // <-- Importar
import '@reactflow/node-resizer/dist/style.css';

interface ImageNodeData {
  src: string;
  vaultPath: string;
}

export function ImageNode({ data, selected }: NodeProps<ImageNodeData>) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    if (data.src && data.vaultPath) {
      window.api.getAssetUrl(data.vaultPath, data.src).then(url => {
        if (url) {
          setImageUrl(url);
        }
      });
    }
  }, [data.src, data.vaultPath]);

  return (
    <div style={{ border: '1px solid #555', borderRadius: '4px', padding: '5px' }}>
      <NodeResizer 
        isVisible={selected} 
        minWidth={100} 
        minHeight={100} 
        keepAspectRatio // Mantenemos la proporción de la imagen
      />
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
      {imageUrl ? (
        <img 
          src={imageUrl} 
          alt="asset" 
          style={{ maxWidth: '300px', maxHeight: '300px', display: 'block' }} 
        />
      ) : (
        <div>Cargando imagen...</div>
      )}
    </div>
  );
}