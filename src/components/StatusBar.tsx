interface StatusBarProps {
  wordCount: number;
  charCount: number;
  filePath: string;
}

export function StatusBar({ wordCount, charCount, filePath }: StatusBarProps) {
  const getShortPath = (fullPath: string) => {
    if (!fullPath) return '';
    const parts = fullPath.split(/[\\/]/);
    if (parts.length > 3) {
      return `.../${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
    }
    return fullPath;
  };

  return (
    <div className="bg-slate-800 border-t border-slate-700 px-4 py-1 flex justify-between items-center text-xs text-slate-400">
      <div className="flex-1 truncate" title={filePath}>
        <span>{getShortPath(filePath)}</span>
      </div>

      <div className="flex-none flex items-center gap-4">
        <span>Palabras: {wordCount}</span>
        <span>Caracteres: {charCount}</span>
      </div>
    </div>
  );
}