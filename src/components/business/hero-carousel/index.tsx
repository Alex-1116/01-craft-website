"use client"

import * as React from "react"
import { motion } from "framer-motion"
import { ImageWithFallback } from "@/components/basics/image-with-fallback"
import Link from "next/link"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"

interface FeaturedProduct {
  id: string
  name: string
  images: string
  description: string | null
}

export function HeroCarousel({ products }: { products: FeaturedProduct[] }) {
  const plugin = React.useRef(
    Autoplay({ delay: 4000, stopOnInteraction: true })
  )

  if (!products.length) return null

  return (
    <div className="w-full bg-secondary/30 py-8 md:py-12 mb-8 overflow-hidden">
      <div className="container mx-auto px-4">
        <motion.div 
          className="flex flex-col items-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          viewport={{ once: true }}
        >
          <h2 className="text-2xl md:text-3xl font-bold tracking-widest text-foreground mb-2">
            好物精选
          </h2>
          <div className="w-12 h-1 bg-primary/80 rounded-full" />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          viewport={{ once: true }}
        >
          <Carousel
            opts={{ loop: true }}
            plugins={[plugin.current]}
            className="w-full"
            onMouseEnter={plugin.current.stop}
            onMouseLeave={plugin.current.reset}
          >
          <CarouselContent>
            {products.map((product) => {
              const imageUrl = JSON.parse(product.images)[0] || ""
              return (
                <CarouselItem key={product.id}>
                  <Link href={`/products/${product.id}`}>
                    <div className="relative overflow-hidden rounded-2xl aspect-[21/9] md:aspect-[21/7] bg-muted group">
                      <ImageWithFallback
                        src={imageUrl}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        priority
                        sizes="(max-width: 1200px) 100vw, 1200px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex items-end">
                        <div className="p-6 md:p-10 w-full md:w-2/3">
                          <h3 className="text-white text-xl md:text-3xl font-bold mb-2 md:mb-4 drop-shadow-md">
                            {product.name}
                          </h3>
                          {product.description && (
                            <p className="text-white/90 text-sm md:text-base line-clamp-2 drop-shadow-md">
                              {product.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </CarouselItem>
              )
            })}
          </CarouselContent>
          <div className="hidden md:block">
            <CarouselPrevious className="left-4 bg-background/50 hover:bg-background border-none" />
            <CarouselNext className="right-4 bg-background/50 hover:bg-background border-none" />
          </div>
        </Carousel>
        </motion.div>
      </div>
    </div>
  )
}
