"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Leaf, ChevronLeft } from "lucide-react"
import { RegisterForm } from "@/components/business/register/register-form"

export default function RegisterPage() {
  const router = useRouter()

  const handleSuccess = () => {
    router.push("/login")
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
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px]"></div>
      </div>

      <div className="container px-4 py-16 flex justify-center items-center relative z-10">
        <Card className="w-full max-w-md border-primary/10 shadow-2xl backdrop-blur-sm bg-card/95">
          <CardHeader className="space-y-4 text-center pb-8 pt-10">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-2">
              <div className="w-12 h-12 border border-primary/30 rounded-full flex items-center justify-center">
                <Leaf className="w-6 h-6 text-primary" strokeWidth={1.5} />
              </div>
            </div>
            <div className="space-y-2">
              <CardTitle className="font-serif text-3xl font-bold tracking-widest text-foreground">
                结 缘
              </CardTitle>
              <CardDescription className="text-muted-foreground/80 font-serif tracking-widest">
                加入八百徒 · 探索东方美学之境
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="px-8 pb-8">
            <RegisterForm onSuccess={handleSuccess} />
          </CardContent>
          <CardFooter className="flex justify-center border-t border-primary/10 p-6 bg-muted/20">
            <div className="text-sm text-muted-foreground font-serif">
              已结善缘？{" "}
              <Link 
                href="/login" 
                className="text-primary hover:text-primary/80 font-medium transition-colors hover:underline underline-offset-4"
              >
                归尘登录
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}