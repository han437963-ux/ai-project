export type ToolCategory = "ai-utilities" | "developer-tools" | "text-analysis"

export type ToolTag = "AI" | "Rule-based" | "Dev"

export interface Tool {
  id: string
  name: string
  description: string
  category: ToolCategory
  tags: ToolTag[]
  href: string
  icon: string
}

export const categories: Record<ToolCategory, { name: string; description: string }> = {
  "ai-utilities": {
    name: "AI 工具",
    description: "AI 驱动的分析和解释工具",
  },
  "developer-tools": {
    name: "开发者工具",
    description: "为开发者和工程师打造的实用工具",
  },
  "text-analysis": {
    name: "文本分析",
    description: "用于分析和优化文本的工具",
  },
}

export const tools: Tool[] = [
  {
    id: "json-explainer",
    name: "JSON 结构解析器",
    description: "用人类语言解释 JSON 字段，识别 ID、枚举和可空字段。",
    category: "ai-utilities",
    tags: ["AI", "Dev"],
    href: "/tools/json-explainer",
    icon: "braces",
  },
  {
    id: "semantic-diff",
    name: "语义差异对比",
    description: "解释两段文本之间的变化及其重要性，突出风险区域。",
    category: "ai-utilities",
    tags: ["AI", "Dev"],
    href: "/tools/semantic-diff",
    icon: "git-compare",
  },
  {
    id: "error-log-analyzer",
    name: "错误日志分析器",
    description: "从日志中提取根本原因，识别级联错误并建议调试顺序。",
    category: "ai-utilities",
    tags: ["AI", "Dev"],
    href: "/tools/error-log-analyzer",
    icon: "terminal",
  },
  {
    id: "timestamp-tool",
    name: "时间戳与时区转换",
    description: "Unix 时间戳转换、时区转换和相对时间计算。",
    category: "developer-tools",
    tags: ["Rule-based", "Dev"],
    href: "/tools/timestamp",
    icon: "clock",
  },
  {
    id: "text-scanner",
    name: "文本可执行性扫描器",
    description: "检测模糊、不可执行的语言，并建议更清晰的替代方案。",
    category: "text-analysis",
    tags: ["AI"],
    href: "/tools/text-scanner",
    icon: "scan-text",
  },
]

export function getToolsByCategory(category: ToolCategory): Tool[] {
  return tools.filter((tool) => tool.category === category)
}

export function searchTools(query: string): Tool[] {
  const lowercaseQuery = query.toLowerCase()
  return tools.filter(
    (tool) =>
      tool.name.toLowerCase().includes(lowercaseQuery) ||
      tool.description.toLowerCase().includes(lowercaseQuery) ||
      tool.tags.some((tag) => tag.toLowerCase().includes(lowercaseQuery))
  )
}
