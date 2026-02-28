'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'
import { FiDownload, FiFile, FiFolder, FiChevronDown, FiCheckCircle, FiPackage, FiLayers, FiFileText, FiCode, FiZap } from 'react-icons/fi'

interface ExportSectionProps {
  siteData: any
  seoData: any
  onExport: () => void
  isExporting: boolean
  exportResult: any
  artifactFiles: any[]
}

export default function ExportSection({ siteData, seoData, onExport, isExporting, exportResult, artifactFiles }: ExportSectionProps) {
  const [expandedFiles, setExpandedFiles] = useState<Set<number>>(new Set())

  const siteName = siteData?.site_name ?? 'Untitled Site'
  const templateStyle = siteData?.template_style ?? 'Unknown'
  const pages = Array.isArray(siteData?.pages) ? siteData.pages : []
  const totalSections = pages.reduce((acc: number, p: any) => acc + (Array.isArray(p?.sections) ? p.sections.length : 0), 0)

  const seoPages = Array.isArray(seoData?.pages_seo) ? seoData.pages_seo : []
  const avgScore = seoPages.length > 0 ? Math.round(seoPages.reduce((acc: number, p: any) => acc + (p?.seo_score ?? 0), 0) / seoPages.length) : 0

  const fileTree = Array.isArray(exportResult?.file_tree) ? exportResult.file_tree : []
  const files = Array.isArray(exportResult?.files) ? exportResult.files : []
  const buildSummary = exportResult?.build_summary ?? ''
  const totalFiles = exportResult?.total_files ?? 0
  const totalPages = exportResult?.total_pages ?? 0
  const downloadableFiles = Array.isArray(artifactFiles) ? artifactFiles : []

  const toggleFileExpand = (idx: number) => {
    setExpandedFiles(prev => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  if (isExporting) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 border-2 border-foreground mx-auto flex items-center justify-center">
            <FiPackage className="w-8 h-8 animate-pulse text-primary" />
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-tight">Compiling Your Site</h2>
          <p className="text-muted-foreground text-sm">Generating HTML, CSS, and asset files for deployment...</p>
          <Progress value={undefined} className="h-1 border border-foreground" />
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <div className="w-2 h-2 bg-primary animate-pulse" />
            <span className="uppercase tracking-widest font-bold">Site Export Agent Active</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold uppercase tracking-tight">Export Site</h1>

        <Card className="border-2 border-foreground shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-widest">Site Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="border-2 border-foreground/20 p-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Site Name</p>
                <p className="text-sm font-bold mt-1 truncate">{siteName}</p>
              </div>
              <div className="border-2 border-foreground/20 p-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Pages</p>
                <p className="text-sm font-bold mt-1 flex items-center gap-1"><FiFileText className="w-3 h-3" />{pages.length}</p>
              </div>
              <div className="border-2 border-foreground/20 p-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Sections</p>
                <p className="text-sm font-bold mt-1 flex items-center gap-1"><FiLayers className="w-3 h-3" />{totalSections}</p>
              </div>
              <div className="border-2 border-foreground/20 p-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Style</p>
                <p className="text-sm font-bold mt-1">{templateStyle}</p>
              </div>
            </div>
            {seoPages.length > 0 && (
              <div className="mt-4 p-3 border-2 border-foreground/20 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">SEO Readiness</p>
                  <p className="text-sm font-bold mt-1">Average Score: {avgScore}/100</p>
                </div>
                <Badge className={cn("font-bold text-xs", avgScore >= 70 ? 'bg-green-600 text-white' : avgScore >= 40 ? 'bg-yellow-500 text-black' : 'bg-primary text-primary-foreground')}>
                  {avgScore >= 70 ? 'READY' : avgScore >= 40 ? 'FAIR' : 'NEEDS WORK'}
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {!exportResult && (
          <Button onClick={onExport} className="w-full bg-primary text-primary-foreground border-2 border-foreground font-bold uppercase tracking-widest text-sm h-12 hover:bg-primary/90">
            <FiZap className="w-4 h-4 mr-2" />
            Export Site
          </Button>
        )}

        {exportResult && (
          <>
            <div className="border-2 border-green-600 p-4 flex items-center gap-3">
              <FiCheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
              <div>
                <p className="font-bold uppercase tracking-tight">Your Site Is Ready</p>
                <p className="text-sm text-muted-foreground">{totalFiles} files generated across {totalPages} pages</p>
              </div>
            </div>

            {buildSummary && (
              <Card className="border-2 border-foreground shadow-none">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest">Build Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm whitespace-pre-wrap">{buildSummary}</p>
                </CardContent>
              </Card>
            )}

            {downloadableFiles.length > 0 && (
              <Card className="border-2 border-primary shadow-none">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2">
                    <FiDownload className="w-3 h-3" /> Download Files
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {downloadableFiles.map((file, i) => (
                    <a key={i} href={file?.file_url ?? '#'} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 border-2 border-foreground hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-2">
                        <FiFile className="w-4 h-4" />
                        <span className="text-sm font-bold">{file?.name ?? `file-${i + 1}`}</span>
                      </div>
                      <Badge variant="outline" className="text-[10px] uppercase border-foreground">{file?.format_type ?? 'file'}</Badge>
                    </a>
                  ))}
                </CardContent>
              </Card>
            )}

            {fileTree.length > 0 && (
              <Card className="border-2 border-foreground shadow-none">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                    <FiFolder className="w-3 h-3" /> File Tree
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    {fileTree.map((item: any, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-sm p-1.5">
                        {item?.type === 'directory' ? <FiFolder className="w-4 h-4 text-muted-foreground" /> : <FiFile className="w-4 h-4 text-muted-foreground" />}
                        <span className="font-medium">{item?.path ?? ''}</span>
                        {item?.description && <span className="text-xs text-muted-foreground ml-auto">{item.description}</span>}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {files.length > 0 && (
              <Card className="border-2 border-foreground shadow-none">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                    <FiCode className="w-3 h-3" /> Generated Code
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {files.map((file: any, i: number) => (
                    <Collapsible key={i} open={expandedFiles.has(i)} onOpenChange={() => toggleFileExpand(i)}>
                      <CollapsibleTrigger asChild>
                        <button className="w-full flex items-center justify-between p-3 border-2 border-foreground/20 hover:border-foreground transition-colors text-left">
                          <div className="flex items-center gap-2">
                            <FiFile className="w-3 h-3" />
                            <span className="text-sm font-bold">{file?.filename ?? `file-${i}`}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[10px] uppercase border-foreground">{file?.language ?? ''}</Badge>
                            <FiChevronDown className={cn("w-4 h-4 transition-transform", expandedFiles.has(i) && "rotate-180")} />
                          </div>
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <ScrollArea className="max-h-80 border-2 border-foreground/20 border-t-0">
                          <pre className="p-4 text-xs font-mono bg-muted overflow-x-auto whitespace-pre">{file?.content ?? ''}</pre>
                        </ScrollArea>
                      </CollapsibleContent>
                    </Collapsible>
                  ))}
                </CardContent>
              </Card>
            )}

            <Button onClick={onExport} variant="outline" className="w-full border-2 border-foreground font-bold uppercase tracking-widest text-xs h-10">
              <FiZap className="w-3 h-3 mr-2" /> Re-Export
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
