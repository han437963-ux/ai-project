"use client"

import { useState, type ReactNode } from "react"
import { ChevronDown, ChevronUp, Info, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

interface ToolLayoutProps {
  title: string
  description: string
  inputPanel: ReactNode
  outputPanel: ReactNode
  howItWorks: string
  disclaimer?: string
  advancedSettings?: ReactNode
}

export function ToolLayout({
  title,
  description,
  inputPanel,
  outputPanel,
  howItWorks,
  disclaimer = "AI 生成的结果可能不准确，请务必验证重要信息。",
  advancedSettings,
}: ToolLayoutProps) {
  const [advancedOpen, setAdvancedOpen] = useState(false)

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-gradient-to-br from-background via-background to-secondary/20">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 shadow-lg">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>

        {/* Main content */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Input Panel */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              {inputPanel}
            </div>

            {advancedSettings && (
              <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="w-full justify-between">
                    <span>高级设置</span>
                    {advancedOpen ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="mt-2 rounded-2xl border border-border bg-card p-5 shadow-sm">
                    {advancedSettings}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}
          </div>

          {/* Output Panel */}
          <div className="min-h-[500px]">
            {outputPanel}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 space-y-4">
          <div className="rounded-2xl border border-border bg-gradient-to-r from-secondary/50 to-secondary/30 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <Info className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">工具原理</h3>
                <p className="mt-1 text-sm text-muted-foreground">{howItWorks}</p>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground">{disclaimer}</p>
        </div>
      </div>
    </div>
  )
}
