import { FaFolderOpen, FaHistory } from 'react-icons/fa';

interface WelcomeScreenProps {
  recentVaults: string[];
  onOpenVault: () => void;
  onOpenRecent: (path: string) => void;
}

export function WelcomeScreen({ recentVaults, onOpenVault, onOpenRecent }: WelcomeScreenProps) {
  const getVaultName = (path: string) => path.split(/[\\/]/).pop() || path;

  return (
    <div className="w-full h-full bg-zinc-900 flex flex-col items-center justify-center p-8 animate-fade-in">
      <div className="text-center">
        {/* Logo (simple por ahora) */}
        <div className="bg-slate-800 p-4 rounded-full inline-block mb-4 border-2 border-slate-700">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 4H8V8H4V4Z" fill="#a1a1aa" />
            <path d="M4 10H8V14H4V10Z" fill="#a1a1aa" />
            <path d="M4 16H8V20H4V16Z" fill="#a1a1aa" />
            <path d="M10 4H20V8H10V4Z" fill="#a1a1aa" />
            <path d="M10 10H20V14H10V10Z" fill="#a1a1aa" />
            <path d="M10 16H20V20H10V16Z" fill="#a1a1aa" />
          </svg>
        </div>
        <h1 className="text-4xl font-bold text-white mb-2">Bienvenido a Arca</h1>
        <p className="text-slate-400 mb-12">Tu espacio de conocimiento personal y visual.</p>
      </div>

      <button
        onClick={onOpenVault}
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg text-lg flex items-center gap-3 transition-transform duration-200 hover:scale-105"
      >
        <FaFolderOpen />
        Abrir Bóveda
      </button>

      {recentVaults.length > 0 && (
        <div className="mt-16 w-full max-w-md">
          <h2 className="text-sm font-bold text-slate-500 uppercase flex items-center gap-2 mb-3">
            <FaHistory />
            Recientes
          </h2>
          <ul className="space-y-2">
            {recentVaults.map(path => (
              <li key={path}>
                <button
                  onClick={() => onOpenRecent(path)}
                  className="w-full text-left p-3 bg-slate-800 hover:bg-zinc-700 rounded-md transition-colors group"
                >
                  <p className="font-semibold text-zinc-200 truncate">{getVaultName(path)}</p>
                  <p className="text-xs text-slate-400 truncate group-hover:text-zinc-300">{path}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}