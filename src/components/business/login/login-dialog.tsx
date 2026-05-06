"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Feather } from "lucide-react"
import { LoginForm } from "@/components/business/login/login-form"

interface LoginDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
  callbackUrl?: string
}

export function LoginDialog({ open, onOpenChange, onSuccess, callbackUrl = "/" }: LoginDialogProps) {
  const router = useRouter()

  const handleSuccess = () => {
    router.refresh() // 刷新页面状态，更新Header的登录信息
    onOpenChange(false)
    if (onSuccess) {
      onSuccess()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border-primary/10 shadow-2xl backdrop-blur-sm bg-card/95">
        <div className="px-6 pb-6 pt-10 relative">
          <DialogHeader className="space-y-4 text-center pb-6">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-2">
              <div className="w-12 h-12 border border-primary/30 rounded-full flex items-center justify-center">
                <Feather className="w-6 h-6 text-primary" strokeWidth={1.5} />
              </div>
            </div>
            <div className="space-y-2">
              <DialogTitle className="font-serif text-2xl font-bold tracking-widest text-foreground">
                归 尘
              </DialogTitle>
              <DialogDescription className="text-muted-foreground/80 font-serif tracking-widest text-sm">
                请先结缘，方可继续品鉴
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="px-2">
            <LoginForm 
              onSuccess={handleSuccess}
              callbackUrl={callbackUrl}
            />
          </div>
        </div>

        <div className="flex justify-center border-t border-primary/10 p-5 bg-muted/20">
          <div className="text-sm text-muted-foreground font-serif">
            初次造访？{" "}
            <Link 
              href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}
              className="text-primary hover:text-primary/80 font-medium transition-colors hover:underline underline-offset-4"
              onClick={() => onOpenChange(false)}
            >
              结缘注册
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
