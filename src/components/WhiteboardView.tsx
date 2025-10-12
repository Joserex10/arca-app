// src/components/WhiteboardView.tsx

/// <reference path="../vite-env.d.ts" />

import { Tldraw, StoreSnapshot, useEditor } from '@tldraw/tldraw';
import '@tldraw/tldraw/tldraw.css';
import { useEffect, useState, useRef } from 'react';

interface WhiteboardViewProps {
  filePath: string;
}

const SaveController = ({ filePath }: WhiteboardViewProps) => {
  const editor = useEditor();
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!editor) return;
    const debouncedSave = () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        // 2. CORRECCIÓN DE API: Usa editor.getSnapshot() en lugar de editor.store.getSnapshot()
        const snapshot = editor.getSnapshot(); 
        const snapshotString = JSON.stringify(snapshot, null, 2);
        window.api.saveFile(filePath, '', snapshotString);
        console.log('Whiteboard guardado:', filePath);
      }, 1500);
    };
    const unsubscribe = editor.store.listen((entry) => {
      if (entry.source === 'user') debouncedSave();
    });
    return () => {
      unsubscribe();
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [editor, filePath]);

  return null;
};

export function WhiteboardView({ filePath }: WhiteboardViewProps) {
  // 3. CAMBIO DE null a undefined: Usa undefined para el estado inicial
  const [initialSnapshot, setInitialSnapshot] = useState<StoreSnapshot<any> | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    window.api.readFile(filePath, '').then(content => {
      try {
        if (content && content.trim() !== '{}') {
          setInitialSnapshot(JSON.parse(content));
        } else {
          setInitialSnapshot(undefined); // Usa undefined para empezar de cero
        }
      } catch (e) {
        console.error("Error al parsear el archivo del whiteboard:", e);
        setInitialSnapshot(undefined); // Usa undefined en caso de error
      } finally {
        setIsLoading(false);
      }
    });
  }, [filePath]);

  if (isLoading) {
    return <div className="w-full h-full bg-slate-900 flex items-center justify-center text-slate-400">Cargando pizarra...</div>;
  }

  return (
    <div className="w-full h-full bg-slate-900">
      <Tldraw 
        persistenceKey={`tldraw-whiteboard-${filePath.replace(/\\/g, '/')}`}
        snapshot={initialSnapshot} // Ahora los tipos coinciden
      >
        <SaveController filePath={filePath} />
      </Tldraw>
    </div>
  );
}