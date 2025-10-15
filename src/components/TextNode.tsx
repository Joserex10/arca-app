
import { NodeProps, Handle, Position } from 'reactflow';
import { useCallback } from 'react';
import { NodeResizer } from '@reactflow/node-resizer';
import '@reactflow/node-resizer/dist/style.css';

export interface TextNodeData {
  label: string;
  onLabelChange: (label: string) => void;
}

export function TextNode({ data, selected }: NodeProps<TextNodeData>) {
  const onChange = useCallback((evt: React.ChangeEvent<HTMLTextAreaElement>) => {
    data.onLabelChange(evt.target.value);
  }, [data]);

  return (
  <div className="bg-slate-800 border-2 border-slate-600 rounded-md p-2 text-white">
    <NodeResizer isVisible={selected} minWidth={100} minHeight={40} />
    <Handle type="target" position={Position.Top} />
    <Handle type="source" position={Position.Bottom} />
    
    <textarea
      defaultValue={data.label}
      onChange={onChange}
      className="w-full h-full bg-transparent text-center text-white outline-none resize-none nodrag"
      rows={3}
      spellCheck={true}
    />
  </div>
);
}