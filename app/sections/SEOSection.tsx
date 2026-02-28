'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { FiSearch, FiZap, FiCheckCircle, FiAlertTriangle, FiAlertCircle, FiGlobe, FiExternalLink } from 'react-icons/fi'

interface PageSEO {
  page_name: string
  slug: string
  meta_title: string
  meta_description: string
  og_title: string
  og_description: string
  og_type: string
  heading_recommendations: string[]
  alt_text_suggestions: string[]
  seo_tips: string[]
  seo_score: number
}

interface SEOData {
  pages_seo: PageSEO[]
  sitemap_structure: { url: string; priority: string; changefreq: string }[]
  overall_tips: string[]
}

interface SEOSectionProps {
  siteData: any
  seoData: SEOData | null
  onUpdateSeoData: (data: SEOData) => void
  onOptimizeSeo: () => void
  isOptimizing: boolean
}

function getScoreColor(score: number): string {
  if (score >= 70) return 'bg-green-600 text-white'
  if (score >= 40) return 'bg-yellow-500 text-black'
  return 'bg-primary text-primary-foreground'
}

function getScoreLabel(score: number): string {
  if (score >= 70) return 'GOOD'
  if (score >= 40) return 'NEEDS WORK'
  return 'POOR'
}

function getScoreIcon(score: number) {
  if (score >= 70) return <FiCheckCircle className="w-4 h-4" />
  if (score >= 40) return <FiAlertTriangle className="w-4 h-4" />
  return <FiAlertCircle className="w-4 h-4" />
}

export default function SEOSection({ siteData, seoData, onUpdateSeoData, onOptimizeSeo, isOptimizing }: SEOSectionProps) {
  const [selectedPageIdx, setSelectedPageIdx] = useState(0)
  const pages = Array.isArray(seoData?.pages_seo) ? seoData.pages_seo : []
  const overallTips = Array.isArray(seoData?.overall_tips) ? seoData.overall_tips : []
  const sitemap = Array.isArray(seoData?.sitemap_structure) ? seoData.sitemap_structure : []
  const selectedPage: PageSEO | null = pages[selectedPageIdx] ?? null

  const updatePageField = (field: keyof PageSEO, value: string) => {
    if (!seoData || !selectedPage) return
    const updated = { ...seoData, pages_seo: seoData.pages_seo.map((p, i) => i === selectedPageIdx ? { ...p, [field]: value } : p) }
    onUpdateSeoData(updated)
  }

  if (!seoData && !isOptimizing) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md text-center space-y-6">
          <div className="w-16 h-16 border-2 border-foreground mx-auto flex items-center justify-center">
            <FiSearch className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-tight">SEO Optimization</h2>
          <p className="text-muted-foreground text-sm">Analyze your site for search engine optimization. AI will generate meta tags, alt text suggestions, and actionable SEO tips.</p>
          <Button onClick={onOptimizeSeo} className="bg-primary text-primary-foreground border-2 border-foreground font-bold uppercase tracking-widest text-xs h-10 px-8 hover:bg-primary/90">
            <FiZap className="w-4 h-4 mr-2" />
            Optimize SEO
          </Button>
        </div>
      </div>
    )
  }

  if (isOptimizing) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 border-2 border-foreground mx-auto flex items-center justify-center">
            <FiSearch className="w-8 h-8 animate-pulse text-primary" />
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-tight">Analyzing SEO</h2>
          <p className="text-muted-foreground text-sm">AI is generating meta tags, scoring pages, and creating optimization recommendations...</p>
          <Progress value={undefined} className="h-1 border border-foreground" />
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <div className="w-2 h-2 bg-primary animate-pulse" />
            <span className="uppercase tracking-widest font-bold">SEO Optimizer Agent Active</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex overflow-hidden">
      <div className="w-72 border-r-2 border-foreground flex flex-col">
        <div className="p-4 border-b-2 border-foreground">
          <h2 className="text-sm font-bold uppercase tracking-widest">Pages</h2>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {pages.map((page, idx) => (
              <button key={idx} onClick={() => setSelectedPageIdx(idx)} className={cn("w-full text-left p-3 border-2 transition-colors flex items-center justify-between", idx === selectedPageIdx ? "border-foreground bg-foreground/5" : "border-transparent hover:border-foreground/30")}>
                <div>
                  <p className="text-sm font-bold uppercase tracking-tight">{page?.page_name ?? 'Untitled'}</p>
                  <p className="text-xs text-muted-foreground">/{page?.slug ?? ''}</p>
                </div>
                <Badge className={cn("text-[10px] font-bold", getScoreColor(page?.seo_score ?? 0))}>
                  {page?.seo_score ?? 0}
                </Badge>
              </button>
            ))}
          </div>
        </ScrollArea>
        <div className="p-3 border-t-2 border-foreground">
          <Button onClick={onOptimizeSeo} disabled={isOptimizing} className="w-full bg-primary text-primary-foreground border-2 border-foreground font-bold uppercase tracking-widest text-[10px] h-9 hover:bg-primary/90">
            <FiZap className="w-3 h-3 mr-1" /> Re-Optimize
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6 max-w-3xl">
          {selectedPage ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold uppercase tracking-tight">{selectedPage.page_name}</h2>
                <div className="flex items-center gap-2">
                  {getScoreIcon(selectedPage.seo_score ?? 0)}
                  <Badge className={cn("font-bold text-xs", getScoreColor(selectedPage.seo_score ?? 0))}>
                    {getScoreLabel(selectedPage.seo_score ?? 0)} ({selectedPage.seo_score ?? 0}/100)
                  </Badge>
                </div>
              </div>

              <Card className="border-2 border-foreground shadow-none">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                    <FiGlobe className="w-3 h-3" /> Google Preview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="border-2 border-foreground/20 p-4 space-y-1">
                    <p className="text-blue-700 text-lg font-medium truncate">{selectedPage.meta_title || 'Page Title'}</p>
                    <p className="text-green-700 text-xs flex items-center gap-1"><FiExternalLink className="w-3 h-3" />example.com/{selectedPage.slug || ''}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{selectedPage.meta_description || 'No description set'}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-foreground shadow-none">
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest">Meta Tags</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center">
                      <Label className="text-xs font-bold uppercase tracking-widest">Meta Title</Label>
                      <span className={cn("text-[10px] font-bold", (selectedPage.meta_title?.length ?? 0) > 60 ? 'text-destructive' : 'text-muted-foreground')}>{selectedPage.meta_title?.length ?? 0}/60</span>
                    </div>
                    <Input value={selectedPage.meta_title ?? ''} onChange={(e) => updatePageField('meta_title', e.target.value)} className="mt-1 border-2 border-foreground" />
                  </div>
                  <div>
                    <div className="flex justify-between items-center">
                      <Label className="text-xs font-bold uppercase tracking-widest">Meta Description</Label>
                      <span className={cn("text-[10px] font-bold", (selectedPage.meta_description?.length ?? 0) > 160 ? 'text-destructive' : 'text-muted-foreground')}>{selectedPage.meta_description?.length ?? 0}/160</span>
                    </div>
                    <Textarea value={selectedPage.meta_description ?? ''} onChange={(e) => updatePageField('meta_description', e.target.value)} rows={3} className="mt-1 border-2 border-foreground" />
                  </div>
                  <Separator className="border-foreground/20" />
                  <div>
                    <Label className="text-xs font-bold uppercase tracking-widest">OG Title</Label>
                    <Input value={selectedPage.og_title ?? ''} onChange={(e) => updatePageField('og_title', e.target.value)} className="mt-1 border-2 border-foreground" />
                  </div>
                  <div>
                    <Label className="text-xs font-bold uppercase tracking-widest">OG Description</Label>
                    <Textarea value={selectedPage.og_description ?? ''} onChange={(e) => updatePageField('og_description', e.target.value)} rows={2} className="mt-1 border-2 border-foreground" />
                  </div>
                  <div>
                    <Label className="text-xs font-bold uppercase tracking-widest">OG Type</Label>
                    <Input value={selectedPage.og_type ?? ''} onChange={(e) => updatePageField('og_type', e.target.value)} className="mt-1 border-2 border-foreground" />
                  </div>
                </CardContent>
              </Card>

              {Array.isArray(selectedPage.heading_recommendations) && selectedPage.heading_recommendations.length > 0 && (
                <Card className="border-2 border-foreground shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest">Heading Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {selectedPage.heading_recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <span className="text-primary font-bold text-xs mt-0.5">{String(i + 1).padStart(2, '0')}</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {Array.isArray(selectedPage.alt_text_suggestions) && selectedPage.alt_text_suggestions.length > 0 && (
                <Card className="border-2 border-foreground shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest">Alt Text Suggestions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {selectedPage.alt_text_suggestions.map((alt, i) => (
                        <li key={i} className="text-sm border-l-2 border-foreground pl-3">{alt}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {Array.isArray(selectedPage.seo_tips) && selectedPage.seo_tips.length > 0 && (
                <Card className="border-2 border-foreground shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest">SEO Tips</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {selectedPage.seo_tips.map((tip, i) => (
                        <div key={i} className="p-3 border-2 border-foreground/20 text-sm flex items-start gap-2">
                          <FiCheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {overallTips.length > 0 && (
                <Card className="border-2 border-primary shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest text-primary">Overall Tips</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {overallTips.map((tip, i) => (
                        <li key={i} className="text-sm flex items-start gap-2">
                          <FiZap className="w-3 h-3 text-primary flex-shrink-0 mt-1" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {sitemap.length > 0 && (
                <Card className="border-2 border-foreground shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest">Sitemap Structure</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1">
                      {sitemap.map((entry, i) => (
                        <div key={i} className="flex items-center justify-between text-sm p-2 border-b border-foreground/10 last:border-0">
                          <span className="font-medium">{entry?.url ?? ''}</span>
                          <div className="flex gap-3 text-xs text-muted-foreground">
                            <span>Priority: {entry?.priority ?? ''}</span>
                            <span>Freq: {entry?.changefreq ?? ''}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-sm uppercase tracking-widest font-bold">Select a page to view SEO details</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
