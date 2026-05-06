"use client"

import * as React from "react"
import Image, { ImageProps } from "next/image"
import { ImageOff } from "lucide-react"

interface ImageWithFallbackProps extends ImageProps {
  fallback?: React.ReactNode
}

export function ImageWithFallback({ src, alt, fallback, className, ...props }: ImageWithFallbackProps) {
  const [error, setError] = React.useState(false)

  if (error || !src) {
    return (
      <div 
        className={`flex flex-col items-center justify-center bg-muted/80 text-muted-foreground ${props.fill ? 'absolute inset-0 w-full h-full' : ''} ${className || ""}`}
      >
        {fallback || <ImageOff className="h-8 w-8 opacity-20" />}
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      className={className}
      onError={() => setError(true)}
      {...props}
    />
  )
}
