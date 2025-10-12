// src/components/WhiteboardNode.tsx

import { Tldraw, useEditor, StoreSnapshot } from '@tldraw/tldraw';
import '@tldraw/tldraw/tldraw.css';
import { Handle, Position, NodeProps } from 'reactflow';
import { useEffect } from 'react';

const InnerTldrawHandler = ({ onSnapshotChange }: { onSnapshotChange: (snapshot: StoreSnapshot<any>) => void }) => {
  const editor = useEditor();

  useEffect(() => {
    if (!editor) return;
    const unsubscribe = editor.store.listen((entry) => {
      if (entry.source === 'user') {
        onSnapshotChange(editor.store.getSnapshot());
      }
    });
    return () => unsubscribe();
  }, [editor, onSnapshotChange]);

  return null;
};

export function WhiteboardNode({ id, data }: NodeProps<any>) {
  const handleSnapshotChange = (snapshot: StoreSnapshot<any>) => {
    if (data.updateSnapshot) {
      data.updateSnapshot(snapshot);
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', border: '1px solid #555', borderRadius: '4px', overflow: 'hidden' }}>
      <Handle type="source" position={Position.Top} />
      <Handle type="source" position={Position.Right} />
      <Handle type="source" position={Position.Bottom} />
      <Handle type="source" position={Position.Left} />
      <Tldraw persistenceKey={`tldraw-node-${id}`} snapshot={data.snapshot}>
        <InnerTldrawHandler onSnapshotChange={handleSnapshotChange} />
      </Tldraw>
    </div>
  );
}