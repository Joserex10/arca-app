export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileNode[];
}

export interface SearchResult {
  filePath: string;
  fileName: string;
  context?: string;
}