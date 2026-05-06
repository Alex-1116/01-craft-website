"use client"

import React, { useState, useEffect, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Search, X } from "lucide-react"
import { motion, useAnimation } from "framer-motion"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function EyeSearch() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(searchParams.get("q") || "")
  const [isFocused, setIsFocused] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  
  // 眼睛瞳孔的位置
  const [pupilPos, setPupilPos] = useState({ x: 0, y: 0 })

  // 鼠标跟随逻辑
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return
      
      const rect = containerRef.current.getBoundingClientRect()
      // 计算容器中心点
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      
      // 计算鼠标与中心的距离
      const deltaX = e.clientX - centerX
      const deltaY = e.clientY - centerY
      
      // 限制瞳孔移动范围
      const maxDistance = 6
      const angle = Math.atan2(deltaY, deltaX)
      const distance = Math.min(maxDistance, Math.hypot(deltaX, deltaY) / 20)
      
      if (!isFocused) {
        setPupilPos({
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance
        })
      }
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [isFocused])

  // 当聚焦时，眼睛向下看输入框
  useEffect(() => {
    if (isFocused) {
      setPupilPos({ x: 0, y: 6 })
    }
  }, [isFocused])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const currentCategory = searchParams.get("category")
    
    const params = new URLSearchParams()
    if (currentCategory) params.set("category", currentCategory)
    if (query.trim()) params.set("q", query.trim())
      
    router.push(`/?${params.toString()}`)
  }

  const handleClear = () => {
    setQuery("")
    const currentCategory = searchParams.get("category")
    
    const params = new URLSearchParams()
    if (currentCategory) params.set("category", currentCategory)
      
    router.push(`/?${params.toString()}`)
  }

  return (
    <div className="w-full py-8 flex flex-col items-center justify-center relative overflow-hidden" ref={containerRef}>
      {/* 眼睛部分 */}
      <div className="flex gap-4 mb-4">
        {/* 左眼 */}
        <div className="w-16 h-16 bg-white rounded-full border-4 border-primary/20 shadow-inner flex items-center justify-center relative overflow-hidden">
          {/* 眨眼动画遮罩 */}
          <motion.div 
            className="absolute top-0 left-0 w-full bg-primary/10 z-10"
            animate={{ height: ["0%", "100%", "0%"] }}
            transition={{ 
              duration: 0.2, 
              repeat: Infinity, 
              repeatDelay: Math.random() * 3 + 2, // 随机 2-5秒眨眼一次
              ease: "easeInOut"
            }}
          />
          {/* 瞳孔 */}
          <motion.div 
            className="w-6 h-6 bg-slate-800 rounded-full flex items-center justify-center relative"
            animate={{ x: pupilPos.x, y: pupilPos.y }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            {/* 高光 */}
            <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full opacity-80" />
          </motion.div>
        </div>

        {/* 右眼 */}
        <div className="w-16 h-16 bg-white rounded-full border-4 border-primary/20 shadow-inner flex items-center justify-center relative overflow-hidden">
          {/* 眨眼动画遮罩 */}
          <motion.div 
            className="absolute top-0 left-0 w-full bg-primary/10 z-10"
            animate={{ height: ["0%", "100%", "0%"] }}
            transition={{ 
              duration: 0.2, 
              repeat: Infinity, 
              repeatDelay: Math.random() * 3 + 2,
              ease: "easeInOut"
            }}
          />
          {/* 瞳孔 */}
          <motion.div 
            className="w-6 h-6 bg-slate-800 rounded-full flex items-center justify-center relative"
            animate={{ x: pupilPos.x, y: pupilPos.y }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            {/* 高光 */}
            <div className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full opacity-80" />
          </motion.div>
        </div>
      </div>

      {/* 搜索框 */}
      <form onSubmit={handleSearch} className="w-full max-w-md relative z-20 px-4">
        <div className="relative flex items-center group">
          <Input
            type="text"
            placeholder="搜索商品，例如：紫檀、沉香..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="pr-20 h-14 text-base rounded-full border-2 border-primary/20 focus-visible:border-primary shadow-sm transition-all duration-300 group-hover:shadow-md bg-background/80 backdrop-blur-sm"
          />
          <div className="absolute right-2 flex items-center">
            {query && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                onClick={handleClear}
                className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted mr-1"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">清除</span>
              </Button>
            )}
            <Button 
              type="submit" 
              size="icon" 
              variant="ghost" 
              className="h-8 w-8 rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10"
            >
              <Search className="h-5 w-5" />
              <span className="sr-only">搜索</span>
            </Button>
          </div>
        </div>
      </form>

      {/* 装饰性背景元素 */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-primary/5 rounded-full blur-3xl -z-10 pointer-events-none" />
    </div>
  )
}
