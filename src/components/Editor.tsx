import { EditorContent } from '@tiptap/react';
import { Editor as TipTapEditor } from '@tiptap/core'; 

interface EditorProps {
  editor: TipTapEditor | null;
}

export function Editor({ editor }: EditorProps) {
  return (
    <div className="flex-1 overflow-y-auto p-8 h-full"> 
      <EditorContent editor={editor} className="prose prose-invert prose-lg focus:outline-none max-w-none" />
    </div>
  );
}