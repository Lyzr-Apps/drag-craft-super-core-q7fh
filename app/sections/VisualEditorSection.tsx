'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { FiPlus, FiTrash2, FiMonitor, FiTablet, FiSmartphone, FiMove, FiChevronLeft, FiChevronRight, FiLayout, FiStar, FiMessageSquare, FiTarget, FiImage, FiFileText, FiGrid } from 'react-icons/fi'

interface SiteSection {
  section_type: string
  heading: string
  subheading: string
  content: string
  cta_text: string
  cta_url: string
  layout: string
  items: { title: string; description: string; icon_suggestion: string }[]
}

interface SitePage {
  page_name: string
  slug: string
  sections: SiteSection[]
}

interface SiteData {
  site_name: string
  template_style: string
  pages: SitePage[]
}

interface VisualEditorSectionProps {
  siteData: SiteData | null
  onUpdateSiteData: (data: SiteData) => void
}

const SECTION_TYPES = [
  { type: 'hero', label: 'Hero', icon: <FiLayout className="w-4 h-4" /> },
  { type: 'features', label: 'Features', icon: <FiGrid className="w-4 h-4" /> },
  { type: 'testimonials', label: 'Testimonials', icon: <FiMessageSquare className="w-4 h-4" /> },
  { type: 'cta', label: 'CTA', icon: <FiTarget className="w-4 h-4" /> },
  { type: 'gallery', label: 'Gallery', icon: <FiImage className="w-4 h-4" /> },
  { type: 'content', label: 'Content', icon: <FiFileText className="w-4 h-4" /> },
  { type: 'footer', label: 'Footer', icon: <FiStar className="w-4 h-4" /> },
]

const NEW_SECTION: SiteSection = {
  section_type: 'content',
  heading: 'New Section',
  subheading: '',
  content: 'Add your content here.',
  cta_text: '',
  cta_url: '',
  layout: 'full-width',
  items: [],
}

type PreviewMode = 'desktop' | 'tablet' | 'mobile'

export default function VisualEditorSection({ siteData, onUpdateSiteData }: VisualEditorSectionProps) {
  const [activePageIdx, setActivePageIdx] = useState(0)
  const [selectedSectionIdx, setSelectedSectionIdx] = useState<number | null>(null)
  const [previewMode, setPreviewMode] = useState<PreviewMode>('desktop')
  // editingField reserved for future inline editing
  const [leftOpen, setLeftOpen] = useState(true)
  const [rightOpen, setRightOpen] = useState(true)

  if (!siteData) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <p className="text-muted-foreground text-sm uppercase tracking-widest font-bold">No site data. Generate a site first.</p>
      </div>
    )
  }

  const pages: SitePage[] = Array.isArray(siteData.pages) ? siteData.pages : []
  const activePage = pages[activePageIdx] ?? null
  const sections: SiteSection[] = Array.isArray(activePage?.sections) ? activePage.sections : []
  const selectedSection = selectedSectionIdx !== null ? sections[selectedSectionIdx] ?? null : null

  const updateSection = (sectionIdx: number, field: keyof SiteSection, value: any) => {
    const newPages = pages.map((page, pi) => {
      if (pi !== activePageIdx) return page
      const newSections = (Array.isArray(page.sections) ? page.sections : []).map((sec, si) => {
        if (si !== sectionIdx) return sec
        return { ...sec, [field]: value }
      })
      return { ...page, sections: newSections }
    })
    onUpdateSiteData({ ...siteData, pages: newPages })
  }

  const addSection = (type: string) => {
    if (!activePage) return
    const newSec = { ...NEW_SECTION, section_type: type, heading: `${type.charAt(0).toUpperCase() + type.slice(1)} Section` }
    const newSections = [...sections, newSec]
    const newPages = pages.map((page, pi) => pi === activePageIdx ? { ...page, sections: newSections } : page)
    onUpdateSiteData({ ...siteData, pages: newPages })
    setSelectedSectionIdx(newSections.length - 1)
  }

  const deleteSection = (idx: number) => {
    const newSections = sections.filter((_, i) => i !== idx)
    const newPages = pages.map((page, pi) => pi === activePageIdx ? { ...page, sections: newSections } : page)
    onUpdateSiteData({ ...siteData, pages: newPages })
    if (selectedSectionIdx === idx) setSelectedSectionIdx(null)
    else if (selectedSectionIdx !== null && selectedSectionIdx > idx) setSelectedSectionIdx(selectedSectionIdx - 1)
  }

  const canvasWidth = previewMode === 'mobile' ? 'max-w-sm' : previewMode === 'tablet' ? 'max-w-2xl' : 'max-w-full'

  return (
    <div className="flex-1 flex overflow-hidden">
      {leftOpen && (
        <div className="w-48 border-r-2 border-foreground flex flex-col bg-muted/30">
          <div className="p-3 border-b-2 border-foreground flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest">Components</span>
            <Button variant="ghost" size="sm" onClick={() => setLeftOpen(false)} className="h-6 w-6 p-0"><FiChevronLeft className="w-3 h-3" /></Button>
          </div>
          <ScrollArea className="flex-1 p-2">
            <div className="space-y-1">
              {SECTION_TYPES.map((st) => (
                <button key={st.type} onClick={() => addSection(st.type)} className="w-full flex items-center gap-2 p-2.5 border-2 border-foreground/20 hover:border-foreground text-left transition-colors">
                  {st.icon}
                  <span className="text-xs font-bold uppercase tracking-widest">{st.label}</span>
                  <FiPlus className="w-3 h-3 ml-auto text-muted-foreground" />
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="h-12 border-b-2 border-foreground flex items-center px-3 gap-2 bg-muted/30">
          {!leftOpen && (
            <Button variant="ghost" size="sm" onClick={() => setLeftOpen(true)} className="h-7 w-7 p-0 border-2 border-foreground mr-1"><FiChevronRight className="w-3 h-3" /></Button>
          )}
          <div className="flex gap-1 border-2 border-foreground">
            {pages.map((page, idx) => (
              <button key={idx} onClick={() => { setActivePageIdx(idx); setSelectedSectionIdx(null) }} className={cn("px-3 py-1 text-xs font-bold uppercase tracking-widest transition-colors", idx === activePageIdx ? "bg-foreground text-background" : "hover:bg-foreground/10")}>
                {page?.page_name ?? `Page ${idx + 1}`}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-1 border-2 border-foreground">
            <button onClick={() => setPreviewMode('desktop')} className={cn("p-1.5", previewMode === 'desktop' ? "bg-foreground text-background" : "")}><FiMonitor className="w-4 h-4" /></button>
            <button onClick={() => setPreviewMode('tablet')} className={cn("p-1.5", previewMode === 'tablet' ? "bg-foreground text-background" : "")}><FiTablet className="w-4 h-4" /></button>
            <button onClick={() => setPreviewMode('mobile')} className={cn("p-1.5", previewMode === 'mobile' ? "bg-foreground text-background" : "")}><FiSmartphone className="w-4 h-4" /></button>
          </div>
          {!rightOpen && (
            <Button variant="ghost" size="sm" onClick={() => setRightOpen(true)} className="h-7 w-7 p-0 border-2 border-foreground ml-1"><FiChevronLeft className="w-3 h-3" /></Button>
          )}
        </div>

        <ScrollArea className="flex-1 bg-muted/20 p-4">
          <div className={cn("mx-auto space-y-3", canvasWidth)}>
            {sections.length === 0 && (
              <div className="border-2 border-dashed border-foreground/30 p-12 text-center">
                <p className="text-sm text-muted-foreground uppercase tracking-widest font-bold">No sections yet</p>
                <p className="text-xs text-muted-foreground mt-1">Click a component from the left panel to add one</p>
              </div>
            )}
            {sections.map((sec, idx) => {
              const isSelected = selectedSectionIdx === idx
              const items = Array.isArray(sec?.items) ? sec.items : []
              return (
                <div key={idx} onClick={() => setSelectedSectionIdx(idx)} className={cn("border-2 p-4 cursor-pointer transition-colors relative group", isSelected ? "border-primary" : "border-foreground/20 hover:border-foreground/50")}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <FiMove className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      <Badge variant="outline" className="text-[9px] font-bold uppercase border-foreground">{sec?.section_type ?? 'unknown'}</Badge>
                      <Badge variant="outline" className="text-[9px] uppercase border-foreground/30">{sec?.layout ?? 'full-width'}</Badge>
                    </div>
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); deleteSection(idx) }} className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10">
                      <FiTrash2 className="w-3 h-3" />
                    </Button>
                  </div>
                  <div className="space-y-1">
                    {sec?.heading && <h3 className="font-bold text-lg">{sec.heading}</h3>}
                    {sec?.subheading && <p className="text-sm text-muted-foreground">{sec.subheading}</p>}
                    {sec?.content && <p className="text-sm mt-2">{sec.content}</p>}
                    {items.length > 0 && (
                      <div className={cn("grid gap-2 mt-3", sec?.layout === 'three-column' ? 'grid-cols-3' : sec?.layout === 'two-column' ? 'grid-cols-2' : 'grid-cols-1')}>
                        {items.map((item, ii) => (
                          <div key={ii} className="border-2 border-foreground/10 p-2">
                            <p className="text-xs font-bold">{item?.title ?? ''}</p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">{item?.description ?? ''}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    {sec?.cta_text && (
                      <div className="mt-3">
                        <span className="inline-block bg-primary text-primary-foreground px-4 py-1.5 text-xs font-bold uppercase">{sec.cta_text}</span>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </div>

      {rightOpen && selectedSection && (
        <div className="w-72 border-l-2 border-foreground flex flex-col bg-muted/30">
          <div className="p-3 border-b-2 border-foreground flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest">Properties</span>
            <Button variant="ghost" size="sm" onClick={() => setRightOpen(false)} className="h-6 w-6 p-0"><FiChevronRight className="w-3 h-3" /></Button>
          </div>
          <ScrollArea className="flex-1 p-3">
            <div className="space-y-4">
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest">Section Type</Label>
                <Select value={selectedSection.section_type ?? 'content'} onValueChange={(v) => { if (selectedSectionIdx !== null) updateSection(selectedSectionIdx, 'section_type', v) }}>
                  <SelectTrigger className="mt-1 border-2 border-foreground text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-2 border-foreground">
                    {SECTION_TYPES.map(st => <SelectItem key={st.type} value={st.type} className="text-xs">{st.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest">Heading</Label>
                <Input value={selectedSection.heading ?? ''} onChange={(e) => { if (selectedSectionIdx !== null) updateSection(selectedSectionIdx, 'heading', e.target.value) }} className="mt-1 border-2 border-foreground text-xs" />
              </div>
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest">Subheading</Label>
                <Input value={selectedSection.subheading ?? ''} onChange={(e) => { if (selectedSectionIdx !== null) updateSection(selectedSectionIdx, 'subheading', e.target.value) }} className="mt-1 border-2 border-foreground text-xs" />
              </div>
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest">Content</Label>
                <Textarea value={selectedSection.content ?? ''} onChange={(e) => { if (selectedSectionIdx !== null) updateSection(selectedSectionIdx, 'content', e.target.value) }} rows={4} className="mt-1 border-2 border-foreground text-xs" />
              </div>
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest">Layout</Label>
                <Select value={selectedSection.layout ?? 'full-width'} onValueChange={(v) => { if (selectedSectionIdx !== null) updateSection(selectedSectionIdx, 'layout', v) }}>
                  <SelectTrigger className="mt-1 border-2 border-foreground text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-2 border-foreground">
                    <SelectItem value="full-width" className="text-xs">Full Width</SelectItem>
                    <SelectItem value="two-column" className="text-xs">Two Column</SelectItem>
                    <SelectItem value="three-column" className="text-xs">Three Column</SelectItem>
                    <SelectItem value="centered" className="text-xs">Centered</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Separator className="border-foreground/20" />
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest">CTA Text</Label>
                <Input value={selectedSection.cta_text ?? ''} onChange={(e) => { if (selectedSectionIdx !== null) updateSection(selectedSectionIdx, 'cta_text', e.target.value) }} className="mt-1 border-2 border-foreground text-xs" />
              </div>
              <div>
                <Label className="text-[10px] font-bold uppercase tracking-widest">CTA URL</Label>
                <Input value={selectedSection.cta_url ?? ''} onChange={(e) => { if (selectedSectionIdx !== null) updateSection(selectedSectionIdx, 'cta_url', e.target.value) }} className="mt-1 border-2 border-foreground text-xs" />
              </div>
              <Separator className="border-foreground/20" />
              <div>
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] font-bold uppercase tracking-widest">Items ({Array.isArray(selectedSection.items) ? selectedSection.items.length : 0})</Label>
                  <Button variant="ghost" size="sm" onClick={() => { if (selectedSectionIdx !== null) { const curItems = Array.isArray(selectedSection.items) ? selectedSection.items : []; updateSection(selectedSectionIdx, 'items', [...curItems, { title: 'New Item', description: '', icon_suggestion: '' }]) } }} className="h-6 px-2 text-[10px] uppercase border-2 border-foreground"><FiPlus className="w-3 h-3 mr-1" />Add</Button>
                </div>
                <div className="space-y-2 mt-2">
                  {Array.isArray(selectedSection.items) && selectedSection.items.map((item, ii) => (
                    <div key={ii} className="border-2 border-foreground/20 p-2 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase text-muted-foreground">Item {ii + 1}</span>
                        <Button variant="ghost" size="sm" onClick={() => { if (selectedSectionIdx !== null) { const curItems = Array.isArray(selectedSection.items) ? [...selectedSection.items] : []; curItems.splice(ii, 1); updateSection(selectedSectionIdx, 'items', curItems) } }} className="h-5 w-5 p-0 text-destructive"><FiTrash2 className="w-3 h-3" /></Button>
                      </div>
                      <Input value={item?.title ?? ''} onChange={(e) => { if (selectedSectionIdx !== null) { const curItems = Array.isArray(selectedSection.items) ? [...selectedSection.items] : []; curItems[ii] = { ...curItems[ii], title: e.target.value }; updateSection(selectedSectionIdx, 'items', curItems) } }} placeholder="Title" className="border border-foreground/30 text-xs h-7" />
                      <Input value={item?.description ?? ''} onChange={(e) => { if (selectedSectionIdx !== null) { const curItems = Array.isArray(selectedSection.items) ? [...selectedSection.items] : []; curItems[ii] = { ...curItems[ii], description: e.target.value }; updateSection(selectedSectionIdx, 'items', curItems) } }} placeholder="Description" className="border border-foreground/30 text-xs h-7" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>
        </div>
      )}

      {rightOpen && !selectedSection && (
        <div className="w-72 border-l-2 border-foreground flex flex-col bg-muted/30">
          <div className="p-3 border-b-2 border-foreground flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest">Properties</span>
            <Button variant="ghost" size="sm" onClick={() => setRightOpen(false)} className="h-6 w-6 p-0"><FiChevronRight className="w-3 h-3" /></Button>
          </div>
          <div className="flex-1 flex items-center justify-center p-4">
            <p className="text-xs text-muted-foreground text-center uppercase tracking-widest font-bold">Select a section to edit its properties</p>
          </div>
        </div>
      )}
    </div>
  )
}
