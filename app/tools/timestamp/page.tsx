"use client"

import { useState, useEffect } from "react"
import { Copy, Check, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToolLayout } from "@/components/tool-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const TIMEZONES = [
  { value: "UTC", label: "协调世界时 (UTC)" },
  { value: "Asia/Shanghai", label: "北京时间 (CST)" },
  { value: "Asia/Tokyo", label: "东京 (JST)" },
  { value: "Asia/Singapore", label: "新加坡 (SGT)" },
  { value: "America/New_York", label: "纽约 (ET)" },
  { value: "America/Los_Angeles", label: "洛杉矶 (PT)" },
  { value: "Europe/London", label: "伦敦 (GMT/BST)" },
  { value: "Europe/Paris", label: "巴黎 (CET/CEST)" },
  { value: "Europe/Berlin", label: "柏林 (CET/CEST)" },
  { value: "America/Chicago", label: "芝加哥 (CT)" },
  { value: "America/Denver", label: "丹佛 (MT)" },
  { value: "Australia/Sydney", label: "悉尼 (AEST/AEDT)" },
]

function formatDate(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date)
}

function getRelativeTime(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffSeconds = Math.floor(diffMs / 1000)
  const diffMinutes = Math.floor(diffSeconds / 60)
  const diffHours = Math.floor(diffMinutes / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSeconds < 0) {
    const absDays = Math.abs(diffDays)
    const absHours = Math.abs(diffHours) % 24
    if (absDays > 0) return `${absDays} 天后`
    if (absHours > 0) return `${absHours} 小时后`
    return "将来"
  }

  if (diffDays > 0) return `${diffDays} 天前`
  if (diffHours > 0) return `${diffHours} 小时前`
  if (diffMinutes > 0) return `${diffMinutes} 分钟前`
  return "刚刚"
}

export default function TimestampPage() {
  const [unixInput, setUnixInput] = useState("")
  const [humanInput, setHumanInput] = useState("")
  const [selectedTimezone, setSelectedTimezone] = useState("UTC")
  const [currentTime, setCurrentTime] = useState(new Date())
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const handleCopy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 2000)
  }

  // Parse Unix timestamp
  const parsedFromUnix = (() => {
    if (!unixInput.trim()) return null
    const num = Number(unixInput)
    if (Number.isNaN(num)) return null
    // Detect if it's seconds or milliseconds
    const timestamp = num > 1e12 ? num : num * 1000
    return new Date(timestamp)
  })()

  // Parse human-readable date
  const parsedFromHuman = (() => {
    if (!humanInput.trim()) return null
    const date = new Date(humanInput)
    if (Number.isNaN(date.getTime())) return null
    return date
  })()

  const CopyButton = ({ text, id }: { text: string; id: string }) => (
    <Button
      variant="ghost"
      size="icon"
      className="h-6 w-6 shrink-0"
      onClick={() => handleCopy(text, id)}
    >
      {copied === id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
    </Button>
  )

  const inputPanel = (
    <div className="flex flex-col gap-6">
      {/* Current Time */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">当前时间</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => setCurrentTime(new Date())}
            >
              <RefreshCw className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Unix 时间戳（秒）</span>
            <div className="flex items-center gap-1">
              <code className="font-mono text-sm">{Math.floor(currentTime.getTime() / 1000)}</code>
              <CopyButton text={String(Math.floor(currentTime.getTime() / 1000))} id="current-unix" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Unix 时间戳（毫秒）</span>
            <div className="flex items-center gap-1">
              <code className="font-mono text-sm">{currentTime.getTime()}</code>
              <CopyButton text={String(currentTime.getTime())} id="current-unix-ms" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">ISO 8601</span>
            <div className="flex items-center gap-1">
              <code className="font-mono text-sm">{currentTime.toISOString()}</code>
              <CopyButton text={currentTime.toISOString()} id="current-iso" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Unix to Human */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="unix-input">Unix 时间戳</Label>
        <Input
          id="unix-input"
          placeholder="1704067200 或 1704067200000"
          value={unixInput}
          onChange={(e) => setUnixInput(e.target.value)}
          className="font-mono"
        />
        {parsedFromUnix && (
          <p className="text-sm text-muted-foreground">
            检测到：{unixInput.length > 10 ? "毫秒" : "秒"}
          </p>
        )}
      </div>

      {/* Human to Unix */}
      <div className="flex flex-col gap-2">
        <Label htmlFor="human-input">人类可读日期</Label>
        <Input
          id="human-input"
          placeholder="2024-01-01 12:00:00 或 2024年1月1日"
          value={humanInput}
          onChange={(e) => setHumanInput(e.target.value)}
        />
      </div>

      {/* Timezone */}
      <div className="flex flex-col gap-2">
        <Label>目标时区</Label>
        <Select value={selectedTimezone} onValueChange={setSelectedTimezone}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TIMEZONES.map((tz) => (
              <SelectItem key={tz.value} value={tz.value}>
                {tz.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )

  const outputPanel = (
    <div className="flex flex-col gap-6">
      {/* Unix to Human Results */}
      {parsedFromUnix && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Unix 时间戳转换结果</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">本地时间（{selectedTimezone}）</span>
              <div className="flex items-center gap-1">
                <code className="font-mono text-sm">{formatDate(parsedFromUnix, selectedTimezone)}</code>
                <CopyButton text={formatDate(parsedFromUnix, selectedTimezone)} id="unix-local" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">ISO 8601</span>
              <div className="flex items-center gap-1">
                <code className="font-mono text-sm">{parsedFromUnix.toISOString()}</code>
                <CopyButton text={parsedFromUnix.toISOString()} id="unix-iso" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">相对时间</span>
              <span className="text-sm">{getRelativeTime(parsedFromUnix)}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Human to Unix Results */}
      {parsedFromHuman && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">日期转换结果</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Unix 时间戳（秒）</span>
              <div className="flex items-center gap-1">
                <code className="font-mono text-sm">{Math.floor(parsedFromHuman.getTime() / 1000)}</code>
                <CopyButton text={String(Math.floor(parsedFromHuman.getTime() / 1000))} id="human-unix" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Unix 时间戳（毫秒）</span>
              <div className="flex items-center gap-1">
                <code className="font-mono text-sm">{parsedFromHuman.getTime()}</code>
                <CopyButton text={String(parsedFromHuman.getTime())} id="human-unix-ms" />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">相对时间</span>
              <span className="text-sm">{getRelativeTime(parsedFromHuman)}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Timezone Conversions */}
      {(parsedFromUnix || parsedFromHuman) && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">时区转换</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {TIMEZONES.slice(0, 6).map((tz) => {
              const date = parsedFromUnix || parsedFromHuman!
              return (
                <div key={tz.value} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{tz.label}</span>
                  <code className="font-mono text-sm">{formatDate(date, tz.value)}</code>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      {!parsedFromUnix && !parsedFromHuman && (
        <div className="flex h-64 flex-col items-center justify-center gap-2 text-center">
          <p className="text-muted-foreground">
            输入 Unix 时间戳或人类可读日期以查看转换结果
          </p>
        </div>
      )}
    </div>
  )

  return (
    <ToolLayout
      title="时间戳与时区转换"
      description="Unix 时间戳转换、时区转换和相对时间计算。"
      inputPanel={inputPanel}
      outputPanel={outputPanel}
      howItWorks="这是一个基于规则的工具，用于在 Unix 时间戳和人类可读日期之间转换，支持多时区，并显示相对时间如“7 天前”。"
      disclaimer="所有计算都在您的浏览器本地使用 JavaScript Date API 完成。"
    />
  )
}
