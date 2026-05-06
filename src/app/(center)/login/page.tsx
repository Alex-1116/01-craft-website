"use client"

import { Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Loader2, Feather, ChevronLeft } from "lucide-react"
import { LoginForm } from "@/components/business/login/login-form"

function LoginPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get("callbackUrl") || "/"

  const handleSuccess = () => {
    router.push(callbackUrl)
    router.refresh() // 刷新页面状态，更新Header的登录信息
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background/50 bg-[url('/images/pattern-bg.png')] bg-repeat relative overflow-hidden">
      {/* 返回首页按钮 */}
      <Link href="/" className="hidden md:flex absolute top-12 left-12 z-20 items-center text-muted-foreground hover:text-primary transition-colors">
        <ChevronLeft className="w-4 h-4 mr-1" />
        <span className="font-serif tracking-widest text-sm">返回商城</span>
      </Link>

      {/* 装饰性背景元素 - 东方美学意境 */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px]"></div>
      </div>

      <div className="container px-4 py-16 flex justify-center items-center relative z-10">
        <Card className="w-full max-w-md border-primary/10 shadow-2xl backdrop-blur-sm bg-card/95">
          <CardHeader className="space-y-4 text-center pb-8 pt-10">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-2">
              <div className="w-12 h-12 border border-primary/30 rounded-full flex items-center justify-center">
                <Feather className="w-6 h-6 text-primary" strokeWidth={1.5} />
              </div>
            </div>
            <div className="space-y-2">
              <CardTitle className="font-serif text-3xl font-bold tracking-widest text-foreground">
                归 尘
              </CardTitle>
              <CardDescription className="text-muted-foreground/80 font-serif tracking-widest">
                欢迎回到八百徒 · 雅致工艺
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <LoginForm 
              onSuccess={handleSuccess} 
              callbackUrl={callbackUrl}
            />
          </CardContent>
          <CardFooter className="flex justify-center border-t border-primary/10 p-6 bg-muted/20">
            <div className="text-sm text-muted-foreground font-serif">
              初次造访？{" "}
              <Link 
                href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                className="text-primary hover:text-primary/80 font-medium transition-colors hover:underline underline-offset-4"
              >
                结缘注册
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  )
}