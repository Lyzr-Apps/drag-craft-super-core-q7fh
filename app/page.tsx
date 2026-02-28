'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'

import Sidebar, { ViewType } from './sections/Sidebar'
import DashboardSection, { ProjectData } from './sections/DashboardSection'
import ProjectSetupSection, { SetupFormData } from './sections/ProjectSetupSection'
import VisualEditorSection from './sections/VisualEditorSection'
import SEOSection from './sections/SEOSection'
import ExportSection from './sections/ExportSection'

// ── Agent IDs ──
const SITE_GENERATOR_ID = '69a31b34629da6ce2d9b05ba'
const SEO_OPTIMIZER_ID = '69a31b347452fc0731a6392a'
const SITE_EXPORT_ID = '69a31b3489a7585c80443923'

// ── ErrorBoundary ──
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground text-sm font-bold uppercase"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ── Helpers ──
function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36)
}

function loadProjects(): ProjectData[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem('siteforge_projects')
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveProjects(projects: ProjectData[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem('siteforge_projects', JSON.stringify(projects))
  } catch {}
}

// ── Main Page ──
export default function Page() {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [projects, setProjects] = useState<ProjectData[]>([])
  const [currentProject, setCurrentProject] = useState<ProjectData | null>(null)
  const [sampleMode, setSampleMode] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [artifactFiles, setArtifactFiles] = useState<any[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setProjects(loadProjects())
  }, [])

  useEffect(() => {
    if (mounted) saveProjects(projects)
  }, [projects, mounted])

  const updateCurrentProject = useCallback((updated: ProjectData) => {
    setCurrentProject(updated)
    setProjects(prev => prev.map(p => p.id === updated.id ? updated : p))
  }, [])

  // ── Handlers ──
  const handleNewProject = () => {
    setCurrentView('setup')
  }

  const handleSelectProject = (project: ProjectData) => {
    setCurrentProject(project)
    setCurrentView(project.siteData ? 'editor' : 'setup')
  }

  const handleDeleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id))
    if (currentProject?.id === id) {
      setCurrentProject(null)
      setCurrentView('dashboard')
    }
  }

  const handleGenerateSite = async (formData: SetupFormData) => {
    setIsGenerating(true)
    setActiveAgentId(SITE_GENERATOR_ID)
    setStatusMsg('')

    try {
      const message = JSON.stringify({
        business_name: formData.businessName,
        industry: formData.industry,
        description: formData.description,
        desired_pages: formData.selectedPages,
        template_style: formData.templateStyle,
      })

      const result = await callAIAgent(message, SITE_GENERATOR_ID)

      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          data = parseLLMJson(data)
        }

        const siteData = {
          site_name: data?.site_name ?? formData.businessName,
          template_style: data?.template_style ?? formData.templateStyle,
          pages: Array.isArray(data?.pages) ? data.pages : [],
        }

        const now = new Date()
        const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

        const project: ProjectData = {
          id: generateId(),
          name: siteData.site_name,
          templateStyle: siteData.template_style,
          pageCount: siteData.pages.length,
          lastModified: dateStr,
          status: 'Draft',
          siteData,
          seoData: null,
          exportResult: null,
        }

        setProjects(prev => [...prev, project])
        setCurrentProject(project)
        setCurrentView('editor')
        setStatusMsg('Site generated successfully')
      } else {
        setStatusMsg(`Error: ${result?.error ?? 'Failed to generate site'}`)
      }
    } catch (err: any) {
      setStatusMsg(`Error: ${err?.message ?? 'Unknown error'}`)
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
    }
  }

  const handleUpdateSiteData = (siteData: any) => {
    if (!currentProject) return
    const updated = {
      ...currentProject,
      siteData,
      pageCount: Array.isArray(siteData?.pages) ? siteData.pages.length : currentProject.pageCount,
    }
    updateCurrentProject(updated)
  }

  const handleOptimizeSeo = async () => {
    if (!currentProject?.siteData) return
    setIsOptimizing(true)
    setActiveAgentId(SEO_OPTIMIZER_ID)
    setStatusMsg('')

    try {
      const message = JSON.stringify({
        site_name: currentProject.siteData.site_name,
        pages: currentProject.siteData.pages,
      })

      const result = await callAIAgent(message, SEO_OPTIMIZER_ID)

      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          data = parseLLMJson(data)
        }

        const seoData = {
          pages_seo: Array.isArray(data?.pages_seo) ? data.pages_seo : [],
          sitemap_structure: Array.isArray(data?.sitemap_structure) ? data.sitemap_structure : [],
          overall_tips: Array.isArray(data?.overall_tips) ? data.overall_tips : [],
        }

        const updated = { ...currentProject, seoData }
        updateCurrentProject(updated)
        setStatusMsg('SEO optimization complete')
      } else {
        setStatusMsg(`Error: ${result?.error ?? 'Failed to optimize SEO'}`)
      }
    } catch (err: any) {
      setStatusMsg(`Error: ${err?.message ?? 'Unknown error'}`)
    } finally {
      setIsOptimizing(false)
      setActiveAgentId(null)
    }
  }

  const handleUpdateSeoData = (seoData: any) => {
    if (!currentProject) return
    updateCurrentProject({ ...currentProject, seoData })
  }

  const handleExport = async () => {
    if (!currentProject?.siteData) return
    setIsExporting(true)
    setActiveAgentId(SITE_EXPORT_ID)
    setStatusMsg('')
    setArtifactFiles([])

    try {
      const message = JSON.stringify({
        site_name: currentProject.siteData.site_name,
        template_style: currentProject.siteData.template_style,
        pages: currentProject.siteData.pages,
        seo_data: currentProject.seoData,
      })

      const result = await callAIAgent(message, SITE_EXPORT_ID)

      if (result.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          data = parseLLMJson(data)
        }

        const exportResult = {
          site_name: data?.site_name ?? '',
          file_tree: Array.isArray(data?.file_tree) ? data.file_tree : [],
          files: Array.isArray(data?.files) ? data.files : [],
          build_summary: data?.build_summary ?? '',
          total_pages: data?.total_pages ?? 0,
          total_files: data?.total_files ?? 0,
        }

        const modFiles = Array.isArray(result?.module_outputs?.artifact_files)
          ? result.module_outputs.artifact_files
          : []

        setArtifactFiles(modFiles)
        const updated = { ...currentProject, exportResult }
        updateCurrentProject(updated)
        setStatusMsg('Export complete')
      } else {
        setStatusMsg(`Error: ${result?.error ?? 'Failed to export site'}`)
      }
    } catch (err: any) {
      setStatusMsg(`Error: ${err?.message ?? 'Unknown error'}`)
    } finally {
      setIsExporting(false)
      setActiveAgentId(null)
    }
  }

  const handleNavigate = (view: ViewType) => {
    if (view === 'dashboard') {
      setCurrentView('dashboard')
    } else if (currentProject) {
      setCurrentView(view)
    }
  }

  const hasActiveProject = currentProject !== null && currentProject.siteData !== null

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex font-sans">
        <Sidebar
          currentView={currentView}
          onNavigate={handleNavigate}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
          hasActiveProject={hasActiveProject}
          activeAgentId={activeAgentId}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          {statusMsg && (
            <div className={`px-4 py-2 text-xs font-bold uppercase tracking-widest border-b-2 border-foreground ${statusMsg.startsWith('Error') ? 'bg-destructive/10 text-destructive' : 'bg-green-600/10 text-green-700'}`}>
              {statusMsg}
              <button onClick={() => setStatusMsg('')} className="ml-4 underline text-[10px]">DISMISS</button>
            </div>
          )}

          {currentView === 'dashboard' && (
            <DashboardSection
              projects={projects}
              onNewProject={handleNewProject}
              onSelectProject={handleSelectProject}
              onDeleteProject={handleDeleteProject}
              sampleMode={sampleMode}
              onToggleSample={setSampleMode}
            />
          )}

          {currentView === 'setup' && (
            <ProjectSetupSection
              onGenerateSite={handleGenerateSite}
              isGenerating={isGenerating}
              onBack={() => setCurrentView('dashboard')}
            />
          )}

          {currentView === 'editor' && (
            <VisualEditorSection
              siteData={currentProject?.siteData ?? null}
              onUpdateSiteData={handleUpdateSiteData}
            />
          )}

          {currentView === 'seo' && (
            <SEOSection
              siteData={currentProject?.siteData ?? null}
              seoData={currentProject?.seoData ?? null}
              onUpdateSeoData={handleUpdateSeoData}
              onOptimizeSeo={handleOptimizeSeo}
              isOptimizing={isOptimizing}
            />
          )}

          {currentView === 'export' && (
            <ExportSection
              siteData={currentProject?.siteData ?? null}
              seoData={currentProject?.seoData ?? null}
              onExport={handleExport}
              isExporting={isExporting}
              exportResult={currentProject?.exportResult ?? null}
              artifactFiles={artifactFiles}
            />
          )}
        </div>
      </div>
    </ErrorBoundary>
  )
}
