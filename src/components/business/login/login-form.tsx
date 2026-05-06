"use client"

import React, { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/libs/utils"

interface LoginFormProps {
  /** 表单容器额外的 class name */
  className?: string
  /** 登录成功的回调（用于路由跳转或关闭弹窗） */
  onSuccess: () => void
  /** next-auth signIn 的回调 URL，确保登录态与目标路由同步 */
  callbackUrl?: string
}

export function LoginForm({
  className,
  onSuccess,
  callbackUrl = "/",
}: LoginFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)

    const formData = new FormData(event.currentTarget)
    const username = formData.get("username") as string
    const password = formData.get("password") as string

    if (!username || !password) {
      toast.error("登录失败", {
        description: "请输入用户名和密码"
      })
      setIsLoading(false)
      return
    }

    try {
      const res = await signIn("credentials", {
        username,
        password,
        redirect: false,
        callbackUrl,
      })

      if (res?.error) {
        toast.error("登录失败", {
          description: res.error || "用户名或密码错误"
        })
      } else if (res?.ok) {
        toast.success("登录成功", {
          description: "欢迎回来"
        })
        onSuccess()
      }
    } catch (error) {
      toast.error("发生错误", {
        description: "网络连接异常，请重试"
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={cn("flex flex-col w-full", className)}>
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="username" className="text-sm font-medium text-foreground/80">
            雅号 (用户名)
          </Label>
          <Input 
            id="username" 
            name="username" 
            placeholder="请输入您的用户名" 
            required 
            disabled={isLoading}
            className="h-11 bg-background/50 border-primary/20 focus-visible:ring-primary/30 focus-visible:border-primary transition-all duration-300"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-sm font-medium text-foreground/80">
              密匙 (密码)
            </Label>
          </div>
          <Input 
            id="password" 
            name="password" 
            type="password" 
            placeholder="请输入密码" 
            required 
            disabled={isLoading}
            className="h-11 bg-background/50 border-primary/20 focus-visible:ring-primary/30 focus-visible:border-primary transition-all duration-300"
          />
        </div>
        <Button 
          type="submit" 
          className="w-full h-11 mt-6 text-base font-serif tracking-widest shadow-md shadow-primary/20 hover:shadow-primary/40 transition-all duration-300"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              登 录 中 ...
            </>
          ) : (
            "立 即 登 录"
          )}
        </Button>
      </form>
    </div>
  )
}
