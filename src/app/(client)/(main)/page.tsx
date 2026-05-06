import { ProductService } from "@/services/product"
import { CategoryService } from "@/services/category"
import { HeroCarousel } from "@/components/business/hero-carousel"
import { ProductList } from "@/components/business/product-list"
import { SectionTitle } from "@/components/business/section-title"
import { EyeSearch } from "@/components/business/eye-search"

interface PageProps {
  searchParams: Promise<{
    category?: string
    q?: string
  }>
}

export default async function HomePage({ searchParams }: PageProps) {
  const { category, q } = await searchParams

  const featuredProducts = await ProductService.client.getFeaturedProducts()
  const products = await ProductService.client.searchProducts(category, q)

  return (
    <div className="flex flex-col pb-16">
      {/* 搜索区域 */}
      <div className="bg-gradient-to-b from-background to-muted/20 border-b border-border/50">
        <div className="container mx-auto">
          <EyeSearch />
        </div>
      </div>

      {/* 仅在未选择分类且未搜索时展示精选横幅 */}
      {(!category || category === "全部") && !q && (
        <HeroCarousel products={featuredProducts} />
      )}
      
      <div className="container mx-auto px-4 mt-8">
        <SectionTitle 
          title={
            q ? `搜索结果: "${q}"` 
              : (category && category !== "全部" ? category : "所有商品")
          } 
        />
        
        {products.length > 0 ? (
          <ProductList products={products} />
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg mb-4">没有找到匹配的商品</p>
            <p className="text-sm text-muted-foreground/80">请尝试更换搜索关键词或分类</p>
          </div>
        )}
      </div>
    </div>
  )
}
