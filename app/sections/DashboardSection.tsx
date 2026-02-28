'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { FiPlus, FiTrash2, FiLayers, FiFileText } from 'react-icons/fi'

export interface ProjectData {
  id: string
  name: string
  templateStyle: string
  pageCount: number
  lastModified: string
  status: string
  siteData: any
  seoData: any
  exportResult: any
}

interface DashboardSectionProps {
  projects: ProjectData[]
  onNewProject: () => void
  onSelectProject: (project: ProjectData) => void
  onDeleteProject: (id: string) => void
  sampleMode: boolean
  onToggleSample: (val: boolean) => void
}

const SAMPLE_PROJECTS: ProjectData[] = [
  { id: 's1', name: 'TechStart Landing', templateStyle: 'Modern', pageCount: 4, lastModified: '2026-02-27', status: 'Draft', siteData: null, seoData: null, exportResult: null },
  { id: 's2', name: 'Bella Cucina Restaurant', templateStyle: 'Classic', pageCount: 3, lastModified: '2026-02-26', status: 'Draft', siteData: null, seoData: null, exportResult: null },
  { id: 's3', name: 'Creative Studio Portfolio', templateStyle: 'Bold', pageCount: 5, lastModified: '2026-02-25', status: 'Draft', siteData: null, seoData: null, exportResult: null },
]

export default function DashboardSection({ projects, onNewProject, onSelectProject, onDeleteProject, sampleMode, onToggleSample }: DashboardSectionProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const displayProjects = sampleMode ? SAMPLE_PROJECTS : projects

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold uppercase tracking-tight">Your Projects</h1>
            <p className="text-muted-foreground text-sm mt-1">Build, optimize, and export websites with AI</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 border-2 border-foreground px-3 py-1.5">
              <Label htmlFor="sample-toggle" className="text-xs font-bold uppercase tracking-widest">Sample Data</Label>
              <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={onToggleSample} />
            </div>
            <Button onClick={onNewProject} className="bg-primary text-primary-foreground border-2 border-foreground font-bold uppercase tracking-widest text-xs h-10 px-6 hover:bg-primary/90">
              <FiPlus className="w-4 h-4 mr-2" />
              New Project
            </Button>
          </div>
        </div>

        {displayProjects.length === 0 ? (
          <div className="border-2 border-foreground p-16 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 border-2 border-foreground mb-6 flex items-center justify-center">
              <div className="w-16 h-16 bg-primary/10 flex items-center justify-center">
                <FiLayers className="w-8 h-8 text-muted-foreground" />
              </div>
            </div>
            <h2 className="text-xl font-bold uppercase tracking-tight mb-2">Create Your First Website</h2>
            <p className="text-muted-foreground text-sm mb-6 max-w-md">
              Describe your business and let AI generate a complete, SEO-optimized website for you.
            </p>
            <Button onClick={onNewProject} className="bg-primary text-primary-foreground border-2 border-foreground font-bold uppercase text-xs px-8 h-10 hover:bg-primary/90">
              <FiPlus className="w-4 h-4 mr-2" />
              Get Started
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProjects.map((project) => (
              <Card key={project.id} className="border-2 border-foreground shadow-none cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => !sampleMode && onSelectProject(project)}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-base font-bold uppercase tracking-tight">{project.name}</CardTitle>
                    <Badge variant="outline" className="text-[10px] font-bold uppercase border-foreground">{project.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground uppercase text-[10px] font-bold tracking-widest w-20">Style</span>
                      <span className="font-medium">{project.templateStyle}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground uppercase text-[10px] font-bold tracking-widest w-20">Pages</span>
                      <span className="font-medium flex items-center gap-1"><FiFileText className="w-3 h-3" />{project.pageCount}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground uppercase text-[10px] font-bold tracking-widest w-20">Modified</span>
                      <span className="font-medium">{project.lastModified}</span>
                    </div>
                    <div className="pt-2 flex justify-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => { e.stopPropagation(); setDeleteId(project.id) }}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 border-2 border-transparent hover:border-destructive h-8 px-2"
                        disabled={sampleMode}
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={deleteId !== null} onOpenChange={(open) => { if (!open) setDeleteId(null) }}>
        <DialogContent className="border-2 border-foreground shadow-none">
          <DialogHeader>
            <DialogTitle className="uppercase font-bold tracking-tight">Delete Project</DialogTitle>
            <DialogDescription>This action cannot be undone. The project and all its data will be permanently removed.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteId(null)} className="border-2 border-foreground font-bold uppercase text-xs">Cancel</Button>
            <Button className="bg-destructive text-destructive-foreground border-2 border-foreground font-bold uppercase text-xs" onClick={() => { if (deleteId) { onDeleteProject(deleteId); setDeleteId(null) } }}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
