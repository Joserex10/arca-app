// src/vite-env.d.ts

/// <reference types="vite/client" />

import { FileNode } from './types'

interface Window {
  api: {
    openFolderDialog: () => Promise<{ name: string; path: string; tree: FileNode[] }>;
    readFile: (pathOrVault: string, fileName: string) => Promise<string>;
    saveFile: (pathOrVault: string, fileName: string, content: string) => Promise<void>;
    createNote: (fullPath: string) => Promise<{ success: boolean; filePath?: string; error?: string }>;
    deleteNote: (filePath: string) => Promise<{ success: boolean }>;
    refreshTree: (vaultPath: string) => Promise<{ success: boolean; tree: FileNode[] }>;
  }
}