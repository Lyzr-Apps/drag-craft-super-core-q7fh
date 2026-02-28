'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { FiLayout, FiEdit3, FiSearch, FiDownload, FiChevronLeft, FiChevronRight, FiGrid } from 'react-icons/fi'

export type ViewType = 'dashboard' | 'setup' | 'editor' | 'seo' | 'export'

interface SidebarProps {
  currentView: ViewType
  onNavigate: (view: ViewType) => void
  collapsed: boolean
  onToggleCollapse: () => void
  hasActiveProject: boolean
  activeAgentId: string | null
}

const AGENT_IDS: Record<string, string> = {
  '69a31b34629da6ce2d9b05ba': 'Site Generator',
  '69a31b347452fc0731a6392a': 'SEO Optimizer',
  '69a31b3489a7585c80443923': 'Site Export',
}

const NAV_ITEMS: { view: ViewType; label: string; icon: React.ReactNode; requiresProject: boolean }[] = [
  { view: 'dashboard', label: 'DASHBOARD', icon: <FiGrid className="w-5 h-5" />, requiresProject: false },
  { view: 'editor', label: 'EDITOR', icon: <FiEdit3 className="w-5 h-5" />, requiresProject: true },
  { view: 'seo', label: 'SEO', icon: <FiSearch className="w-5 h-5" />, requiresProject: true },
  { view: 'export', label: 'EXPORT', icon: <FiDownload className="w-5 h-5" />, requiresProject: true },
]

export default function Sidebar({ currentView, onNavigate, collapsed, onToggleCollapse, hasActiveProject, activeAgentId }: SidebarProps) {
  return (
    <div className={cn("h-screen border-r-2 border-foreground bg-muted flex flex-col transition-all duration-200", collapsed ? "w-16" : "w-56")}>
      <div className="p-4 flex items-center gap-2">
        <div className="w-8 h-8 bg-primary flex items-center justify-center flex-shrink-0">
          <FiLayout className="w-5 h-5 text-primary-foreground" />
        </div>
        {!collapsed && (
          <span className="font-bold text-lg tracking-tight uppercase">SiteForge</span>
        )}
      </div>

      <Separator className="border-foreground" />

      <nav className="flex-1 py-4 flex flex-col gap-1 px-2">
        {NAV_ITEMS.map((item) => {
          const isDisabled = item.requiresProject && !hasActiveProject
          const isActive = currentView === item.view
          return (
            <Button
              key={item.view}
              variant="ghost"
              disabled={isDisabled}
              onClick={() => onNavigate(item.view)}
              className={cn(
                "justify-start gap-3 h-11 text-xs font-bold tracking-widest uppercase border-2 border-transparent",
                isActive && "bg-foreground text-background border-foreground",
                !isActive && !isDisabled && "hover:bg-foreground/10",
                isDisabled && "opacity-30 cursor-not-allowed",
                collapsed && "justify-center px-0"
              )}
            >
              {item.icon}
              {!collapsed && item.label}
            </Button>
          )
        })}
      </nav>

      <Separator className="border-foreground" />

      {!collapsed && (
        <div className="p-3 space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">AGENTS</p>
          {Object.entries(AGENT_IDS).map(([id, name]) => (
            <div key={id} className="flex items-center gap-2 text-xs">
              <div className={cn("w-2 h-2 flex-shrink-0", activeAgentId === id ? "bg-primary animate-pulse" : "bg-muted-foreground/30")} />
              <span className="truncate">{name}</span>
              {activeAgentId === id && <Badge variant="outline" className="text-[9px] px-1 py-0 border-primary text-primary">ACTIVE</Badge>}
            </div>
          ))}
        </div>
      )}

      <Separator className="border-foreground" />

      <div className="p-2">
        <Button variant="ghost" size="sm" onClick={onToggleCollapse} className="w-full justify-center border-2 border-transparent hover:border-foreground">
          {collapsed ? <FiChevronRight className="w-4 h-4" /> : <FiChevronLeft className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  )
}
