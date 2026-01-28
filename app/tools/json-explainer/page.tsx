"use client"

import { useState, useRef } from "react"
import { Play, Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ToolLayout } from "@/components/tool-layout"
import { OutputPanel } from "@/components/output-panel"
import { callAIStream, isAIConfigured } from "@/lib/ai-service"
import { consumeCredit, hasCredits } from "@/lib/credits"

const SYSTEM_PROMPT = `你是一个 JSON 结构分析专家。给定一个 JSON 输入，请用清晰易懂的语言解释其结构。

对于每个字段，请解释：
1. 该字段可能代表什么
2. 其数据类型
3. 是否为 ID、枚举、可空字段或具有特殊意义
4. 字段之间的模式或关系

请按以下格式组织回复：

## 结构概述
简要说明这个 JSON 代表什么

## 字段分析
详细分析每个字段

## 检测到的模式
ID、枚举、时间戳、可空字段等

## 建议
任何改进建议或潜在问题

请简洁但全面。使用中文回答。`

export default function JsonExplainerPage() {
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [streamingText, setStreamingText] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!input.trim()) {
      setError("请输入要分析的 JSON")
      return
    }

    // Validate JSON
    try {
      JSON.parse(input)
    } catch {
      setError("无效的 JSON，请检查您的输入。")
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
        <Label htmlFor="json-input" className="text-sm font-medium">JSON 输入</Label>
        <div className="relative flex-1 min-h-[400px]">
          <textarea
            id="json-input"
            placeholder='{"user": {"id": 123, "name": "张三", "email": null}}'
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
            开始分析
          </>
        )}
      </Button>
    </div>
  )

  const outputPanel = (
    <OutputPanel
      isLoading={isLoading}
      isEmpty={!streamingText}
      emptyMessage="粘贴 JSON 并点击分析查看结果"
      streamingText={streamingText}
      rawOutput={streamingText}
    />
  )

  return (
    <ToolLayout
      title="JSON 结构解析器"
      description="用人类语言解释 JSON 字段，识别 ID、枚举和可空字段。"
      inputPanel={inputPanel}
      outputPanel={outputPanel}
      howItWorks="此工具使用 AI 分析 JSON 结构，为每个字段提供人类可读的解释，包括数据类型、模式和潜在问题。"
    />
  )
}
