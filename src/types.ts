// src/types.ts
export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileNode[]; // Los hijos son opcionales
}