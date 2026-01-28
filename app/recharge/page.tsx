"use client"

import { useState, useEffect } from "react"
import { Check, Coins, Zap, Crown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getCredits, addCredits, getCreditsData } from "@/lib/credits"
import { useAuth } from "@/lib/auth-context"

const PLANS = [
  {
    id: "starter",
    name: "入门版",
    credits: 50,
    price: 5,
    description: "适合初次体验",
    icon: Coins,
    popular: false,
  },
  {
    id: "pro",
    name: "专业版",
    credits: 200,
    price: 15,
    description: "常规用户的最佳选择",
    icon: Zap,
    popular: true,
  },
  {
    id: "unlimited",
    name: "高级版",
    credits: 500,
    price: 30,
    description: "适合重度用户和团队",
    icon: Crown,
    popular: false,
  },
]

export default function RechargePage() {
  const { user, signIn } = useAuth()
  const [credits, setCredits] = useState(0)
  const [totalPurchased, setTotalPurchased] = useState(0)
  const [purchasing, setPurchasing] = useState<string | null>(null)
  const [purchased, setPurchased] = useState<string | null>(null)

  useEffect(() => {
    const data = getCreditsData()
    setCredits(data.credits)
    setTotalPurchased(data.totalPurchased)
  }, [])

  const handlePurchase = async (planId: string, creditsAmount: number) => {
    setPurchasing(planId)
    
    // Simulate payment processing (Creem test mode)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    
    addCredits(creditsAmount)
    setCredits(getCredits())
    setTotalPurchased(getCreditsData().totalPurchased)
    
    setPurchasing(null)
    setPurchased(planId)
    
    setTimeout(() => setPurchased(null), 3000)
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-3xl font-bold tracking-tight">充值积分</h1>
          <p className="mt-2 text-muted-foreground">
            购买积分以使用 AI 工具。积分永不过期。
          </p>
          
          {/* Current Balance */}
          <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-border bg-card px-6 py-3">
            <Coins className="h-5 w-5 text-primary" />
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">{credits}</span>
              <span className="text-muted-foreground">可用积分</span>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          {PLANS.map((plan) => {
            const Icon = plan.icon
            return (
              <Card
                key={plan.id}
                className={`relative ${plan.popular ? "border-primary shadow-lg" : ""}`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                    最受欢迎
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="mb-4">
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="text-muted-foreground"> USD</span>
                  </div>
                  <div className="mb-6 flex items-center justify-center gap-2 text-muted-foreground">
                    <Coins className="h-4 w-4" />
                    <span>{plan.credits} 积分</span>
                  </div>
                  <ul className="mb-6 space-y-2 text-left text-sm">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-accent" />
                      <span>永不过期</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-accent" />
                      <span>包含所有工具</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-accent" />
                      <span>即时到账</span>
                    </li>
                  </ul>
                  
                  {user ? (
                    <Button
                      className="w-full"
                      variant={plan.popular ? "default" : "outline"}
                      onClick={() => handlePurchase(plan.id, plan.credits)}
                      disabled={purchasing !== null}
                    >
                      {purchasing === plan.id ? (
                        "处理中..."
                      ) : purchased === plan.id ? (
                        <>
                          <Check className="mr-2 h-4 w-4" />
                          已添加!
                        </>
                      ) : (
                        "购买"
                      )}
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      variant={plan.popular ? "default" : "outline"}
                      onClick={signIn}
                    >
                      登录后购买
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Test Mode Notice */}
        <div className="mt-12 rounded-lg border border-border bg-secondary/30 p-4 text-center">
          <p className="text-sm text-muted-foreground">
            <strong>测试模式：</strong>这是使用 Creem 沙盒的演示环境。
            不会处理真实支付。积分保存在本地浏览器中。
          </p>
        </div>

        {/* Stats */}
        {totalPurchased > 0 && (
          <div className="mt-8 text-center text-sm text-muted-foreground">
            累计购买积分：{totalPurchased}
          </div>
        )}

        {/* Free Tier Info */}
        <div className="mt-12 text-center">
          <h2 className="text-lg font-semibold">免费额度</h2>
          <p className="mt-2 text-muted-foreground">
            每天获得 5 个免费积分，无需注册即可体验工具。
          </p>
        </div>
      </div>
    </div>
  )
}
