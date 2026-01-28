"use client"

import { Copy, Check, Download, AlertTriangle, Lightbulb, AlertCircle, Sparkles } from "lucide-react"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { JSX } from "react"

interface OutputPanelProps {
  isLoading?: boolean
  isEmpty?: boolean
  emptyMessage?: string
  streamingText?: string
  rawOutput?: string
}

// 简单的Markdown渲染组件
function MarkdownRenderer({ content }: { content: string }) {
  // 处理粗体 **text**
  const renderLine = (line: string, index: number) => {
    // 处理标题
    if (line.startsWith("### ")) {
      return <h3 key={index} className="mt-4 mb-2 text-base font-semibold text-foreground">{line.slice(4)}</h3>
    }
    if (line.startsWith("## ")) {
      return <h2 key={index} className="mt-4 mb-2 text-lg font-semibold text-foreground">{line.slice(3)}</h2>
    }
    if (line.startsWith("# ")) {
      return <h1 key={index} className="mt-4 mb-2 text-xl font-bold text-foreground">{line.slice(2)}</h1>
    }
    
    // 处理分隔符
    if (line.match(/^[-*_]{3,}$/)) {
      return <hr key={index} className="my-4 border-border" />
    }
    
    // 处理列表项
    if (line.match(/^[-*]\s/)) {
      return (
        <li key={index} className="ml-4 flex items-start gap-2">
          <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
          <span>{renderInlineMarkdown(line.slice(2))}</span>
        </li>
      )
    }
    
    // 处理数字列表
    if (line.match(/^\d+\.\s/)) {
      const match = line.match(/^(\d+)\.\s(.*)/)
      if (match) {
        return (
          <li key={index} className="ml-4 flex items-start gap-2">
            <span className="font-medium text-primary">{match[1]}.</span>
            <span>{renderInlineMarkdown(match[2])}</span>
          </li>
        )
      }
    }
    
    // 空行
    if (line.trim() === "") {
      return <div key={index} className="h-2" />
    }
    
    // 普通段落
    return <p key={index} className="leading-relaxed">{renderInlineMarkdown(line)}</p>
  }
  
  // 处理行内Markdown
  const renderInlineMarkdown = (text: string) => {
    const parts: (string | JSX.Element)[] = []
    let remaining = text
    let keyIndex = 0
    
    while (remaining.length > 0) {
      // 处理代码 `code`
      const codeMatch = remaining.match(/`([^`]+)`/)
      // 处理粗体 **text**
      const boldMatch = remaining.match(/\*\*([^*]+)\*\*/)
      
      const codeIndex = codeMatch?.index ?? Infinity
      const boldIndex = boldMatch?.index ?? Infinity
      
      if (codeIndex === Infinity && boldIndex === Infinity) {
        parts.push(remaining)
        break
      }
      
      if (codeIndex < boldIndex && codeMatch) {
        if (codeIndex > 0) {
          parts.push(remaining.slice(0, codeIndex))
        }
        parts.push(
          <code key={keyIndex++} className="rounded bg-secondary px-1.5 py-0.5 font-mono text-sm text-primary">
            {codeMatch[1]}
          </code>
        )
        remaining = remaining.slice(codeIndex + codeMatch[0].length)
      } else if (boldMatch) {
        if (boldIndex > 0) {
          parts.push(remaining.slice(0, boldIndex))
        }
        parts.push(
          <strong key={keyIndex++} className="font-semibold text-foreground">
            {boldMatch[1]}
          </strong>
        )
        remaining = remaining.slice(boldIndex + boldMatch[0].length)
      }
    }
    
    return parts.length > 0 ? parts : text
  }
  
  const lines = content.split("\n")
  
  return (
    <div className="space-y-1 text-sm text-foreground/90">
      {lines.map((line, index) => renderLine(line, index))}
    </div>
  )
}

export function OutputPanel({
  isLoading = false,
  isEmpty = false,
  emptyMessage = "运行工具查看结果",
  streamingText = "",
  rawOutput,
}: OutputPanelProps) {
  const [copied, setCopied] = useState(false)
  const outputRef = useRef<HTMLDivElement>(null)
  
  // 自动滚动到底部
  useEffect(() => {
    if (outputRef.current && (isLoading || streamingText)) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight
    }
  }, [streamingText, isLoading])

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleExport = () => {
    const content = rawOutput || streamingText
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "output.txt"
    a.click()
    URL.revokeObjectURL(url)
  }
  
  const displayText = rawOutput || streamingText

  if (isEmpty && !isLoading && !displayText) {
    return (
      <div className="flex h-full min-h-[400px] flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-gradient-to-br from-secondary/30 to-secondary/10 p-6 text-center">
        <div className="rounded-full bg-gradient-to-br from-primary/20 to-accent/20 p-4">
          <Sparkles className="h-8 w-8 text-primary" />
        </div>
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-[400px] flex-col rounded-xl border border-border bg-card shadow-sm">
      {/* 头部工具栏 */}
      <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-secondary/50 to-secondary/30 px-4 py-2">
        <div className="flex items-center gap-2">
          {isLoading && <Spinner className="h-4 w-4 text-primary" />}
          <h3 className="text-sm font-medium text-foreground">
            {isLoading ? "AI 正在分析中..." : "分析结果"}
          </h3>
        </div>
        {displayText && (
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleCopy(displayText)}
              className="h-7 px-2 text-xs"
            >
              {copied ? <Check className="mr-1 h-3 w-3" /> : <Copy className="mr-1 h-3 w-3" />}
              {copied ? "已复制" : "复制"}
            </Button>
            <Button variant="ghost" size="sm" onClick={handleExport} className="h-7 px-2 text-xs">
              <Download className="mr-1 h-3 w-3" />
              导出
            </Button>
          </div>
        )}
      </div>

      {/* 内容区域 - 固定高度，可滚动 */}
      <div 
        ref={outputRef}
        className="flex-1 overflow-y-auto p-4"
        style={{ maxHeight: "400px" }}
      >
        {displayText ? (
          <MarkdownRenderer content={displayText} />
        ) : isLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Spinner className="h-4 w-4" />
            <span className="text-sm">正在连接 AI 服务...</span>
          </div>
        ) : null}
        
        {/* 打字光标效果 */}
        {isLoading && displayText && (
          <span className="inline-block h-4 w-0.5 animate-pulse bg-primary ml-0.5" />
        )}
      </div>
    </div>
  )
}
