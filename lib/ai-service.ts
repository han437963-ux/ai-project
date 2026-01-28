export interface AIConfig {
  apiBaseUrl: string
  apiKey: string
  model: string
}

const DEFAULT_CONFIG: AIConfig = {
  apiBaseUrl: "https://api.openai.com/v1",
  apiKey: "",
  model: "gpt-4o-mini",
}

export function getAIConfig(): AIConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG
  
  const stored = localStorage.getItem("ai-config")
  if (!stored) return DEFAULT_CONFIG
  
  try {
    return { ...DEFAULT_CONFIG, ...JSON.parse(stored) }
  } catch {
    return DEFAULT_CONFIG
  }
}

export function setAIConfig(config: Partial<AIConfig>): void {
  const current = getAIConfig()
  localStorage.setItem("ai-config", JSON.stringify({ ...current, ...config }))
}

export function isAIConfigured(): boolean {
  const config = getAIConfig()
  return Boolean(config.apiKey && config.apiBaseUrl && config.model)
}

export async function testConnection(): Promise<{ success: boolean; message: string }> {
  const config = getAIConfig()
  
  if (!config.apiKey) {
    return { success: false, message: "API 密钥未设置" }
  }
  
  try {
    const response = await fetch(`${config.apiBaseUrl}/models`, {
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
      },
    })
    
    if (response.ok) {
      return { success: true, message: "连接成功" }
    }
    
    return { success: false, message: `连接失败: ${response.statusText}` }
  } catch (error) {
    return { success: false, message: `连接失败: ${error instanceof Error ? error.message : "未知错误"}` }
  }
}

export async function callAI(
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  const config = getAIConfig()
  
  if (!config.apiKey) {
    throw new Error("API 密钥未配置，请在设置中配置您的 API 密钥。")
  }
  
  const response = await fetch(`${config.apiBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    }),
  })
  
  if (!response.ok) {
    const error = await response.text()
    throw new Error(`AI 请求失败: ${error}`)
  }
  
  const data = await response.json()
  return data.choices[0]?.message?.content || ""
}

// 流式调用AI，实时返回结果
export async function callAIStream(
  systemPrompt: string,
  userMessage: string,
  onChunk: (chunk: string, fullText: string) => void,
  onComplete?: (fullText: string) => void,
  onError?: (error: Error) => void
): Promise<void> {
  const config = getAIConfig()
  
  if (!config.apiKey) {
    const error = new Error("API 密钥未配置，请在设置中配置您的 API 密钥。")
    onError?.(error)
    throw error
  }
  
  try {
    const response = await fetch(`${config.apiBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        temperature: 0.7,
        max_tokens: 2000,
        stream: true,
      }),
    })
    
    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`AI 请求失败: ${errorText}`)
    }
    
    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error("无法读取响应流")
    }
    
    const decoder = new TextDecoder()
    let fullText = ""
    
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      
      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split("\n").filter(line => line.trim() !== "")
      
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = line.slice(6)
          if (data === "[DONE]") {
            onComplete?.(fullText)
            return
          }
          
          try {
            const parsed = JSON.parse(data)
            const content = parsed.choices?.[0]?.delta?.content
            if (content) {
              fullText += content
              onChunk(content, fullText)
            }
          } catch {
            // 忽略解析错误
          }
        }
      }
    }
    
    onComplete?.(fullText)
  } catch (error) {
    const err = error instanceof Error ? error : new Error("未知错误")
    onError?.(err)
    throw err
  }
}
