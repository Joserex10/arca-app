import CodeMirror from '@uiw/react-codemirror'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
import { oneDark } from '@codemirror/theme-one-dark'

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
      theme={oneDark}
      extensions={[
        markdown({ base: markdownLanguage, codeLanguages: languages })
      ]}
      style={{
        height: '100%',
        fontSize: '16px'
      }}
    />
  )
}