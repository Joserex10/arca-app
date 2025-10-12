import { useState, useEffect, useMemo } from 'react';
import ReactFlow, { Background, Controls, MiniMap, addEdge, applyNodeChanges, applyEdgeChanges, Node, Edge, OnNodesChange, OnEdgesChange, OnConnect } from 'reactflow';
import 'reactflow/dist/style.css';
import { ImageNode } from './ImageNode';

interface CanvasViewProps {
  filePath: string;
  vaultPath: string; 
}

function useDebounce(value: any, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

export function CanvasView({ filePath, vaultPath }: CanvasViewProps) {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [rfInstance, setRfInstance] = useState<any>(null);

  const nodeTypes = useMemo(() => ({ imageNode: ImageNode }), []);

  const onNodesChange: OnNodesChange = (changes) => setNodes((nds) => applyNodeChanges(changes, nds));
  const onEdgesChange: OnEdgesChange = (changes) => setEdges((eds) => applyEdgeChanges(changes, eds));
  const onConnect: OnConnect = (connection) => setEdges((eds) => addEdge(connection, eds));

  const debouncedNodes = useDebounce(nodes, 1000);
  const debouncedEdges = useDebounce(edges, 1000);

  useEffect(() => {
    if (filePath) {
      window.api.readFile(filePath, '').then(content => {
        if (content) {
          try {
            const flow = JSON.parse(content);
            setNodes(flow.nodes || []);
            setEdges(flow.edges || []);
            if (rfInstance && flow.viewport) {
              rfInstance.setViewport(flow.viewport);
            }
          } catch (e) {
            console.error("Error al parsear el archivo del lienzo:", e);
            setNodes([]);
            setEdges([]);
          }
        }
      });
    }
  }, [filePath, rfInstance]); 


  useEffect(() => {
    if (rfInstance) {
      const flow = {
        nodes: debouncedNodes.map(node => ({...node, data: {...node.data}})), 
        edges: debouncedEdges,
        viewport: rfInstance.getViewport(),
      };
      window.api.saveFile(filePath, '', JSON.stringify(flow, null, 2));
      console.log('Lienzo guardado:', filePath);
    }
  }, [debouncedNodes, debouncedEdges, rfInstance, filePath]);

  useEffect(() => {
    const handlePaste = async (event: ClipboardEvent) => {
      event.preventDefault();
      const items = event.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (!file) continue;

          const reader = new FileReader();
          reader.onload = async (e) => {
            const imageData = e.target?.result as string;
            if (imageData) {
              const result = await window.api.saveImageAsset(vaultPath, imageData);

              if (result.success && result.path) {
                const newNode: Node = {
                  id: `image-${Date.now()}`,
                  type: 'imageNode',
                  position: { x: Math.random() * 400, y: Math.random() * 400 }, 
                  data: { 
                    src: result.path, 
                    vaultPath: vaultPath 
                  },
                };
                setNodes((currentNodes) => [...currentNodes, newNode]);
              }
            }
          };
          reader.readAsDataURL(file);
        }
      }
    };

    document.addEventListener('paste', handlePaste);

    return () => {
      document.removeEventListener('paste', handlePaste);
    };
  }, [vaultPath]); 

  return (
    <div style={{ height: '100%', width: '100%', backgroundColor: '#1a1a1a' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes} 
        onInit={setRfInstance}
        fitView
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}