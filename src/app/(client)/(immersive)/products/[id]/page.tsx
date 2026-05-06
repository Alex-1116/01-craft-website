import { notFound } from "next/navigation"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

import { ProductService } from "@/services/product"
import { ProductGallery } from "@/components/business/product-gallery"
import { ProductInfo } from "@/components/business/product-info"
import { AnimatedContainer } from "@/components/ui/animated-container"

// 禁用缓存，确保获取最新状态
export const revalidate = 0

interface ProductDetailPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params

  const product = await ProductService.client.getProductById(id)

  if (!product) {
    notFound()
  }

  const images = JSON.parse(product.images)

  return (
    <div className="container mx-auto py-8 md:py-12 max-w-6xl overflow-hidden">
      <div className="px-4">
        <AnimatedContainer animation="fade" className="mb-6">
          <Link 
            href="/"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ChevronLeft className="mr-1 h-4 w-4" />
            返回首页
          </Link>
        </AnimatedContainer>
        
        <div className="bg-card rounded-2xl p-4 md:p-8 shadow-sm border border-border/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16">
            <AnimatedContainer animation="slideRight" delay={0.1}>
              <ProductGallery images={images} />
            </AnimatedContainer>
            <AnimatedContainer animation="slideLeft" delay={0.2} className="sticky top-24 h-fit">
              <ProductInfo product={product} />
            </AnimatedContainer>
          </div>
        </div>
      </div>

      {/* 独立展示的图文详情区块 - 脱离 container 限制，拥有自己的背景和内边距 */}
      {product.content && (
        <div className="w-full bg-background py-16 md:py-24">
          <AnimatedContainer animation="fade" delay={0.2} className="w-full">
            <div className="w-full">
              <div className="text-center mb-12 flex items-center justify-center">
                <div className="h-px w-20 md:w-32 bg-gradient-to-l from-primary/60 to-transparent mr-6" />
                <h3 className="text-xl md:text-2xl font-serif font-bold tracking-widest text-foreground">
                  图文详情
                </h3>
                <div className="h-px w-20 md:w-32 bg-gradient-to-r from-primary/60 to-transparent ml-6" />
              </div>
              
              {/* 富文本内容 - 全宽无内边距沉浸式展示 */}
              <div 
                className="prose prose-product prose-sm sm:prose-base dark:prose-invert prose-stone max-w-none text-muted-foreground leading-loose mx-auto w-full"
                dangerouslySetInnerHTML={{ __html: product.content }}
              />
            </div>
          </AnimatedContainer>
        </div>
      )}
    </div>
  )
}
