"use client"

import { useState } from "react"
import { Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ToolLayout } from "@/components/tool-layout"
import { OutputPanel } from "@/components/output-panel"
import { callAIStream, isAIConfigured } from "@/lib/ai-service"
import { consumeCredit, hasCredits } from "@/lib/credits"

const SYSTEM_PROMPT = `你是一个文本清晰度分析专家。分析给定文本中模糊、歧义或不可执行的语言。

请按以下格式组织回复：

## 模糊语言
缺乏具体性的词语和短语（如"尽快"、"可能"、"一些"、"各种"）

## 被动语态问题
隐藏责任主体或不清楚谁做什么的句子

## 歧义指令
可以有多种理解方式的陈述

## 不可执行项
未明确定义的任务或请求

## 改进建议
对发现的问题提供更清晰的替代方案

请按清晰的分节格式回复，包含具体示例和建议。使用中文回答。`

export default function TextScannerPage() {
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [streamingText, setStreamingText] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!input.trim()) {
      setError("请输入要分析的文本")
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
        <Label htmlFor="text-input" className="text-sm font-medium">待分析文本</Label>
        <div className="relative flex-1 min-h-[400px]">
          <textarea
            id="text-input"
            placeholder="在此输入您的文本，可以是：
- 任务描述
- 邮件草稿
- 会议记录
- 项目需求
- 文档内容"
            className="absolute inset-0 w-full h-full resize-none rounded-xl border border-input bg-background px-4 py-3 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {input.length} 字符 | 约 {Math.ceil(input.split(/\s+/).filter(Boolean).length)} 词
        </p>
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
            AI 扫描中...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            扫描文本
          </>
        )}
      </Button>
    </div>
  )

  const outputPanel = (
    <OutputPanel
      isLoading={isLoading}
      isEmpty={!streamingText}
      emptyMessage="输入文本并点击扫描以检测模糊或不可执行的语言"
      streamingText={streamingText}
      rawOutput={streamingText}
    />
  )

  return (
    <ToolLayout
      title="文本可执行性扫描器"
      description="检测模糊、不可执行的语言，并建议更清晰的替代方案。"
      inputPanel={inputPanel}
      outputPanel={outputPanel}
      howItWorks="此工具使用 AI 识别文本中的模糊语言、被动语态、歧义指令和不可执行的内容，然后建议更清晰的替代方案。"
    />
  )
}
