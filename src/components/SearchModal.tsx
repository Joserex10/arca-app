import { SearchResult } from '../types';
import { FaSearch } from 'react-icons/fa';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  results: SearchResult[];
  onResultClick: (filePath: string) => void;
}

export function SearchModal({ 
  isOpen, onClose, searchTerm, setSearchTerm, results, onResultClick 
}: SearchModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center pt-24"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-2xl bg-slate-800 rounded-lg shadow-lg flex flex-col h-2/3"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-4 p-4 border-b border-slate-700">
          <FaSearch className="text-slate-400" />
          <input
            type="text"
            placeholder="Busca en toda tu bóveda..."
            className="w-full bg-transparent text-white text-lg outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          {results.length > 0 ? (
            <ul>
              {results.map((result) => (
                <li
                  key={result.filePath}
                  onClick={() => onResultClick(result.filePath)}
                  className="p-4 border-b border-slate-700 hover:bg-zinc-700 cursor-pointer transition-colors"
                >
                  <div className="font-bold text-white">{result.fileName}</div>
                  {result.context && (
                    <p className="text-sm text-slate-400 mt-1 truncate">{result.context}</p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500 p-8 text-center">
              {searchTerm ? 'No se encontraron resultados.' : 'Escribe algo para buscar.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}