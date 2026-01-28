const FREE_DAILY_CREDITS = 5
const STORAGE_KEY = "ai-toolbox-credits"

interface CreditsData {
  credits: number
  lastReset: string
  totalPurchased: number
}

function getToday(): string {
  return new Date().toISOString().split("T")[0]
}

function getDefaultData(): CreditsData {
  return {
    credits: FREE_DAILY_CREDITS,
    lastReset: getToday(),
    totalPurchased: 0,
  }
}

export function getCreditsData(): CreditsData {
  if (typeof window === "undefined") return getDefaultData()
  
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return getDefaultData()
  
  try {
    const data: CreditsData = JSON.parse(stored)
    const today = getToday()
    
    // Reset free credits daily
    if (data.lastReset !== today) {
      data.credits = Math.max(data.credits, FREE_DAILY_CREDITS)
      data.lastReset = today
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    }
    
    return data
  } catch {
    return getDefaultData()
  }
}

export function getCredits(): number {
  return getCreditsData().credits
}

export function consumeCredit(): boolean {
  if (typeof window === "undefined") return false
  
  const data = getCreditsData()
  
  if (data.credits <= 0) {
    return false
  }
  
  data.credits -= 1
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  return true
}

export function addCredits(amount: number): void {
  if (typeof window === "undefined") return
  
  const data = getCreditsData()
  data.credits += amount
  data.totalPurchased += amount
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function hasCredits(): boolean {
  return getCredits() > 0
}
