'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  ArrowLeft,
  Play,
  Save,
  Download,
  Maximize2,
  Minimize2,
  Settings,
  Copy,
  Check,
  Code2,
  Palette,
  FileCode,
  Trash2,
  FolderOpen,
  Plus,
  ExternalLink,
  RefreshCw,
  Eye,
  EyeOff,
  ChevronDown,
  Sparkles,
  Layout,
  Moon,
  Sun
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import Link from 'next/link'

interface Pen {
  id: string
  title: string
  html: string
  css: string
  js: string
  libraries: string[]
  createdAt: number
  updatedAt: number
}

const defaultHTML = `<div class="container">
  <h1>Hello, World!</h1>
  <p>Добро пожаловать в онлайн-редактор кода</p>
  <button id="btn">Нажми меня</button>
  <div class="output"></div>
</div>`

const defaultCSS = `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.container {
  background: white;
  padding: 40px;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  text-align: center;
  animation: fadeIn 0.5s ease;
}

h1 {
  color: #333;
  margin-bottom: 15px;
  font-size: 2.5em;
}

p {
  color: #666;
  margin-bottom: 25px;
}

button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 15px 40px;
  font-size: 16px;
  border-radius: 50px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

button:active {
  transform: translateY(0);
}

.output {
  margin-top: 20px;
  font-size: 18px;
  color: #764ba2;
  font-weight: bold;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}`

const defaultJS = `// Get elements
const btn = document.getElementById('btn');
const output = document.querySelector('.output');
let count = 0;

// Button click handler
btn.addEventListener('click', () => {
  count++;
  output.textContent = \`Вы нажали \${count} раз(а)!\`;
  
  // Add animation
  output.style.animation = 'none';
  setTimeout(() => {
    output.style.animation = 'fadeIn 0.3s ease';
  }, 10);
});

console.log('JavaScript loaded!');`

const templates = [
  {
    name: 'Пустой проект',
    html: '',
    css: '',
    js: ''
  },
  {
    name: 'Hello World',
    html: defaultHTML,
    css: defaultCSS,
    js: defaultJS
  },
  {
    name: 'CSS Анимация',
    html: `<div class="loader">
  <div class="cube"></div>
  <div class="cube"></div>
  <div class="cube"></div>
  <div class="cube"></div>
</div>
<h2>Загрузка...</h2>`,
    css: `body {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: #1a1a2e;
}

.loader {
  display: flex;
  gap: 10px;
}

.cube {
  width: 20px;
  height: 20px;
  background: #00ff41;
  animation: bounce 1s infinite;
}

.cube:nth-child(2) { animation-delay: 0.1s; background: #00d4ff; }
.cube:nth-child(3) { animation-delay: 0.2s; background: #ff6b6b; }
.cube:nth-child(4) { animation-delay: 0.3s; background: #ffd93d; }

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-30px); }
}

h2 {
  color: #fff;
  margin-top: 30px;
  font-family: sans-serif;
}`,
    js: ''
  },
  {
    name: 'Карточка продукта',
    html: `<div class="card">
  <div class="card-image">
    <span class="sale">-20%</span>
  </div>
  <div class="card-content">
    <h3>Премиум товар</h3>
    <p>Высокое качество, гарантия 2 года</p>
    <div class="price">
      <span class="old-price">9990 ₽</span>
      <span class="new-price">7990 ₽</span>
    </div>
    <button>В корзину</button>
  </div>
</div>`,
    css: `body {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: #f0f0f0;
  font-family: 'Segoe UI', sans-serif;
}

.card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0,0,0,0.1);
  max-width: 300px;
  transition: transform 0.3s, box-shadow 0.3s;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 60px rgba(0,0,0,0.15);
}

.card-image {
  height: 200px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-image::after {
  content: '📦';
  font-size: 60px;
}

.sale {
  position: absolute;
  top: 15px;
  right: 15px;
  background: #ff6b6b;
  color: white;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: bold;
}

.card-content {
  padding: 25px;
}

h3 { margin: 0 0 10px; color: #333; }
p { margin: 0 0 15px; color: #666; font-size: 14px; }

.price { margin-bottom: 20px; }
.old-price { 
  text-decoration: line-through; 
  color: #999; 
  margin-right: 10px;
}
.new-price { 
  font-size: 24px; 
  font-weight: bold;
  color: #333;
}

button {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: opacity 0.2s;
}

button:hover { opacity: 0.9; }`,
    js: ''
  },
  {
    name: 'Интерактивный график',
    html: `<div class="chart-container">
  <h3>Статистика продаж</h3>
  <div class="chart">
    <div class="bar" style="--height: 60%;" data-value="60"><span>Янв</span></div>
    <div class="bar" style="--height: 80%;" data-value="80"><span>Фев</span></div>
    <div class="bar" style="--height: 45%;" data-value="45"><span>Мар</span></div>
    <div class="bar" style="--height: 90%;" data-value="90"><span>Апр</span></div>
    <div class="bar" style="--height: 70%;" data-value="70"><span>Май</span></div>
    <div class="bar" style="--height: 55%;" data-value="55"><span>Июн</span></div>
  </div>
  <div class="info">Наведите на столбец</div>
</div>`,
    css: `body {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: #1a1a2e;
  font-family: 'Segoe UI', sans-serif;
}

.chart-container {
  background: #16213e;
  padding: 30px;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
}

h3 {
  color: #fff;
  margin: 0 0 20px;
  text-align: center;
}

.chart {
  display: flex;
  align-items: flex-end;
  gap: 15px;
  height: 200px;
}

.bar {
  width: 50px;
  height: var(--height);
  background: linear-gradient(180deg, #00d4ff, #0099cc);
  border-radius: 8px 8px 0 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
}

.bar span {
  color: #fff;
  font-size: 12px;
  margin-bottom: -25px;
}

.bar:hover {
  background: linear-gradient(180deg, #ff6b6b, #ee5a5a);
  transform: scaleY(1.05);
  transform-origin: bottom;
}

.info {
  text-align: center;
  color: #666;
  margin-top: 20px;
  font-size: 14px;
}`,
    js: `const bars = document.querySelectorAll('.bar');
const info = document.querySelector('.info');

bars.forEach(bar => {
  bar.addEventListener('mouseenter', () => {
    const value = bar.dataset.value;
    info.textContent = \`Продажи: \${value} единиц\`;
    info.style.color = '#00d4ff';
  });
  
  bar.addEventListener('mouseleave', () => {
    info.textContent = 'Наведите на столбец';
    info.style.color = '#666';
  });
});`
  }
]

const externalLibraries = [
  { name: 'Tailwind CSS', type: 'css', url: 'https://cdn.jsdelivr.net/npm/tailwindcss@3/dist/tailwind.min.css' },
  { name: 'Bootstrap 5', type: 'css', url: 'https://cdn.jsdelivr.net/npm/bootstrap@5/dist/css/bootstrap.min.css' },
  { name: 'Font Awesome', type: 'css', url: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6/css/all.min.css' },
  { name: 'Animate.css', type: 'css', url: 'https://cdnjs.cloudflare.com/ajax/libs/animate.css/4/animate.min.css' },
  { name: 'jQuery', type: 'js', url: 'https://cdnjs.cloudflare.com/ajax/libs/jquery/3/jquery.min.js' },
  { name: 'Vue.js 3', type: 'js', url: 'https://unpkg.com/vue@3/dist/vue.global.js' },
  { name: 'Alpine.js', type: 'js', url: 'https://unpkg.com/alpinejs@3/dist/cdn.min.js' },
  { name: 'GSAP', type: 'js', url: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3/gsap.min.js' },
]

export default function CodeEditorPage() {
  // Initialize from localStorage if available
  const [html, setHtml] = useState(() => {
    if (typeof window === 'undefined') return defaultHTML
    try {
      const saved = localStorage.getItem('codepen-current')
      if (saved) return JSON.parse(saved).html || defaultHTML
    } catch { }
    return defaultHTML
  })
  const [css, setCss] = useState(() => {
    if (typeof window === 'undefined') return defaultCSS
    try {
      const saved = localStorage.getItem('codepen-current')
      if (saved) return JSON.parse(saved).css || defaultCSS
    } catch { }
    return defaultCSS
  })
  const [js, setJs] = useState(() => {
    if (typeof window === 'undefined') return defaultJS
    try {
      const saved = localStorage.getItem('codepen-current')
      if (saved) return JSON.parse(saved).js || defaultJS
    } catch { }
    return defaultJS
  })
  const [title, setTitle] = useState(() => {
    if (typeof window === 'undefined') return 'Untitled Pen'
    try {
      const saved = localStorage.getItem('codepen-current')
      if (saved) return JSON.parse(saved).title || 'Untitled Pen'
    } catch { }
    return 'Untitled Pen'
  })
  const [libraries, setLibraries] = useState<string[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const saved = localStorage.getItem('codepen-current')
      if (saved) return JSON.parse(saved).libraries || []
    } catch { }
    return []
  })
  const [savedPens, setSavedPens] = useState<Pen[]>(() => {
    if (typeof window === 'undefined') return []
    const saved = localStorage.getItem('codepen-pens')
    return saved ? JSON.parse(saved) : []
  })
  const [showSettings, setShowSettings] = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [showLibraries, setShowLibraries] = useState(false)
  const [showSaved, setShowSaved] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [autoRun, setAutoRun] = useState(true)
  const [darkEditors, setDarkEditors] = useState(true)
  const [copied, setCopied] = useState<string | null>(null)
  const [previewKey, setPreviewKey] = useState(0)
  const [layout, setLayout] = useState<'horizontal' | 'vertical'>('horizontal')
  
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const htmlRef = useRef<HTMLTextAreaElement>(null)
  const cssRef = useRef<HTMLTextAreaElement>(null)
  const jsRef = useRef<HTMLTextAreaElement>(null)

  // Auto-save current work
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem('codepen-current', JSON.stringify({ html, css, js, title, libraries }))
    }, 1000)
    return () => clearTimeout(timer)
  }, [html, css, js, title, libraries])

  // Generate preview HTML
  const getPreviewHtml = useCallback(() => {
    const libCss = libraries
      .filter(lib => externalLibraries.find(l => l.url === lib && l.type === 'css'))
      .map(lib => `<link rel="stylesheet" href="${lib}">`)
      .join('\n')
    
    const libJs = libraries
      .filter(lib => externalLibraries.find(l => l.url === lib && l.type === 'js'))
      .map(lib => `<script src="${lib}"></script>`)
      .join('\n')

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  ${libCss}
  <style>${css}</style>
</head>
<body>
  ${html}
  ${libJs}
  <script>${js}</script>
</body>
</html>`
  }, [html, css, js, libraries])

  // Preview HTML for srcdoc
  const [previewHtml, setPreviewHtml] = useState('')

  // Update preview when code changes
  useEffect(() => {
    // Debounce to avoid too frequent updates
    const timer = setTimeout(() => {
      setPreviewHtml(getPreviewHtml())
    }, 100)
    return () => clearTimeout(timer)
  }, [getPreviewHtml])

  // Force refresh preview
  const refreshPreview = useCallback(() => {
    setPreviewHtml(getPreviewHtml())
    setPreviewKey(prev => prev + 1)
  }, [getPreviewHtml])

  // Save pen
  const savePen = () => {
    const newPen: Pen = {
      id: Date.now().toString(),
      title,
      html,
      css,
      js,
      libraries,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    
    const updated = [newPen, ...savedPens]
    setSavedPens(updated)
    localStorage.setItem('codepen-pens', JSON.stringify(updated))
    toast.success('Pen сохранён!')
  }

  // Load pen
  const loadPen = (pen: Pen) => {
    setHtml(pen.html)
    setCss(pen.css)
    setJs(pen.js)
    setTitle(pen.title)
    setLibraries(pen.libraries || [])
    setShowSaved(false)
    setPreviewKey(prev => prev + 1)
    toast.success('Pen загружен!')
  }

  // Delete pen
  const deletePen = (id: string) => {
    const updated = savedPens.filter(p => p.id !== id)
    setSavedPens(updated)
    localStorage.setItem('codepen-pens', JSON.stringify(updated))
    toast.success('Pen удалён')
  }

  // Download project
  const downloadProject = () => {
    const htmlContent = getPreviewHtml()
    const blob = new Blob([htmlContent], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title.replace(/\s+/g, '_')}.html`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Файл скачан!')
  }

  // Copy code
  const copyCode = (type: string, code: string) => {
    navigator.clipboard.writeText(code)
    setCopied(type)
    setTimeout(() => setCopied(null), 2000)
    toast.success('Скопировано!')
  }

  // Toggle library
  const toggleLibrary = (url: string) => {
    setLibraries(prev => 
      prev.includes(url) 
        ? prev.filter(l => l !== url)
        : [...prev, url]
    )
  }

  // Apply template
  const applyTemplate = (template: typeof templates[0]) => {
    setHtml(template.html)
    setCss(template.css)
    setJs(template.js)
    setShowTemplates(false)
    setPreviewKey(prev => prev + 1)
    toast.success(`Шаблон "${template.name}" применён`)
  }

  // Clear all
  const clearAll = () => {
    setHtml('')
    setCss('')
    setJs('')
    setTitle('Untitled Pen')
    setLibraries([])
    toast.success('Код очищен')
  }

  // Handle tab key in textarea
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, setter: (v: string) => void, value: string) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const start = e.currentTarget.selectionStart
      const end = e.currentTarget.selectionEnd
      const newValue = value.substring(0, start) + '  ' + value.substring(end)
      setter(newValue)
      setTimeout(() => {
        e.currentTarget.selectionStart = e.currentTarget.selectionEnd = start + 2
      }, 0)
    }
  }

  // Editor style
  const editorStyle = darkEditors 
    ? 'bg-[#1e1e1e] text-[#d4d4d4] font-mono' 
    : 'bg-white text-gray-900 font-mono'

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col">
      {/* Header */}
      <div className="border-b border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-2 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <Link href="/services">
            <Button variant="ghost" size="sm" className="text-[var(--fg-muted)]">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Назад
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-emerald-400" />
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-transparent border-none outline-none font-bold text-lg max-w-[200px]"
              placeholder="Pen Title"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Auto-run toggle */}
          <Button
            variant={autoRun ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setAutoRun(!autoRun)}
            className={autoRun ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : ''}
          >
            <Play className="h-4 w-4 mr-1" />
            Авто
          </Button>

          <Button onClick={refreshPreview} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-1" />
            Запустить
          </Button>

          <Button onClick={savePen} variant="outline" size="sm">
            <Save className="h-4 w-4 mr-1" />
            Сохранить
          </Button>

          <Button onClick={downloadProject} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" />
            Экспорт
          </Button>

          <Button
            onClick={() => setIsFullscreen(!isFullscreen)}
            variant="outline"
            size="sm"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>

          <Button
            onClick={() => setShowSettings(!showSettings)}
            variant="outline"
            size="sm"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 flex ${layout === 'vertical' ? 'flex-col' : 'flex-row'} overflow-hidden`}>
        {/* Editors Panel */}
        <div className={`${isFullscreen ? 'hidden' : 'flex'} flex-1 ${layout === 'vertical' ? 'flex-row' : 'flex-col'} gap-1 p-1 min-h-0`}>
          {/* HTML Editor */}
          <div className={`flex-1 flex flex-col min-h-[100px] border border-[var(--border)] rounded-lg overflow-hidden`}>
            <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--bg-secondary)] border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <FileCode className="h-4 w-4 text-orange-400" />
                <span className="text-sm font-medium">HTML</span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => copyCode('html', html)} className="p-1 hover:bg-[var(--bg)] rounded">
                  {copied === 'html' ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            <textarea
              ref={htmlRef}
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, setHtml, html)}
              className={`flex-1 w-full p-3 resize-none outline-none text-sm leading-relaxed ${editorStyle}`}
              placeholder="<!-- HTML код здесь -->"
              spellCheck={false}
            />
          </div>

          {/* CSS Editor */}
          <div className={`flex-1 flex flex-col min-h-[100px] border border-[var(--border)] rounded-lg overflow-hidden`}>
            <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--bg-secondary)] border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-blue-400" />
                <span className="text-sm font-medium">CSS</span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => copyCode('css', css)} className="p-1 hover:bg-[var(--bg)] rounded">
                  {copied === 'css' ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            <textarea
              ref={cssRef}
              value={css}
              onChange={(e) => setCss(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, setCss, css)}
              className={`flex-1 w-full p-3 resize-none outline-none text-sm leading-relaxed ${editorStyle}`}
              placeholder="/* CSS стили здесь */"
              spellCheck={false}
            />
          </div>

          {/* JS Editor */}
          <div className={`flex-1 flex flex-col min-h-[100px] border border-[var(--border)] rounded-lg overflow-hidden`}>
            <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--bg-secondary)] border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-yellow-400" />
                <span className="text-sm font-medium">JavaScript</span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => copyCode('js', js)} className="p-1 hover:bg-[var(--bg)] rounded">
                  {copied === 'js' ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            <textarea
              ref={jsRef}
              value={js}
              onChange={(e) => setJs(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, setJs, js)}
              className={`flex-1 w-full p-3 resize-none outline-none text-sm leading-relaxed ${editorStyle}`}
              placeholder="// JavaScript код здесь"
              spellCheck={false}
            />
          </div>
        </div>

        {/* Preview Panel */}
        <div className={`flex-1 flex flex-col min-w-0 border border-[var(--border)] rounded-lg overflow-hidden ${isFullscreen ? 'w-full' : ''}`}>
          <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--bg-secondary)] border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-emerald-400" />
              <span className="text-sm font-medium">Preview</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                onClick={() => {
                  const win = window.open('', '_blank')
                  if (win) {
                    win.document.write(getPreviewHtml())
                    win.document.close()
                  }
                }}
                variant="ghost"
                size="sm"
                className="h-6 px-2"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
          <iframe
            ref={iframeRef}
            key={previewKey}
            srcDoc={previewHtml}
            className="flex-1 w-full min-h-[200px] bg-white"
            sandbox="allow-scripts allow-modals"
            title="Preview"
          />
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowSettings(false)}>
          <Card className="w-[500px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <CardContent className="p-6 space-y-6">
              <h2 className="font-display font-bold text-xl flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Настройки
              </h2>

              {/* Layout */}
              <div>
                <Label className="mb-2 block">Расположение</Label>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setLayout('horizontal')}
                    variant={layout === 'horizontal' ? 'default' : 'outline'}
                    size="sm"
                    className={layout === 'horizontal' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
                  >
                    <Layout className="h-4 w-4 mr-2 rotate-90" />
                    Горизонтально
                  </Button>
                  <Button
                    onClick={() => setLayout('vertical')}
                    variant={layout === 'vertical' ? 'default' : 'outline'}
                    size="sm"
                    className={layout === 'vertical' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
                  >
                    <Layout className="h-4 w-4 mr-2" />
                    Вертикально
                  </Button>
                </div>
              </div>

              {/* Theme */}
              <div>
                <Label className="mb-2 block">Тема редактора</Label>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setDarkEditors(true)}
                    variant={darkEditors ? 'default' : 'outline'}
                    size="sm"
                    className={darkEditors ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
                  >
                    <Moon className="h-4 w-4 mr-2" />
                    Тёмная
                  </Button>
                  <Button
                    onClick={() => setDarkEditors(false)}
                    variant={!darkEditors ? 'default' : 'outline'}
                    size="sm"
                    className={!darkEditors ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
                  >
                    <Sun className="h-4 w-4 mr-2" />
                    Светлая
                  </Button>
                </div>
              </div>

              {/* Templates */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Шаблоны</Label>
                  <Button variant="ghost" size="sm" onClick={() => setShowTemplates(!showTemplates)}>
                    <ChevronDown className={`h-4 w-4 transition-transform ${showTemplates ? 'rotate-180' : ''}`} />
                  </Button>
                </div>
                {showTemplates && (
                  <div className="grid grid-cols-2 gap-2">
                    {templates.map((template, i) => (
                      <Button
                        key={i}
                        onClick={() => applyTemplate(template)}
                        variant="outline"
                        size="sm"
                        className="justify-start"
                      >
                        {template.name}
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              {/* Libraries */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label>Внешние библиотеки</Label>
                  <Button variant="ghost" size="sm" onClick={() => setShowLibraries(!showLibraries)}>
                    <ChevronDown className={`h-4 w-4 transition-transform ${showLibraries ? 'rotate-180' : ''}`} />
                  </Button>
                </div>
                {showLibraries && (
                  <div className="space-y-1 max-h-[200px] overflow-auto">
                    {externalLibraries.map((lib) => (
                      <button
                        key={lib.url}
                        onClick={() => toggleLibrary(lib.url)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-colors ${
                          libraries.includes(lib.url)
                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                            : 'border-[var(--border)] hover:border-emerald-500/50'
                        }`}
                      >
                        <span className="text-sm">{lib.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {lib.type.toUpperCase()}
                        </Badge>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2 border-t border-[var(--border)]">
                <Button onClick={() => { clearAll(); setShowSettings(false) }} variant="destructive" size="sm">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Очистить всё
                </Button>
                <Button onClick={() => setShowSaved(true)} variant="outline" size="sm">
                  <FolderOpen className="h-4 w-4 mr-2" />
                  Мои Pen ({savedPens.length})
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Saved Pens Panel */}
      {showSaved && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowSaved(false)}>
          <Card className="w-[600px] max-h-[80vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-xl flex items-center gap-2">
                  <FolderOpen className="h-5 w-5" />
                  Сохранённые Pen
                </h2>
                <Badge variant="outline">{savedPens.length}</Badge>
              </div>

              {savedPens.length === 0 ? (
                <p className="text-center text-[var(--fg-muted)] py-8">
                  Нет сохранённых проектов. Нажмите "Сохранить" чтобы добавить.
                </p>
              ) : (
                <div className="space-y-2 max-h-[400px] overflow-auto">
                  {savedPens.map((pen) => (
                    <div
                      key={pen.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)] hover:border-emerald-500/50 transition-colors"
                    >
                      <div className="flex-1 cursor-pointer" onClick={() => loadPen(pen)}>
                        <p className="font-medium">{pen.title}</p>
                        <p className="text-xs text-[var(--fg-muted)]">
                          {new Date(pen.updatedAt).toLocaleDateString('ru-RU')}
                        </p>
                      </div>
                      <Button onClick={() => deletePen(pen.id)} variant="ghost" size="sm" className="text-red-400 hover:text-red-300">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

// Label component
function Label({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <label className={`text-sm font-medium ${className}`}>{children}</label>
}
