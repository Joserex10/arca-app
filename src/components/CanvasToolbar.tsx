// src/components/CanvasToolbar.tsx

import { Square, Circle, Diamond, Type, RectangleHorizontal, Database, Ellipsis } from 'lucide-react';

// Definimos los tipos de herramientas para que TypeScript nos ayude
type ShapeType = 'rectangle' | 'ellipse' | 'diamond' | 'parallelogram' | 'cylinder' | 'terminator';
type ToolType = ShapeType | 'text';

interface CanvasToolbarProps {
  onAddText: () => void;
  onAddShape: (shape: ShapeType) => void;
  activeTool: ToolType | null; // <-- 1. ACEPTAMOS LA NUEVA PROP
}

export function CanvasToolbar({ onAddText, onAddShape, activeTool }: CanvasToolbarProps) {
  
  // 2. CREAMOS UNA FUNCIÓN PARA DETERMINAR EL ESTILO DEL BOTÓN
  const getButtonClass = (tool: ToolType) => {
    const baseClass = "p-2 rounded-md text-zinc-300 transition-colors";
    
    // Si la herramienta de este botón es la que está activa, aplicamos un estilo diferente
    if (activeTool === tool) {
      return `${baseClass} bg-zinc-600 text-white`;
    }

    // Si no, aplicamos el estilo de hover normal
    return `${baseClass} hover:bg-zinc-700 hover:text-white`;
  };

  return (
    // He movido la barra al centro superior, es una posición más profesional
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-slate-800 border border-slate-700 rounded-lg shadow-lg flex items-center gap-1 p-1">
      
      {/* 3. APLICAMOS LA FUNCIÓN DE ESTILO A CADA BOTÓN */}
      <button onClick={onAddText} title="Añadir Texto" className={getButtonClass('text')}>
        <Type size={18} />
      </button>
      <div className="w-[1px] h-6 bg-slate-600 mx-1" />
      <button onClick={() => onAddShape('rectangle')} title="Rectángulo" className={getButtonClass('rectangle')}>
        <Square size={18} />
      </button>
      <button onClick={() => onAddShape('ellipse')} title="Elipse" className={getButtonClass('ellipse')}>
        <Circle size={18} />
      </button>
      <button onClick={() => onAddShape('diamond')} title="Rombo" className={getButtonClass('diamond')}>
        <Diamond size={18} />
      </button>
      <button onClick={() => onAddShape('parallelogram')} title="Paralelogramo" className={getButtonClass('parallelogram')}>
        <RectangleHorizontal size={18} style={{ transform: 'skew(-20deg)' }} />
      </button>
      <button onClick={() => onAddShape('cylinder')} title="Base de Datos" className={getButtonClass('cylinder')}>
        <Database size={18} />
      </button>
      <button onClick={() => onAddShape('terminator')} title="terminator" className={getButtonClass('terminator')}>
        <Ellipsis size={18} />
      </button>
    </div>
  );
}