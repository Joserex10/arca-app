/// <reference types="vite/client" />

import { FileNode } from './types'

interface Window {
  api: {
    openFolderDialog: () => Promise<{ name: string; path: string; tree: FileNode[] }>;
    readFile: (pathOrVault: string, fileName: string) => Promise<string>;
    saveFile: (pathOrVault: string, fileName: string, content: string) => Promise<void>;
    createNote: (parentPath: string, noteName: string) => Promise<{ success: boolean; filePath?: string; error?: string }>;
    deleteItem: (itemPath: string) => Promise<{ success: boolean; error?: string }>;
    createFolder: (parentPath: string, folderName: string) => Promise<{ success: boolean; error?: string }>; 
    renameItem: (oldPath: string, newName: string) => Promise<{ success: boolean; error?: string; newPath?: string; }>;
    moveItem: (sourcePath: string, destinationFolderPath: string) => Promise<{ success: boolean; error?: string; }>;
    refreshTree: (vaultPath: string) => Promise<{ success: boolean; tree: FileNode[] }>;
    focusWindow: () => void;
    searchVault: (vaultPath: string, searchTerm: string) => Promise<SearchResult[]>;
    createCanvas: (parentPath: string, canvasName: string) => Promise<{ success: boolean; filePath?: string; error?: string }>;
    saveImageAsset: (vaultPath: string, imageData: string) => Promise<{ success: boolean; path?: string; error?: string }>;
    getAssetUrl: (vaultPath: string, relativePath: string) => Promise<string | null>;
    createWhiteboard: (parentPath: string, whiteboardName: string) => Promise<{ success: boolean; filePath?: string; error?: string }>;
    getRecentVaults: () => Promise<string[]>;
    openRecentVault: (path: string) => Promise<{ name: string; path: string; tree: FileNode[] } | null>;
  }
}