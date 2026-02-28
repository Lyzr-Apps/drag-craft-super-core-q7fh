'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { FiZap, FiArrowLeft } from 'react-icons/fi'
import { HiOutlineTemplate } from 'react-icons/hi'

interface ProjectSetupSectionProps {
  onGenerateSite: (formData: SetupFormData) => void
  isGenerating: boolean
  onBack: () => void
}

export interface SetupFormData {
  businessName: string
  industry: string
  description: string
  selectedPages: string[]
  templateStyle: string
}

const INDUSTRIES = ['Technology', 'Healthcare', 'Restaurant', 'Retail', 'Education', 'Creative', 'Professional Services', 'Other']

const PAGE_OPTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
  { id: 'blog', label: 'Blog' },
  { id: 'portfolio', label: 'Portfolio' },
]

const TEMPLATE_STYLES = [
  { id: 'Modern', description: 'Clean lines, whitespace, contemporary feel' },
  { id: 'Classic', description: 'Timeless typography, elegant structure' },
  { id: 'Bold', description: 'High contrast, strong visual impact' },
  { id: 'Minimal', description: 'Essential elements, maximum simplicity' },
]

export default function ProjectSetupSection({ onGenerateSite, isGenerating, onBack }: ProjectSetupSectionProps) {
  const [businessName, setBusinessName] = useState('')
  const [industry, setIndustry] = useState('')
  const [description, setDescription] = useState('')
  const [selectedPages, setSelectedPages] = useState<string[]>(['home'])
  const [templateStyle, setTemplateStyle] = useState('Modern')

  const togglePage = (pageId: string) => {
    if (pageId === 'home') return
    setSelectedPages(prev => prev.includes(pageId) ? prev.filter(p => p !== pageId) : [...prev, pageId])
  }

  const canSubmit = businessName.trim() && industry && description.trim() && selectedPages.length > 0 && !isGenerating

  const handleSubmit = () => {
    if (!canSubmit) return
    onGenerateSite({ businessName, industry, description, selectedPages, templateStyle })
  }

  if (isGenerating) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 border-2 border-foreground mx-auto flex items-center justify-center">
            <FiZap className="w-8 h-8 animate-pulse text-primary" />
          </div>
          <h2 className="text-2xl font-bold uppercase tracking-tight">Building Your Site</h2>
          <p className="text-muted-foreground text-sm">AI is generating pages, sections, and content based on your specifications...</p>
          <Progress value={undefined} className="h-1 border border-foreground" />
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <div className="w-2 h-2 bg-primary animate-pulse" />
            <span className="uppercase tracking-widest font-bold">Site Generator Agent Active</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack} className="border-2 border-foreground h-10 w-10 p-0">
            <FiArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold uppercase tracking-tight">New Project</h1>
            <p className="text-muted-foreground text-sm">Configure your website and let AI build it</p>
          </div>
        </div>

        <Card className="border-2 border-foreground shadow-none">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-widest">01 / Business Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="biz-name" className="text-xs font-bold uppercase tracking-widest">Business Name *</Label>
              <Input id="biz-name" placeholder="e.g. Acme Corp" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="mt-1 border-2 border-foreground" />
            </div>
            <div>
              <Label htmlFor="biz-industry" className="text-xs font-bold uppercase tracking-widest">Industry *</Label>
              <Select value={industry} onValueChange={setIndustry}>
                <SelectTrigger className="mt-1 border-2 border-foreground">
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent className="border-2 border-foreground">
                  {INDUSTRIES.map(ind => (
                    <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="biz-desc" className="text-xs font-bold uppercase tracking-widest">Description *</Label>
              <Textarea id="biz-desc" placeholder="Describe your business, target audience, and key offerings..." value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="mt-1 border-2 border-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-foreground shadow-none">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-widest">02 / Pages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {PAGE_OPTIONS.map(page => (
                <label key={page.id} className={cn("flex items-center gap-3 p-3 border-2 cursor-pointer transition-colors", selectedPages.includes(page.id) ? "border-foreground bg-foreground/5" : "border-foreground/20 hover:border-foreground/50", page.id === 'home' && "opacity-80 cursor-default")}>
                  <Checkbox checked={selectedPages.includes(page.id)} onCheckedChange={() => togglePage(page.id)} disabled={page.id === 'home'} className="border-2 border-foreground" />
                  <span className="text-sm font-bold uppercase tracking-widest">{page.label}</span>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-foreground shadow-none">
          <CardHeader>
            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <HiOutlineTemplate className="w-4 h-4" />
              03 / Template Style
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {TEMPLATE_STYLES.map(style => (
                <button key={style.id} onClick={() => setTemplateStyle(style.id)} className={cn("p-4 border-2 text-left transition-colors", templateStyle === style.id ? "border-primary bg-primary/5" : "border-foreground/20 hover:border-foreground")}>
                  <p className="font-bold uppercase text-sm tracking-widest">{style.id}</p>
                  <p className="text-xs text-muted-foreground mt-1">{style.description}</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Button onClick={handleSubmit} disabled={!canSubmit} className="w-full bg-primary text-primary-foreground border-2 border-foreground font-bold uppercase tracking-widest text-sm h-12 hover:bg-primary/90">
          <FiZap className="w-4 h-4 mr-2" />
          Generate Site
        </Button>
      </div>
    </div>
  )
}
