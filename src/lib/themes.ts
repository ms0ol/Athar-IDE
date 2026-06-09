import { createTheme } from '@uiw/codemirror-themes';
import { tags as t } from '@lezer/highlight';

export const vscodeDark = createTheme({
  theme: 'dark',
  settings: {
    background: '#1e1e1e',
    foreground: '#d4d4d4',
    caret: '#c6c6c6',
    selection: '#264f78',
    lineHighlight: '#2d2d30',
    gutterBackground: '#1e1e1e',
    gutterForeground: '#858585',
  },
  styles: [
    { tag: t.comment, color: '#6a9955', fontStyle: 'italic' },
    { tag: t.variableName, color: '#9cdcfe' },
    { tag: [t.string, t.special(t.string)], color: '#ce9178' },
    { tag: t.keyword, color: '#569cd6' },
    { tag: t.number, color: '#b5cea8' },
    { tag: t.typeName, color: '#4ec9b0' },
    { tag: t.className, color: '#4ec9b0' },
    { tag: t.propertyName, color: '#9cdcfe' },
    { tag: t.operator, color: '#d4d4d4' },
    { tag: t.punctuation, color: '#d4d4d4' },
  ]
});

export const dracula = createTheme({
  theme: 'dark',
  settings: {
    background: '#282a36',
    foreground: '#f8f8f2',
    caret: '#f8f8f0',
    selection: '#44475a',
    lineHighlight: '#343746',
    gutterBackground: '#282a36',
    gutterForeground: '#6272a4',
  },
  styles: [
    { tag: t.comment, color: '#6272a4', fontStyle: 'italic' },
    { tag: t.variableName, color: '#f8f8f2' },
    { tag: [t.string, t.special(t.string)], color: '#f1fa8c' },
    { tag: t.keyword, color: '#ff79c6' },
    { tag: t.number, color: '#bd93f9' },
    { tag: t.typeName, color: '#8be9fd' },
    { tag: t.className, color: '#8be9fd' },
    { tag: t.propertyName, color: '#50fa7b' },
    { tag: t.operator, color: '#ff79c6' },
    { tag: t.punctuation, color: '#f8f8f2' },
  ]
});

export const nord = createTheme({
  theme: 'dark',
  settings: {
    background: '#2e3440',
    foreground: '#d8dee9',
    caret: '#d8dee9',
    selection: '#434c5e',
    lineHighlight: '#3b4252',
    gutterBackground: '#2e3440',
    gutterForeground: '#4c566a',
  },
  styles: [
    { tag: t.comment, color: '#4c566a', fontStyle: 'italic' },
    { tag: t.variableName, color: '#88c0d0' },
    { tag: [t.string, t.special(t.string)], color: '#a3be8c' },
    { tag: t.keyword, color: '#81a1c1' },
    { tag: t.number, color: '#b48ead' },
    { tag: t.typeName, color: '#8fbcbb' },
    { tag: t.className, color: '#8fbcbb' },
    { tag: t.propertyName, color: '#d8dee9' },
    { tag: t.operator, color: '#81a1c1' },
    { tag: t.punctuation, color: '#eceff4' },
  ]
});

export const sublime = createTheme({
  theme: 'dark',
  settings: {
    background: '#272822',
    foreground: '#f8f8f2',
    caret: '#f8f8f0',
    selection: '#49483e',
    lineHighlight: '#3e3d32',
    gutterBackground: '#272822',
    gutterForeground: '#75715e',
  },
  styles: [
    { tag: t.comment, color: '#75715e', fontStyle: 'italic' },
    { tag: t.variableName, color: '#f8f8f2' },
    { tag: [t.string, t.special(t.string)], color: '#e6db74' },
    { tag: t.keyword, color: '#f92672' },
    { tag: t.number, color: '#ae81ff' },
    { tag: t.typeName, color: '#66d9ef' },
    { tag: t.className, color: '#66d9ef' },
    { tag: t.propertyName, color: '#a6e22e' },
    { tag: t.operator, color: '#f92672' },
    { tag: t.punctuation, color: '#f8f8f2' },
  ]
});

export const githubDark = createTheme({
  theme: 'dark',
  settings: {
    background: '#0d1117',
    foreground: '#c9d1d9',
    caret: '#c9d1d9',
    selection: '#21262d',
    lineHighlight: '#161b22',
    gutterBackground: '#0d1117',
    gutterForeground: '#8b949e',
  },
  styles: [
    { tag: t.comment, color: '#8b949e', fontStyle: 'italic' },
    { tag: t.variableName, color: '#c9d1d9' },
    { tag: [t.string, t.special(t.string)], color: '#a5d6ff' },
    { tag: t.keyword, color: '#ff7b72' },
    { tag: t.number, color: '#79c0ff' },
    { tag: t.typeName, color: '#ff7b72' },
    { tag: t.className, color: '#ffa657' },
    { tag: t.propertyName, color: '#79c0ff' },
    { tag: t.operator, color: '#ff7b72' },
    { tag: t.punctuation, color: '#c9d1d9' },
  ]
});

export const githubLight = createTheme({
  theme: 'light',
  settings: {
    background: '#ffffff',
    foreground: '#24292f',
    caret: '#24292f',
    selection: '#add6ff',
    lineHighlight: '#f6f8fa',
    gutterBackground: '#ffffff',
    gutterForeground: '#57606a',
  },
  styles: [
    { tag: t.comment, color: '#6e7781', fontStyle: 'italic' },
    { tag: t.variableName, color: '#24292f' },
    { tag: [t.string, t.special(t.string)], color: '#0a3069' },
    { tag: t.keyword, color: '#cf222e' },
    { tag: t.number, color: '#0550ae' },
    { tag: t.typeName, color: '#953800' },
    { tag: t.className, color: '#e36209' },
    { tag: t.propertyName, color: '#0550ae' },
    { tag: t.operator, color: '#cf222e' },
    { tag: t.punctuation, color: '#24292f' },
  ]
});

export const vscodeLight = createTheme({
  theme: 'light',
  settings: {
    background: '#f3f3f3',
    foreground: '#000000',
    caret: '#000000',
    selection: '#add6ff',
    lineHighlight: '#e4e4e4',
    gutterBackground: '#f3f3f3',
    gutterForeground: '#7a7a7a',
  },
  styles: [
    { tag: t.comment, color: '#008000', fontStyle: 'italic' },
    { tag: t.variableName, color: '#000000' },
    { tag: [t.string, t.special(t.string)], color: '#a31515' },
    { tag: t.keyword, color: '#0000ff' },
    { tag: t.number, color: '#098658' },
    { tag: t.typeName, color: '#267f99' },
    { tag: t.className, color: '#267f99' },
    { tag: t.propertyName, color: '#0451a5' },
    { tag: t.operator, color: '#000000' },
    { tag: t.punctuation, color: '#000000' },
  ]
});
