"use client"

import { useState } from "react"
import { Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ToolLayout } from "@/components/tool-layout"
import { OutputPanel } from "@/components/output-panel"
import { callAIStream, isAIConfigured } from "@/lib/ai-service"
import { consumeCredit, hasCredits } from "@/lib/credits"

const SYSTEM_PROMPT = `你是一个错误日志分析专家。分析提供的日志并帮助调试问题。

请按以下格式组织回复：

## 根本原因
识别主要的错误或问题

## 错误链
展示错误是如何级联的（如适用）

## 调试顺序
建议先修复哪些问题以及修复顺序

## 潜在修复方案
为每个问题提供可操作的建议

## 预防建议
如何防止将来出现类似问题

请具体且可操作。尽可能引用行号或时间戳。使用中文回答。`

export default function ErrorLogAnalyzerPage() {
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [streamingText, setStreamingText] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!input.trim()) {
      setError("请输入要分析的日志内容")
      return
    }

    if (!isAIConfigured()) {
      setError("请先在设置中配置您的 API 密钥。")
      return
    }

    if (!hasCredits()) {
      setError("积分不足，请充值后继续使用。")
      return
    }

    setError(null)
    setIsLoading(true)
    setStreamingText("")

    try {
      const used = consumeCredit()
      if (!used) {
        setError("扣费失败，请重试。")
        setIsLoading(false)
        return
      }

      await callAIStream(
        SYSTEM_PROMPT,
        input,
        (chunk, fullText) => {
          setStreamingText(fullText)
        },
        (fullText) => {
          setStreamingText(fullText)
          setIsLoading(false)
        },
        (err) => {
          setError(err.message)
          setIsLoading(false)
        }
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "发生错误")
      setIsLoading(false)
    }
  }

  const inputPanel = (
    <div className="flex h-full flex-col gap-4">
      <div className="flex flex-col gap-2 flex-1">
        <Label htmlFor="log-input" className="text-sm font-medium">错误日志</Label>
        <div className="relative flex-1 min-h-[400px]">
          <textarea
            id="log-input"
            placeholder="在此粘贴您的错误日志...

示例：
2024-01-15 10:23:45 ERROR [app] 数据库连接被拒绝
2024-01-15 10:23:46 ERROR [app] 获取用户数据失败
2024-01-15 10:23:46 FATAL [app] 应用程序崩溃"
            className="absolute inset-0 w-full h-full resize-none rounded-xl border border-input bg-background px-4 py-3 font-mono text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
      </div>
      
      {error && (
        <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Button 
        onClick={handleAnalyze} 
        disabled={isLoading} 
        className="w-full h-11 text-base font-medium bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 shadow-md"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            AI 分析中...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            分析日志
          </>
        )}
      </Button>
    </div>
  )

  const outputPanel = (
    <OutputPanel
      isLoading={isLoading}
      isEmpty={!streamingText}
      emptyMessage="粘贴错误日志并点击分析以获取调试帮助"
      streamingText={streamingText}
      rawOutput={streamingText}
    />
  )

  return (
    <ToolLayout
      title="错误日志分析器"
      description="从日志中提取根本原因，识别级联错误并建议调试顺序。"
      inputPanel={inputPanel}
      outputPanel={outputPanel}
      howItWorks="此工具使用 AI 分析错误日志，识别根本原因，追踪错误链，并按优先级提供可操作的调试建议。"
    />
  )
}
