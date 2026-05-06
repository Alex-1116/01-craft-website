"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import { Minus, Plus, ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LoginDialog } from "@/components/business/login/login-dialog"

interface ProductInfoProps {
  product: {
    id: string
    name: string
    price: number
    originalPrice: number | null
    material: string | null
    dimensions: string | null
    stock: number
    description: string | null
    images: string
  }
}

export function ProductInfo({ product }: ProductInfoProps) {
  const router = useRouter()
  const { status } = useSession()
  const [quantity, setQuantity] = React.useState(1)
  const [loginDialogOpen, setLoginDialogOpen] = React.useState(false)

  const handleDecrease = () => {
    if (quantity > 1) setQuantity(q => q - 1)
  }

  const handleIncrease = () => {
    if (quantity < product.stock) setQuantity(q => q + 1)
  }

  const handleBuy = () => {
    // 尝试获取商品主图
    let firstImage = ""
    try {
      if (product.images) {
        const parsedImages = JSON.parse(product.images)
        firstImage = Array.isArray(parsedImages) && parsedImages.length > 0 ? parsedImages[0] : product.images
      }
    } catch (e) {
      firstImage = product.images || ""
    }

    // 无论是否登录，都先存储购买信息到 sessionStorage 以便支付页读取或登录后恢复
    sessionStorage.setItem('checkout_item', JSON.stringify({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      total: product.price * quantity,
      image: firstImage
    }))

    if (status === "unauthenticated") {
      setLoginDialogOpen(true)
      return
    }
    
    router.push('/checkout')
  }

  const handleLoginSuccess = () => {
    router.push('/checkout')
  }

  return (
    <div className="flex flex-col gap-6 md:gap-8 h-full">
        <div className="flex flex-col gap-6 md:gap-8 flex-1">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4 leading-tight">
          {product.name}
        </h1>
        <div className="flex items-baseline gap-4 mb-2">
          <span className="text-3xl font-bold text-destructive tracking-tight">
            ¥{product.price.toLocaleString()}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-lg text-muted-foreground line-through">
              ¥{product.originalPrice.toLocaleString()}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
          <span>已售 {(product as any).sales || 0} 件</span>
          <span className="w-1 h-1 rounded-full bg-border"></span>
          <span>库存 {product.stock} 件</span>
        </div>
      </div>

      <div className="space-y-4 py-6 border-y border-border/50">
        {product.material && (
          <div className="grid grid-cols-4 md:grid-cols-5 gap-2 text-sm">
            <span className="text-muted-foreground">材质</span>
            <span className="col-span-3 md:col-span-4 text-foreground">{product.material}</span>
          </div>
        )}
        {product.dimensions && (
          <div className="grid grid-cols-4 md:grid-cols-5 gap-2 text-sm">
            <span className="text-muted-foreground">规格</span>
            <span className="col-span-3 md:col-span-4 text-foreground">{product.dimensions}</span>
          </div>
        )}
        <div className="grid grid-cols-4 md:grid-cols-5 gap-4 text-sm items-center">
          <span className="text-muted-foreground">库存</span>
          <span className="col-span-3 md:col-span-4 text-foreground">{product.stock} 件</span>
        </div>
      </div>

      <div className="flex items-center gap-4 py-2">
        <span className="text-sm text-muted-foreground w-12">数量</span>
        <div className="flex items-center border border-border rounded-md overflow-hidden bg-background">
          <button
            onClick={handleDecrease}
            disabled={quantity <= 1}
            className="p-3 text-foreground hover:bg-muted disabled:opacity-50 transition-colors"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-sm font-medium">{quantity}</span>
          <button
            onClick={handleIncrease}
            disabled={quantity >= product.stock}
            className="p-3 text-foreground hover:bg-muted disabled:opacity-50 transition-colors"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      </div>

      {/* 底部悬浮购买区域 */}
      <div className="fixed md:sticky bottom-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-xl border-t border-border/50 p-4 md:p-0 md:bg-transparent md:backdrop-blur-none md:border-none md:static md:mt-auto">
        <Button 
          size="lg" 
          className="w-full text-base tracking-widest h-12 md:h-14 rounded-xl shadow-lg md:shadow-md hover:shadow-xl md:hover:shadow-lg transition-all"
          onClick={handleBuy}
          disabled={product.stock <= 0}
        >
          {product.stock > 0 ? (
            <>
              <ShoppingBag className="mr-2 h-5 w-5" />
              立即购买
            </>
          ) : (
            "已售罄"
          )}
        </Button>
      </div>

      {product.description && (
        <div className="pt-8">
          <h3 className="text-lg font-semibold mb-4 tracking-widest border-b border-border/50 pb-2">
            商品详情
          </h3>
          <div className="text-muted-foreground leading-loose text-sm md:text-base whitespace-pre-line">
            {product.description}
          </div>
        </div>
      )}

      <LoginDialog 
        open={loginDialogOpen} 
        onOpenChange={setLoginDialogOpen}
        onSuccess={handleLoginSuccess}
        callbackUrl="/checkout"
      />
    </div>
  )
}
