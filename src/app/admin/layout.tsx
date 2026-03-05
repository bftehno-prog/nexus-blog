'use client'

import { ReactNode, useState } from 'react'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { AdminHeader } from '@/components/admin/AdminHeader'
import { cn } from '@/lib/utils'

interface AdminLayoutProps {
  children: ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <AdminSidebar onCollapsedChange={setSidebarCollapsed} />
      
      {/* Main content with dynamic sidebar offset */}
      <main
        className={cn(
          'transition-all duration-300',
          sidebarCollapsed ? 'ml-16' : 'ml-64'
        )}
      >
        <AdminHeader />
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  )
}
