"use client"

import { useState } from "react"
import { Loader2, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { ToolLayout } from "@/components/tool-layout"
import { OutputPanel } from "@/components/output-panel"
import { callAIStream, isAIConfigured } from "@/lib/ai-service"
import { consumeCredit, hasCredits } from "@/lib/credits"

const SYSTEM_PROMPT = `你是一个语义差异分析专家。比较两段文本或代码，解释发生了什么变化以及为什么重要。

请按以下格式组织回复：

## 变更摘要
高层次总结发生了什么变化

## 详细变更
列出每个重要变更并解释

## 风险评估
突出显示任何有风险或可能造成破坏的变更

## 影响分析
这些变更可能影响什么

专注于语义含义，而不仅仅是字符级别的差异。尽可能解释变更背后的"原因"。使用中文回答。`

export default function SemanticDiffPage() {
  const [original, setOriginal] = useState("")
  const [modified, setModified] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [streamingText, setStreamingText] = useState("")
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!original.trim() || !modified.trim()) {
      setError("请输入原始文本和修改后的文本")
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

      const userMessage = `原始文本:\n\`\`\`\n${original}\n\`\`\`\n\n修改后文本:\n\`\`\`\n${modified}\n\`\`\``
      
      await callAIStream(
        SYSTEM_PROMPT,
        userMessage,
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
      <div className="flex flex-col gap-2">
        <Label htmlFor="original" className="text-sm font-medium">原始文本</Label>
        <div className="relative h-[180px]">
          <textarea
            id="original"
            placeholder="在此粘贴原始文本或代码..."
            className="absolute inset-0 w-full h-full resize-none rounded-xl border border-input bg-background px-4 py-3 font-mono text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            value={original}
            onChange={(e) => setOriginal(e.target.value)}
          />
        </div>
      </div>
      
      <div className="flex flex-col gap-2">
        <Label htmlFor="modified" className="text-sm font-medium">修改后文本</Label>
        <div className="relative h-[180px]">
          <textarea
            id="modified"
            placeholder="在此粘贴修改后的文本或代码..."
            className="absolute inset-0 w-full h-full resize-none rounded-xl border border-input bg-background px-4 py-3 font-mono text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            value={modified}
            onChange={(e) => setModified(e.target.value)}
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
            AI 对比中...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-5 w-5" />
            对比变更
          </>
        )}
      </Button>
    </div>
  )

  const outputPanel = (
    <OutputPanel
      isLoading={isLoading}
      isEmpty={!streamingText}
      emptyMessage="输入原始文本和修改后文本以查看语义差异"
      streamingText={streamingText}
      rawOutput={streamingText}
    />
  )

  return (
    <ToolLayout
      title="语义差异对比"
      description="解释两段文本之间的变化及其重要性，突出风险区域。"
      inputPanel={inputPanel}
      outputPanel={outputPanel}
      howItWorks="此工具使用 AI 对两段文本或代码进行语义比较，不仅解释发生了什么变化，还解释变化的原因以及可能带来的风险。"
    />
  )
}
