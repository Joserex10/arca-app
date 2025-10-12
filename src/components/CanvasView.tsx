import { useState, useEffect, useMemo, useCallback } from 'react';
import ReactFlow, { Background, Controls, MiniMap, addEdge, applyNodeChanges, applyEdgeChanges, Node, Edge, OnNodesChange, OnEdgesChange, OnConnect, ReactFlowProvider, useReactFlow } from 'reactflow';
import 'reactflow/dist/style.css';
import { ImageNode } from './ImageNode';
import { TextNode } from './TextNode';
import { CanvasToolbar } from './CanvasToolbar';
import { ShapeNode } from './ShapeNode';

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

const CanvasComponent = ({ filePath, vaultPath }: CanvasViewProps) => {
  type ShapeType = 'rectangle' | 'ellipse' | 'diamond' | 'parallelogram' | 'cylinder' | 'terminator';
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [rfInstance, setRfInstance] = useState<any>(null);
  const [placementMode, setPlacementMode] = useState<ShapeType | 'text' | null>(null);
  const reactFlowInstance = useReactFlow(); // Este hook ahora funciona

  // Ahora nodeTypes conoce a imageNode y textNode
  const nodeTypes = useMemo(() => ({ 
  imageNode: ImageNode,
  textNode: TextNode,
  shapeNode: ShapeNode,
}), []);

  // Función para actualizar el texto de un TextNode
  const updateNodeLabel = useCallback((nodeId: string, label: string) => {
    setNodes((nds) =>
      nds.map((node) => node.id === nodeId ? { ...node, data: { ...node.data, label } } : node)
    );
  }, [setNodes]);

  // Inyecta el callback en los nodos de texto
  const nodesWithCallbacks = useMemo(() => {
    return nodes.map(node => {
      if (node.type === 'textNode') {
        return { ...node, data: { ...node.data, onLabelChange: (label: string) => updateNodeLabel(node.id, label) }};
      }
      return node;
    });
  }, [nodes, updateNodeLabel]);

  const onPaneClick = useCallback((event: React.MouseEvent) => {
    if (!placementMode) return; // Si no estamos en modo de colocación, no hacemos nada

    // Obtenemos la posición donde se hizo clic, traducida a coordenadas del lienzo
    const position = reactFlowInstance.screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    });

    let newNode: Node;

    if (placementMode === 'text') {
      newNode = { id: `text-${Date.now()}`, type: 'textNode', position, data: { label: 'Texto...' } };
    } else { // Para todas las formas
      newNode = { id: `${placementMode}-${Date.now()}`, type: 'shapeNode', position, data: { shape: placementMode, label: '...' }, style: { width: 150, height: 100 } };
    }

    setNodes((nds) => [...nds, newNode]);
    setPlacementMode(null); // Salimos del modo de colocación después de añadir el nodo
  }, [placementMode, reactFlowInstance, setNodes]);

  const startPlacement = (type: ShapeType | 'text') => {
    setPlacementMode(type);
    // Opcional: si ya estaba seleccionado, lo deseleccionamos para un efecto de 'toggle'
    if (placementMode === type) {
      setPlacementMode(null);
    } else {
      setPlacementMode(type);
    }
  };

  const onNodesChange: OnNodesChange = useCallback((changes) => setNodes((nds) => applyNodeChanges(changes, nds)), []);
  const onEdgesChange: OnEdgesChange = useCallback((changes) => setEdges((eds) => applyEdgeChanges(changes, eds)), []);
  const onConnect: OnConnect = useCallback((connection) => setEdges((eds) => addEdge(connection, eds)), []);

  const debouncedNodes = useDebounce(nodesWithCallbacks, 1000);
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
    <div style={{ height: '100%', width: '100%', backgroundColor: '#1a1a1a', position: 'relative' }}>
      <CanvasToolbar onAddText={() => startPlacement('text')} onAddShape={startPlacement} activeTool={placementMode} />
      
      <ReactFlow
        nodes={nodesWithCallbacks} // Usa los nodos con callbacks
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        onInit={setRfInstance}
        fitView
      >
        <Background />
        <Controls position="bottom-left" />
        <MiniMap />
      </ReactFlow>
    </div>
  );
};

// El componente principal que exportamos
export function CanvasView(props: CanvasViewProps) {
  return (
    <ReactFlowProvider>
      <CanvasComponent {...props} />
    </ReactFlowProvider>
  );
}