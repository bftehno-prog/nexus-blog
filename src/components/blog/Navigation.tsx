'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ChevronDown, ExternalLink, ArrowRight } from 'lucide-react'

interface MenuItem {
  id: string
  label: string
  url: string
  description: string | null
  imageUrl: string | null
  icon: string | null
  order: number
  isVisible: boolean
  openInNewTab: boolean
  parentId: string | null
  children: MenuItem[]
}

interface NavigationProps {
  items: MenuItem[]
}

// Preview card for link hover
function LinkPreview({ item }: { item: MenuItem }) {
  if (!item.description && !item.imageUrl) return null

  return (
    <div className="absolute left-0 top-full mt-2 z-[60] w-72 p-4 bg-[var(--bg)] border border-[var(--border)] rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0">
      {item.imageUrl && (
        <div className="relative w-full h-32 mb-3 rounded overflow-hidden bg-[var(--bg-secondary)]">
          <Image
            src={item.imageUrl}
            alt={item.label}
            fill
            className="object-cover"
          />
        </div>
      )}
      {item.description && (
        <p className="text-sm text-[var(--fg-muted)]">{item.description}</p>
      )}
      <div className="flex items-center gap-1 mt-2 text-xs text-[var(--accent)]">
        <span>Перейти</span>
        <ArrowRight className="w-3 h-3" />
      </div>
    </div>
  )
}

// Dropdown menu item
function DropdownItem({ item, onClose }: { item: MenuItem; onClose?: () => void }) {
  if (item.openInNewTab) {
    return (
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClose}
        className="flex items-center justify-between px-4 py-2.5 text-[var(--fg-muted)] hover:text-[var(--accent)] hover:bg-[var(--accent-glow)] transition-colors"
      >
        <span>{item.label}</span>
        <ExternalLink className="w-3 h-3 opacity-50" />
      </a>
    )
  }

  return (
    <Link
      href={item.url}
      onClick={onClose}
      className="block px-4 py-2.5 text-[var(--fg-muted)] hover:text-[var(--accent)] hover:bg-[var(--accent-glow)] transition-colors"
    >
      {item.label}
    </Link>
  )
}

// Main menu item with dropdown
function NavItem({ item }: { item: MenuItem }) {
  const [isOpen, setIsOpen] = useState(false)
  const hasChildren = item.children.length > 0

  if (item.openInNewTab) {
    return (
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="nav-link flex items-center gap-1"
      >
        <span>{item.label}</span>
        <ExternalLink className="w-3 h-3 opacity-50" />
      </a>
    )
  }

  if (!hasChildren) {
    return (
      <Link href={item.url} className="nav-link group relative">
        <span>{item.label}</span>
        {(item.description || item.imageUrl) && (
          <LinkPreview item={item} />
        )}
      </Link>
    )
  }

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button className="nav-link flex items-center gap-1">
        <span>{item.label}</span>
        <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {/* Dropdown */}
      <div 
        className={`absolute top-full left-0 mt-1 min-w-[180px] bg-[var(--bg)] border border-[var(--border)] rounded-lg shadow-xl overflow-hidden transition-all duration-200 ${
          isOpen 
            ? 'opacity-100 visible translate-y-0' 
            : 'opacity-0 invisible -translate-y-2 pointer-events-none'
        }`}
      >
        {item.children
          .filter(child => child.isVisible)
          .sort((a, b) => a.order - b.order)
          .map(child => (
            <DropdownItem key={child.id} item={child} />
          ))
        }
      </div>
    </div>
  )
}

// Mobile menu
function MobileMenu({ items, isOpen, onClose }: { items: MenuItem[]; isOpen: boolean; onClose: () => void }) {
  const [expandedItems, setExpandedItems] = useState<string[]>([])

  const toggleExpand = (id: string) => {
    setExpandedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-sm md:hidden"
        onClick={onClose}
      />

      {/* Menu */}
      <div className="md:hidden fixed top-20 left-0 right-0 z-[100] bg-[var(--bg)] border-b border-[var(--border)] max-h-[calc(100vh-5rem)] overflow-y-auto">
        <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
          {items
            .filter(item => item.isVisible)
            .sort((a, b) => a.order - b.order)
            .map(item => {
              const hasChildren = item.children.length > 0
              const isExpanded = expandedItems.includes(item.id)

              return (
                <div key={item.id}>
                  {hasChildren ? (
                    <>
                      <button
                        onClick={() => toggleExpand(item.id)}
                        className="nav-link flex items-center justify-between w-full"
                      >
                        <span>{item.label}</span>
                        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>

                      {isExpanded && (
                        <div className="ml-4 mt-1 space-y-1 border-l-2 border-[var(--border)] pl-2">
                          {item.children
                            .filter(child => child.isVisible)
                            .sort((a, b) => a.order - b.order)
                            .map(child => (
                              <DropdownItem key={child.id} item={child} onClose={onClose} />
                            ))
                          }
                        </div>
                      )}
                    </>
                  ) : item.openInNewTab ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onClose}
                      className="nav-link flex items-center justify-between"
                    >
                      <span>{item.label}</span>
                      <ExternalLink className="w-3 h-3 opacity-50" />
                    </a>
                  ) : (
                    <Link
                      href={item.url}
                      onClick={onClose}
                      className="nav-link"
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              )
            })
          }
        </nav>
      </div>
    </>
  )
}

export function Navigation({ items }: NavigationProps) {
  const visibleItems = items
    .filter(item => item.isVisible)
    .sort((a, b) => a.order - b.order)

  return (
    <nav className="hidden md:flex items-center gap-1">
      {visibleItems.map(item => (
        <NavItem key={item.id} item={item} />
      ))}
    </nav>
  )
}

export { MobileMenu }
