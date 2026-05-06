"use client"

import React, { useRef, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Upload, Loader2, ImagePlus } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/libs/utils"

interface ImageUploaderProps {
  onUploadSuccess: (url: string) => void
  className?: string
}

export function ImageUploader({ onUploadSuccess, className }: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const handleUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("只能上传图片文件")
      return
    }

    try {
      setIsUploading(true)
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("上传失败")
      }

      const data = await response.json()
      
      if (data.url) {
        onUploadSuccess(data.url)
        toast.success("图片上传成功")
      } else {
        throw new Error(data.error || "上传失败")
      }
    } catch (error) {
      console.error("上传图片出错:", error)
      toast.error("图片上传失败，请检查网络或稍后再试")
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleUpload(file)
    }
  }

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      handleUpload(files[0])
    }
  }, [])

  return (
    <div 
      className={cn(
        "group relative flex flex-col items-center justify-center w-full h-42 rounded-lg border-2 border-dashed transition-all duration-200 ease-in-out cursor-pointer bg-muted/20",
        isDragging 
          ? "border-primary bg-primary/5 scale-[1.02]" 
          : "border-border hover:border-primary/50 hover:bg-primary/5",
        isUploading && "pointer-events-none opacity-60",
        className
      )}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        onChange={handleFileChange}
      />
      
      <div className="flex flex-col items-center justify-center space-y-4 text-center p-8">
        {isUploading ? (
          <>
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
            <p className="text-sm font-medium text-muted-foreground">图片上传中...</p>
          </>
        ) : (
          <>
            <div className={cn(
              "p-2 rounded-full transition-colors duration-200",
              isDragging ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
            )}>
              <ImagePlus className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className={cn(
                "text-sm font-medium transition-colors duration-200",
                isDragging ? "text-primary" : "text-foreground group-hover:text-primary"
              )}>点击或拖拽图片到此处</p>
              <p className="text-xs text-muted-foreground">支持 JPG, PNG, WEBP 格式</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
