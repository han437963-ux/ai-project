"use client"

import Link from "next/link"
import { Braces, GitCompare, Terminal, Clock, ScanText, ArrowRight } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { Tool } from "@/lib/tools"

const iconMap: Record<string, LucideIcon> = {
  braces: Braces,
  "git-compare": GitCompare,
  terminal: Terminal,
  clock: Clock,
  "scan-text": ScanText,
}

interface ToolCardProps {
  tool: Tool
}

export function ToolCard({ tool }: ToolCardProps) {
  const Icon = iconMap[tool.icon] || Braces

  return (
    <Link href={tool.href}>
      <Card className="group relative h-full overflow-hidden border-2 transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
        {/* Gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        
        <CardHeader className="relative pb-2">
          <div className="flex items-start justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 text-primary shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:from-primary group-hover:to-primary/80 group-hover:text-primary-foreground group-hover:shadow-md">
              <Icon className="h-6 w-6" />
            </div>
            <div className="flex flex-wrap gap-1">
              {tool.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant={tag === "AI" ? "default" : "secondary"}
                  className={`text-xs ${tag === "AI" ? "bg-gradient-to-r from-primary to-primary/80" : ""}`}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
          <CardTitle className="mt-4 text-lg font-semibold text-foreground">{tool.name}</CardTitle>
        </CardHeader>
        <CardContent className="relative">
          <CardDescription className="line-clamp-2 text-muted-foreground">{tool.description}</CardDescription>
          
          {/* Arrow indicator */}
          <div className="mt-4 flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span>立即使用</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
