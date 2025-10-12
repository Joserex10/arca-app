import { useState, useEffect } from 'react';
import { Handle, Position } from 'reactflow';

interface ImageNodeData {
  src: string;
  vaultPath: string;
}

export function ImageNode({ data }: { data: ImageNodeData }) {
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