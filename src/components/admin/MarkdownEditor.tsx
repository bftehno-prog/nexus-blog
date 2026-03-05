'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Bold,
  Italic,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Link2,
  Image as ImageIcon,
  Table,
  Minus,
  Eye,
  Edit3,
  Split,
  FileImage,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Subscript,
  Superscript,
  Highlighter,
  CheckSquare,
  Terminal
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  onInsertImage?: () => void
}

// Simple markdown to HTML converter for preview
function markdownToHtml(markdown: string): string {
  let html = markdown

  // Escape HTML
  html = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

  // Code blocks (must be before inline code)
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre class="code-block"><code class="language-$1">$2</code></pre>')
  
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')

  // Headers
  html = html.replace(/^### (.*$)/gm, '<h3 class="preview-h3">$1</h3>')
  html = html.replace(/^## (.*$)/gm, '<h2 class="preview-h2">$1</h2>')
  html = html.replace(/^# (.*$)/gm, '<h1 class="preview-h1">$1</h1>')

  // Bold and italic
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>')
  html = html.replace(/___(.+?)___/g, '<strong><em>$1</em></strong>')
  html = html.replace(/__(.+?)__/g, '<strong>$1</strong>')
  html = html.replace(/_(.+?)_/g, '<em>$1</em>')
  
  // Strikethrough
  html = html.replace(/~~(.+?)~~/g, '<del>$1</del>')

  // Highlight
  html = html.replace(/==(.+?)==/g, '<mark class="highlight">$1</mark>')

  // Blockquotes
  html = html.replace(/^&gt; (.*$)/gm, '<blockquote class="preview-quote">$1</blockquote>')

  // Horizontal rule
  html = html.replace(/^---$/gm, '<hr class="preview-hr" />')
  html = html.replace(/^\*\*\*$/gm, '<hr class="preview-hr" />')

  // Unordered lists
  html = html.replace(/^\- (.*$)/gm, '<li class="list-item">$1</li>')
  html = html.replace(/^\* (.*$)/gm, '<li class="list-item">$1</li>')
  
  // Ordered lists
  html = html.replace(/^\d+\. (.*$)/gm, '<li class="list-item-ordered">$1</li>')

  // Task lists
  html = html.replace(/^\- \[x\] (.*$)/gm, '<li class="task-item completed">✅ $1</li>')
  html = html.replace(/^\- \[ \] (.*$)/gm, '<li class="task-item">⬜ $1</li>')

  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="preview-link" target="_blank" rel="noopener">$1</a>')

  // Images
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="preview-image" />')

  // Tables (basic support)
  html = html.replace(/^\|(.+)\|$/gm, (match) => {
    const cells = match.split('|').filter(c => c.trim())
    if (cells.every(c => c.trim().match(/^-+$/))) {
      return '' // Skip separator row
    }
    const cellHtml = cells.map(c => `<td class="table-cell">${c.trim()}</td>`).join('')
    return `<tr class="table-row">${cellHtml}</tr>`
  })

  // Paragraphs
  html = html.split('\n\n').map(block => {
    if (block.trim() && 
        !block.startsWith('<h') && 
        !block.startsWith('<pre') && 
        !block.startsWith('<blockquote') && 
        !block.startsWith('<li') && 
        !block.startsWith('<hr') &&
        !block.startsWith('<tr') &&
        !block.startsWith('<ul') &&
        !block.startsWith('<ol')) {
      return `<p class="preview-paragraph">${block}</p>`
    }
    return block
  }).join('\n')

  // Line breaks
  html = html.replace(/\n/g, '<br />')

  return html
}

export function MarkdownEditor({
  value,
  onChange,
  placeholder = 'Напишите ваш контент здесь...',
  className,
  onInsertImage
}: MarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [viewMode, setViewMode] = useState<'edit' | 'preview' | 'split'>('edit')
  const [wordCount, setWordCount] = useState(0)
  const [charCount, setCharCount] = useState(0)
  const [lineCount, setLineCount] = useState(0)

  // Update counts
  useEffect(() => {
    const words = value.trim() ? value.trim().split(/\s+/).length : 0
    setWordCount(words)
    setCharCount(value.length)
    setLineCount(value.split('\n').length)
  }, [value])

  // Insert text at cursor position
  const insertText = useCallback((before: string, after: string = '', placeholderText: string = '') => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = value.substring(start, end)
    const textToInsert = selectedText || placeholderText
    const newText = value.substring(0, start) + before + textToInsert + after + value.substring(end)
    
    onChange(newText)

    // Set cursor position after insertion
    setTimeout(() => {
      textarea.focus()
      const newCursorPos = start + before.length + textToInsert.length
      textarea.setSelectionRange(newCursorPos, newCursorPos)
    }, 0)
  }, [value, onChange])

  // Toolbar actions - defined as static config to avoid ref access during render
  const getToolbarActions = useCallback(() => [
    {
      icon: Heading1,
      title: 'Заголовок 1',
      action: () => insertText('# ', '', 'Заголовок'),
      shortcut: 'Ctrl+1'
    },
    {
      icon: Heading2,
      title: 'Заголовок 2',
      action: () => insertText('## ', '', 'Заголовок'),
      shortcut: 'Ctrl+2'
    },
    {
      icon: Heading3,
      title: 'Заголовок 3',
      action: () => insertText('### ', '', 'Заголовок'),
      shortcut: 'Ctrl+3'
    },
    { type: 'separator' as const },
    {
      icon: Bold,
      title: 'Жирный',
      action: () => insertText('**', '**', 'текст'),
      shortcut: 'Ctrl+B'
    },
    {
      icon: Italic,
      title: 'Курсив',
      action: () => insertText('*', '*', 'текст'),
      shortcut: 'Ctrl+I'
    },
    {
      icon: Strikethrough,
      title: 'Зачёркнутый',
      action: () => insertText('~~', '~~', 'текст'),
      shortcut: 'Ctrl+S'
    },
    { type: 'separator' as const },
    {
      icon: List,
      title: 'Маркированный список',
      action: () => insertText('\n- ', '', 'пункт'),
      shortcut: 'Ctrl+U'
    },
    {
      icon: ListOrdered,
      title: 'Нумерованный список',
      action: () => insertText('\n1. ', '', 'пункт'),
      shortcut: 'Ctrl+O'
    },
    {
      icon: CheckSquare,
      title: 'Список задач',
      action: () => insertText('\n- [ ] ', '', 'задача')
    },
    { type: 'separator' as const },
    {
      icon: Quote,
      title: 'Цитата',
      action: () => insertText('\n> ', '', 'цитата'),
      shortcut: 'Ctrl+Q'
    },
    {
      icon: Code,
      title: 'Код',
      action: () => insertText('`', '`', 'код'),
      shortcut: 'Ctrl+`'
    },
    {
      icon: Terminal,
      title: 'Блок кода',
      action: () => insertText('\n```javascript\n', '\n```\n', 'код'),
      shortcut: 'Ctrl+Shift+`'
    },
    { type: 'separator' as const },
    {
      icon: Link2,
      title: 'Ссылка',
      action: () => insertText('[', '](url)', 'текст ссылки'),
      shortcut: 'Ctrl+K'
    },
    {
      icon: ImageIcon,
      title: 'Изображение',
      action: () => insertText('![', '](url)', 'alt текст'),
      shortcut: 'Ctrl+Shift+I'
    },
    { type: 'separator' as const },
    {
      icon: Table,
      title: 'Таблица',
      action: () => {
        const table = '\n| Столбец 1 | Столбец 2 | Столбец 3 |\n|-----------|-----------|-----------|\n| Ячейка 1  | Ячейка 2  | Ячейка 3  |\n'
        insertText(table, '', '')
      }
    },
    {
      icon: Minus,
      title: 'Разделитель',
      action: () => insertText('\n---\n', '', '')
    },
    {
      icon: Highlighter,
      title: 'Выделение',
      action: () => insertText('==', '==', 'текст')
    }
  ], [insertText])

  const toolbarActions = getToolbarActions()

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!e.ctrlKey && !e.metaKey) return

    const key = e.key.toLowerCase()
    
    switch (key) {
      case 'b':
        e.preventDefault()
        insertText('**', '**', 'текст')
        break
      case 'i':
        e.preventDefault()
        insertText('*', '*', 'текст')
        break
      case 'k':
        e.preventDefault()
        insertText('[', '](url)', 'текст ссылки')
        break
      case '1':
        e.preventDefault()
        insertText('# ', '', 'Заголовок')
        break
      case '2':
        e.preventDefault()
        insertText('## ', '', 'Заголовок')
        break
      case '3':
        e.preventDefault()
        insertText('### ', '', 'Заголовок')
        break
      case '`':
        e.preventDefault()
        if (e.shiftKey) {
          insertText('\n```javascript\n', '\n```\n', 'код')
        } else {
          insertText('`', '`', 'код')
        }
        break
    }
  }, [insertText])

  // Handle tab in textarea
  const handleTab = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      insertText('  ', '', '')
    }
  }, [insertText])

  const previewHtml = markdownToHtml(value)

  return (
    <div className={cn('flex flex-col border border-[var(--border)] rounded-lg overflow-hidden bg-[var(--bg)]', className)}>
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex-wrap">
        {/* Heading select */}
        <Select onValueChange={(v) => {
          if (v === 'p') insertText('', '', '')
          else insertText(`${v} `, '', 'Заголовок')
        }}>
          <SelectTrigger className="w-[120px] h-8 bg-transparent border-[var(--border)] text-xs">
            <SelectValue placeholder="Формат" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="p">Обычный</SelectItem>
            <SelectItem value="#">Заголовок 1</SelectItem>
            <SelectItem value="##">Заголовок 2</SelectItem>
            <SelectItem value="###">Заголовок 3</SelectItem>
          </SelectContent>
        </Select>

        <div className="w-px h-6 bg-[var(--border)] mx-1" />

        {/* Toolbar buttons */}
        {/* eslint-disable-next-line react-hooks/refs */}
        {toolbarActions.map((item, index) => {
          if (item.type === 'separator') {
            return <div key={index} className="w-px h-6 bg-[var(--border)] mx-1" />
          }
          
          return (
            <Button
              key={index}
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg)]"
              onClick={item.action}
              title={`${item.title}${item.shortcut ? ` (${item.shortcut})` : ''}`}
            >
              <item.icon className="h-4 w-4" />
            </Button>
          )
        })}

        <div className="w-px h-6 bg-[var(--border)] mx-1" />

        {/* Insert image from library */}
        {onInsertImage && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1 text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg)]"
            onClick={onInsertImage}
            title="Вставить изображение из библиотеки"
          >
            <FileImage className="h-4 w-4" />
            <span className="text-xs">Медиа</span>
          </Button>
        )}

        <div className="flex-1" />

        {/* View mode toggle */}
        <div className="flex items-center gap-1 p-1 rounded-md bg-[var(--bg)]">
          <Button
            variant={viewMode === 'edit' ? 'default' : 'ghost'}
            size="sm"
            className={cn(
              'h-7 w-7 p-0',
              viewMode === 'edit' ? 'bg-[var(--accent)] text-[var(--bg)]' : 'text-[var(--fg-muted)]'
            )}
            onClick={() => setViewMode('edit')}
            title="Редактор"
          >
            <Edit3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'split' ? 'default' : 'ghost'}
            size="sm"
            className={cn(
              'h-7 w-7 p-0',
              viewMode === 'split' ? 'bg-[var(--accent)] text-[var(--bg)]' : 'text-[var(--fg-muted)]'
            )}
            onClick={() => setViewMode('split')}
            title="Разделённый вид"
          >
            <Split className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'preview' ? 'default' : 'ghost'}
            size="sm"
            className={cn(
              'h-7 w-7 p-0',
              viewMode === 'preview' ? 'bg-[var(--accent)] text-[var(--bg)]' : 'text-[var(--fg-muted)]'
            )}
            onClick={() => setViewMode('preview')}
            title="Предпросмотр"
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Editor / Preview area */}
      <div className="flex-1 flex min-h-[400px]">
        {/* Editor */}
        {(viewMode === 'edit' || viewMode === 'split') && (
          <div className={cn(
            'flex-1 flex flex-col',
            viewMode === 'split' && 'border-r border-[var(--border)]'
          )}>
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => {
                handleKeyDown(e)
                handleTab(e)
              }}
              placeholder={placeholder}
              className={cn(
                'flex-1 p-4 resize-none focus:outline-none font-mono text-sm leading-relaxed',
                'bg-transparent text-[var(--fg)]',
                'placeholder:text-[var(--fg-muted)]/50',
                viewMode === 'split' && 'min-w-0'
              )}
              spellCheck={false}
            />
          </div>
        )}

        {/* Preview */}
        {(viewMode === 'preview' || viewMode === 'split') && (
          <div 
            className={cn(
              'flex-1 p-4 overflow-y-auto',
              'prose prose-sm prose-invert max-w-none',
              viewMode === 'split' && 'min-w-0'
            )}
          >
            {value ? (
              <div 
                className="markdown-preview"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-[var(--fg-muted)]/50">
                <p>Предпросмотр появится здесь</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-[var(--border)] bg-[var(--bg-secondary)] text-xs text-[var(--fg-muted)]">
        <div className="flex items-center gap-4">
          <span>Markdown</span>
          <span>UTF-8</span>
        </div>
        <div className="flex items-center gap-4">
          <span>{wordCount} слов</span>
          <span>{charCount} символов</span>
          <span>{lineCount} строк</span>
        </div>
      </div>

      {/* Styles for preview */}
      <style jsx global>{`
        .markdown-preview {
          color: var(--fg);
        }
        .markdown-preview .preview-h1 {
          font-size: 2rem;
          font-weight: 700;
          margin: 1.5rem 0 1rem;
          color: var(--accent);
          border-bottom: 1px solid var(--border);
          padding-bottom: 0.5rem;
        }
        .markdown-preview .preview-h2 {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 1.25rem 0 0.75rem;
          color: var(--fg);
        }
        .markdown-preview .preview-h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 1rem 0 0.5rem;
          color: var(--fg);
        }
        .markdown-preview .preview-paragraph {
          margin: 0.75rem 0;
          line-height: 1.7;
        }
        .markdown-preview .preview-quote {
          border-left: 3px solid var(--accent);
          padding: 0.5rem 1rem;
          margin: 1rem 0;
          background: var(--bg-secondary);
          border-radius: 0 0.5rem 0.5rem 0;
          color: var(--fg-muted);
          font-style: italic;
        }
        .markdown-preview .code-block {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 0.5rem;
          padding: 1rem;
          margin: 1rem 0;
          overflow-x: auto;
          font-family: monospace;
          font-size: 0.875rem;
        }
        .markdown-preview .inline-code {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          padding: 0.125rem 0.375rem;
          border-radius: 0.25rem;
          font-family: monospace;
          font-size: 0.875em;
          color: var(--accent);
        }
        .markdown-preview .preview-link {
          color: var(--accent);
          text-decoration: underline;
          text-decoration-color: var(--accent)/50;
        }
        .markdown-preview .preview-link:hover {
          text-decoration-color: var(--accent);
        }
        .markdown-preview .preview-image {
          max-width: 100%;
          height: auto;
          border-radius: 0.5rem;
          margin: 1rem 0;
        }
        .markdown-preview .preview-hr {
          border: none;
          border-top: 1px solid var(--border);
          margin: 2rem 0;
        }
        .markdown-preview .list-item {
          display: list-item;
          list-style-type: disc;
          margin-left: 1.5rem;
          margin-bottom: 0.25rem;
        }
        .markdown-preview .list-item-ordered {
          display: list-item;
          list-style-type: decimal;
          margin-left: 1.5rem;
          margin-bottom: 0.25rem;
        }
        .markdown-preview .task-item {
          list-style: none;
          margin-left: 1rem;
        }
        .markdown-preview .task-item.completed {
          text-decoration: line-through;
          color: var(--fg-muted);
        }
        .markdown-preview .highlight {
          background: rgba(255, 200, 0, 0.3);
          padding: 0.125rem 0.25rem;
          border-radius: 0.125rem;
        }
        .markdown-preview .table-row {
          display: flex;
          border-bottom: 1px solid var(--border);
        }
        .markdown-preview .table-cell {
          flex: 1;
          padding: 0.5rem;
          border-right: 1px solid var(--border);
        }
        .markdown-preview .table-cell:last-child {
          border-right: none;
        }
      `}</style>
    </div>
  )
}
