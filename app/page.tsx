"use client"

import { useState, useMemo } from "react"
import { Search, Sparkles, Zap, Shield } from "lucide-react"
import { Input } from "@/components/ui/input"
import { ToolCard } from "@/components/tool-card"
import { tools, categories, searchTools, type ToolCategory } from "@/lib/tools"

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("")

  const filteredTools = useMemo(() => {
    if (!searchQuery.trim()) return tools
    return searchTools(searchQuery)
  }, [searchQuery])

  const toolsByCategory = useMemo(() => {
    const grouped: Record<ToolCategory, typeof tools> = {
      "ai-utilities": [],
      "developer-tools": [],
      "text-analysis": [],
    }

    for (const tool of filteredTools) {
      grouped[tool.category].push(tool)
    }

    return grouped
  }, [filteredTools])

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-primary/5 via-background to-accent/5">
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
        </div>
        
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
              <Sparkles className="h-4 w-4" />
              智能 AI 驱动工具
            </div>
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              AI 工具箱
            </h1>
            <p className="mt-4 text-pretty text-lg text-muted-foreground">
              为实际工作打造的 AI 工具集，包含开发者工具、文本分析等。
            </p>

            {/* Features */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                  <Zap className="h-4 w-4 text-primary" />
                </div>
                <span>实时流式输出</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10">
                  <Shield className="h-4 w-4 text-accent" />
                </div>
                <span>安全可靠</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-3/10">
                  <Sparkles className="h-4 w-4 text-chart-3" />
                </div>
                <span>使用自己的 API</span>
              </div>
            </div>

            {/* Search */}
            <div className="relative mx-auto mt-10 max-w-lg">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="按名称、描述或标签搜索工具..."
                className="h-12 rounded-xl border-2 border-border bg-background pl-12 text-base shadow-sm transition-all focus:border-primary focus:ring-4 focus:ring-primary/10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        {filteredTools.length === 0 ? (
          <div className="py-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-lg text-muted-foreground">未找到匹配的工具</p>
            <p className="mt-2 text-sm text-muted-foreground">试试其他关键词</p>
          </div>
        ) : (
          <div className="space-y-12">
            {(Object.keys(categories) as ToolCategory[]).map((categoryKey) => {
              const categoryTools = toolsByCategory[categoryKey]
              if (categoryTools.length === 0) return null

              const category = categories[categoryKey]

              return (
                <div key={categoryKey}>
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/20">
                      <Sparkles className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-xl font-semibold text-foreground">{category.name}</h2>
                      <p className="text-sm text-muted-foreground">{category.description}</p>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {categoryTools.map((tool) => (
                      <ToolCard key={tool.id} tool={tool} />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-gradient-to-b from-background to-secondary/20">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <span className="text-sm font-bold text-primary-foreground">AI</span>
              </div>
              <span className="text-sm text-muted-foreground">AI 工具箱 - 使用您自己的 API 密钥</span>
            </div>
            <p className="text-sm text-muted-foreground">
              结果由 AI 生成，请自行验证准确性。
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
