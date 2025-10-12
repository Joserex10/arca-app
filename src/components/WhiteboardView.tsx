import { Tldraw, StoreSnapshot, useEditor } from '@tldraw/tldraw';
import '@tldraw/tldraw/tldraw.css';
import { useEffect, useState, useRef, useCallback } from 'react';

interface WhiteboardViewProps {
  filePath: string;
}


const SaveController = ({ filePath }: WhiteboardViewProps) => {
  const editor = useEditor();
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!editor) return;

    const debouncedSave = () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        const snapshot = editor.store.getSnapshot({ source: 'document' });
        const snapshotString = JSON.stringify(snapshot, null, 2);
        window.api.saveFile(filePath, '', snapshotString);
        console.log('Whiteboard guardado:', filePath);
      }, 1500); 
    };

    const unsubscribe = editor.store.listen(
      (entry) => {
        if (entry.source === 'user') {
          debouncedSave();
        }
      }
    );

    return () => {
      unsubscribe();
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [editor, filePath]);

  return null; 
};


export function WhiteboardView({ filePath }: WhiteboardViewProps) {
  const [initialSnapshot, setInitialSnapshot] = useState<StoreSnapshot<any> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    window.api.readFile(filePath, '').then(content => {
      try {
        if (content && content !== '{}') {
          setInitialSnapshot(JSON.parse(content));
        }
      } catch (e) {
        console.error("Error al parsear el archivo del whiteboard:", e);
        setInitialSnapshot(null);
      } finally {
        setIsLoading(false);
      }
    });
  }, [filePath]);

  if (isLoading) {
    return <div className="w-full h-full bg-zinc-900 flex items-center justify-center">Cargando pizarra...</div>;
  }

  return (
    <div className="w-full h-full bg-zinc-900">
      <Tldraw 
        persistenceKey={`tldraw-whiteboard-${filePath}`}
        snapshot={initialSnapshot}
        forceDarkMode={true}
      >
        <SaveController filePath={filePath} />
      </Tldraw>
    </div>
  );
}