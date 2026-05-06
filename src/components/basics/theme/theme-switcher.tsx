"use client"

import * as React from "react"
import { Moon, Sun, Monitor } from "lucide-react"
import { useTheme } from "next-themes"

import { cn } from "@/libs/utils"

export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // 避免 hydration mismatch
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    // 占位符，保持相同尺寸，避免布局偏移
    return (
      <div 
        className={cn(
          "inline-flex items-center rounded-full border bg-muted/50 p-1 opacity-0", 
          className
        )}
      >
        <div className="h-7 w-[5.25rem]"></div>
      </div>
    )
  }

  return (
    <div className={cn("inline-flex items-center rounded-full border bg-muted/50 p-1", className)}>
      <button
        onClick={() => setTheme("light")}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-all duration-200 hover:text-foreground cursor-pointer",
          theme === "light" && "bg-background text-foreground shadow-sm"
        )}
        title="浅色模式"
      >
        <Sun className="h-4 w-4" />
        <span className="sr-only">浅色模式</span>
      </button>
      <button
        onClick={() => setTheme("system")}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-all duration-200 hover:text-foreground cursor-pointer",
          theme === "system" && "bg-background text-foreground shadow-sm"
        )}
        title="跟随系统"
      >
        <Monitor className="h-4 w-4" />
        <span className="sr-only">跟随系统</span>
      </button>
      <button
        onClick={() => setTheme("dark")}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-all duration-200 hover:text-foreground cursor-pointer",
          theme === "dark" && "bg-background text-foreground shadow-sm"
        )}
        title="深色模式"
      >
        <Moon className="h-4 w-4" />
        <span className="sr-only">深色模式</span>
      </button>
    </div>
  )
}
