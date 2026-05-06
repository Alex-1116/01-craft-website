"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Package, Clock, ChevronRight, ShoppingBag } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { AnimatedContainer } from "@/components/ui/animated-container"
import { ImageWithFallback } from "@/components/basics/image-with-fallback"
import { OrderStatusBadge } from "@/components/business/status-badges"
import { Product, Order } from "@prisma/client"

type OrderWithProduct = Order & { product: Product }

export default function OrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = React.useState<OrderWithProduct[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchOrders = async () => {
      try {
        const savedIdsStr = localStorage.getItem('my_orders')
        if (!savedIdsStr) {
          setIsLoading(false)
          return
        }

        const savedIds = JSON.parse(savedIdsStr) as string[]
        if (savedIds.length === 0) {
          setIsLoading(false)
          return
        }

        const res = await fetch(`/api/orders?ids=${savedIds.join(',')}`)
        if (!res.ok) throw new Error('Failed to fetch orders')
        
        const data = await res.json()
        setOrders(data)
      } catch (error) {
        console.error("Failed to load orders:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchOrders()
  }, [])

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-32 text-center flex flex-col items-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-muted-foreground">加载订单列表中...</p>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-32 text-center flex flex-col items-center">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
          <Package className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-bold mb-4">暂无订单记录</h1>
        <p className="text-muted-foreground mb-8">您还没有在本站购买过任何商品，或者订单记录已过期。</p>
        <Button onClick={() => router.push('/')}>去选购商品</Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl min-h-[70vh]">
      <AnimatedContainer animation="slideUp" className="flex items-center gap-3 mb-8">
        <div className="p-2.5 bg-primary/10 rounded-xl text-primary">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-widest text-foreground">
            我的订单
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            查看您的历史购买记录
          </p>
        </div>
      </AnimatedContainer>

      <div className="space-y-4">
        {orders.map((order, index) => {
          const orderImages = JSON.parse(order.product.images || '[]')
          const mainImage = orderImages.length > 0 ? orderImages[0] : ''
          const orderDate = new Date(order.createdAt).toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })

          return (
            <AnimatedContainer key={order.id} animation="slideUp" delay={index * 0.1}>
              <Link href={`/orders/${order.id}`} className="block group">
                <Card className="border-border/50 shadow-sm transition-colors hover:border-primary/50 p-0">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                      {/* 图片 */}
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-md overflow-hidden bg-muted shrink-0">
                        <ImageWithFallback
                          src={mainImage}
                          alt={order.product.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>

                      {/* 订单信息 */}
                      <div className="flex-1 min-w-0 flex flex-col justify-center space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-medium text-base truncate group-hover:text-primary transition-colors">
                            {order.product.name}
                          </h3>
                          <OrderStatusBadge status={order.status} />
                        </div>
                        
                        <div className="flex items-center text-xs sm:text-sm text-muted-foreground gap-4">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {orderDate}
                          </span>
                          <span>数量: {order.quantity}</span>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <div className="font-medium text-sm sm:text-base">
                            实付: ¥{order.totalPrice.toLocaleString()}
                          </div>
                          <div className="flex items-center text-sm text-muted-foreground group-hover:text-primary transition-colors">
                            查看详情 <ChevronRight className="w-4 h-4 ml-0.5" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </AnimatedContainer>
          )
        })}
      </div>
    </div>
  )
}
