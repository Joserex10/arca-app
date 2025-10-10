// src/components/Editor.tsx

import CodeMirror from '@uiw/react-codemirror'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { oneDark } from '@codemirror/theme-one-dark'

// Definimos las "props" (propiedades) que nuestro componente aceptará
interface EditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function Editor({ value, onChange }: EditorProps) {
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      height="100%"
      theme={oneDark} // Aplicamos el tema oscuro
      extensions={[
        // Le decimos que use el lenguaje Markdown
        markdown({ base: markdownLanguage, codeLanguages: languages })
      ]}
      style={{
        height: '100%',
        fontSize: '16px' // Ajustamos el tamaño de la fuente
      }}
    />
  )
}