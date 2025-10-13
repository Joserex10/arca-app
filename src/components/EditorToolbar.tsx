import { Editor as TipTapEditor } from '@tiptap/core';
import { 
  FaBold, FaItalic, FaStrikethrough, FaHeading, FaListUl, FaListOl, 
  FaQuoteLeft, FaRedo, FaUndo, FaAlignLeft, FaAlignCenter, FaAlignRight, 
  FaAlignJustify, FaUnderline 
} from 'react-icons/fa';

interface EditorToolbarProps {
  editor: TipTapEditor | null;
  className?: string;
}

const ToolbarButton = ({ onClick, title, isActive, children }: any) => (
  <button
    onClick={onClick}
    title={title}
    className={`p-2 rounded transition-colors ${isActive ? 'bg-zinc-700' : 'hover:bg-zinc-600'}`}
  >
    {children}
  </button>
);

const Separator = () => <div className="w-[1px] h-6 bg-slate-600 mx-2"></div>;

export function EditorToolbar({ editor, className }: EditorToolbarProps) {
  if (!editor) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 bg-zinc-800 border-b border-zinc-700">
      <ToolbarButton onClick={() => editor.chain().focus().undo().run()} title="Deshacer">
        <FaUndo />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().redo().run()} title="Rehacer">
        <FaRedo />
      </ToolbarButton>

      <Separator />

      <select
        onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
        value={editor.getAttributes('textStyle').fontFamily || 'Inter'}
        className="bg-slate-900 text-white text-sm rounded px-2 py-1 outline-none focus:ring-1 focus:ring-blue-500"
      >
        <option value="Inter">Inter</option>
        <option value="Arial">Arial</option>
        <option value="Georgia">Georgia</option>
        <option value="Times New Roman">Times New Roman</option>
        <option value="Verdana">Verdana</option>
        <option value="Courier New">Courier New</option>
      </select>

      <Separator />

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        isActive={editor.isActive('heading', { level: 1 })}
        title="Título 1"
      >
        H1
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        isActive={editor.isActive('heading', { level: 2 })}
        title="Título 2"
      >
        H2
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        isActive={editor.isActive('heading', { level: 3 })}
        title="Título 3"
      >
        H3
      </ToolbarButton>

      <Separator />
      
      <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive('bold')} title="Negrita">
        <FaBold />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive('italic')} title="Cursiva">
        <FaItalic />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive('underline')} title="Subrayado">
        <FaUnderline />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor.isActive('strike')} title="Tachado">
        <FaStrikethrough />
      </ToolbarButton>

      <Separator />

      <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('left').run()} isActive={editor.isActive({ textAlign: 'left' })} title="Alinear Izquierda">
        <FaAlignLeft />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('center').run()} isActive={editor.isActive({ textAlign: 'center' })} title="Centrar">
        <FaAlignCenter />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('right').run()} isActive={editor.isActive({ textAlign: 'right' })} title="Alinear Derecha">
        <FaAlignRight />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('justify').run()} isActive={editor.isActive({ textAlign: 'justify' })} title="Justificar">
        <FaAlignJustify />
      </ToolbarButton>

      <Separator />

      <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive('bulletList')} title="Lista Viñetas">
        <FaListUl />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive('orderedList')} title="Lista Numerada">
        <FaListOl />
      </ToolbarButton>
      <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor.isActive('blockquote')} title="Cita">
        <FaQuoteLeft />
      </ToolbarButton>
    </div>
  );
}