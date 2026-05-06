"use client"

import React, { useState } from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/libs/utils"
import { registerUser } from "@/app/(center)/register/actions"

interface RegisterFormProps {
  /** 表单容器额外的 class name */
  className?: string
  /** 注册成功的回调（用于路由跳转等） */
  onSuccess: () => void
}

export function RegisterForm({
  className,
  onSuccess,
}: RegisterFormProps) {
  const [isLoading, setIsLoading] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)

    try {
      const formData = new FormData(event.currentTarget)
      const result = await registerUser(formData)

      if (result.success) {
        toast.success("注册成功", {
          description: "欢迎来到八百徒，请登录您的账号。"
        })
        onSuccess()
      } else {
        toast.error("注册失败", {
          description: result.error
        })
      }
    } catch (error) {
      toast.error("发生错误", {
        description: "网络连接异常，请重试。"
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
            雅号 (用户名) <span className="text-primary">*</span>
          </Label>
          <Input 
            id="username" 
            name="username" 
            placeholder="请输入用户名（至少3个字符）" 
            required 
            disabled={isLoading}
            className="h-11 bg-background/50 border-primary/20 focus-visible:ring-primary/30 focus-visible:border-primary transition-all duration-300"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium text-foreground/80">
            信笺 (邮箱地址) <span className="text-muted-foreground/50 text-xs font-normal">(选填)</span>
          </Label>
          <Input 
            id="email" 
            name="email" 
            type="email" 
            placeholder="请输入您的邮箱" 
            disabled={isLoading}
            className="h-11 bg-background/50 border-primary/20 focus-visible:ring-primary/30 focus-visible:border-primary transition-all duration-300"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-medium text-foreground/80">
            密匙 (密码) <span className="text-primary">*</span>
          </Label>
          <Input 
            id="password" 
            name="password" 
            type="password" 
            placeholder="请输入密码（至少6个字符）" 
            required 
            disabled={isLoading}
            className="h-11 bg-background/50 border-primary/20 focus-visible:ring-primary/30 focus-visible:border-primary transition-all duration-300"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-sm font-medium text-foreground/80">
            确印 (确认密码) <span className="text-primary">*</span>
          </Label>
          <Input 
            id="confirmPassword" 
            name="confirmPassword" 
            type="password" 
            placeholder="请再次输入密码" 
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
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              结 缘 中 ...
            </>
          ) : (
            "立 即 结 缘"
          )}
        </Button>
      </form>
    </div>
  )
}
