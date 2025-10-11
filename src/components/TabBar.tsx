import { FileNode } from '../types';

interface TabBarProps {
  tabs: FileNode[];
  activeTabPath: string;
  onTabClick: (path: string) => void;
  onTabClose: (path: string) => void;
}

export function TabBar({ tabs, activeTabPath, onTabClick, onTabClose }: TabBarProps) {
  return (
    <div className="flex bg-zinc-800 border-b border-zinc-700">
      {tabs.map((tab) => (
        <div
          key={tab.path}
          onClick={() => onTabClick(tab.path)}
          className={`flex items-center px-4 py-2 cursor-pointer border-r border-zinc-700 text-sm whitespace-nowrap
            ${activeTabPath === tab.path ? 'bg-zinc-900 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}
          `}
        >
          <span>{tab.name}</span>
          <button
            onClick={(e) => {
              e.stopPropagation(); // Evita que el clic en el botón active onTabClick
              onTabClose(tab.path);
            }}
            className="ml-3 text-zinc-500 hover:text-white hover:bg-zinc-600 rounded-full w-5 h-5 flex items-center justify-center"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}