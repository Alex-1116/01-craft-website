"use client"

import * as React from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { CheckCircle2, ChevronLeft, Package, Clock, User, MapPin, CreditCard, ShoppingBag } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { AnimatedContainer } from "@/components/ui/animated-container"
import { ImageWithFallback } from "@/components/basics/image-with-fallback"
import { Product, Order } from "@prisma/client"

type OrderWithProduct = Order & { product: Product }

import { OrderStatusBadge } from "@/components/business/status-badges"

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string
  
  const [order, setOrder] = React.useState<OrderWithProduct | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!id) return

    const fetchOrder = async () => {
      try {
        const res = await fetch(`/api/orders/${id}`)
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error('找不到该订单')
          }
          throw new Error('获取订单失败')
        }
        const data = await res.json()
        setOrder(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    fetchOrder()
  }, [id])

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-32 text-center flex flex-col items-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-muted-foreground">正在加载订单信息...</p>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="container mx-auto px-4 py-32 text-center flex flex-col items-center">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
          <Package className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-bold mb-4">{error || '订单不存在'}</h1>
        <p className="text-muted-foreground mb-8">抱歉，无法获取您请求的订单信息。</p>
        <div className="flex gap-4">
          <Button onClick={() => router.push('/')} variant="outline">返回首页</Button>
          <Button onClick={() => router.push('/orders')}>查看我的订单</Button>
        </div>
      </div>
    )
  }

  const orderImages = JSON.parse(order.product.images || '[]')
  const mainImage = orderImages.length > 0 ? orderImages[0] : ''

  // 格式化日期
  const orderDate = new Date(order.createdAt).toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-3xl overflow-hidden">
      <AnimatedContainer animation="fade" className="mb-6">
        <Link
          href="/orders"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <ChevronLeft className="mr-1 h-4 w-4" />
          返回订单列表
        </Link>
      </AnimatedContainer>

      <AnimatedContainer animation="slideUp" className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 mb-4">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-widest text-foreground mb-2">
          订单提交成功
        </h1>
        <p className="text-muted-foreground">
          感谢您的购买，客服将尽快与您联系并安排发货。
        </p>
      </AnimatedContainer>

      <div className="space-y-6">
        {/* 订单状态卡片 */}
        <AnimatedContainer animation="slideUp" delay={0.1}>
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="bg-muted/30 border-b border-border/50 py-4 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                订单编号：{order.id.slice(-8).toUpperCase()}
              </CardTitle>
              <OrderStatusBadge status={order.status} />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground mb-6">
                下单时间：{orderDate}
              </div>

              {/* 商品信息 */}
              <div className="flex items-start gap-4">
                <div className="relative w-20 h-20 rounded-md overflow-hidden bg-muted shrink-0">
                  <ImageWithFallback
                    src={mainImage}
                    alt={order.product.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-base truncate mb-1">
                    <Link href={`/products/${order.productId}`} className="hover:text-primary transition-colors">
                      {order.product.name}
                    </Link>
                  </h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    单价: ¥{order.unitPrice.toLocaleString()} × {order.quantity}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-base">
                    ¥{order.totalPrice.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </AnimatedContainer>

        {/* 配送信息卡片 */}
        <AnimatedContainer animation="slideUp" delay={0.2}>
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="bg-muted/30 border-b border-border/50 py-4">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                收货及联系信息
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" />
                    收货人
                  </span>
                  <p className="font-medium">{order.customerName}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> {/* Use Phone icon if possible, but Clock/etc is fine, let's use a simpler icon, we don't have Phone imported, let's import Phone later or just use User icon for now */}
                    联系电话
                  </span>
                  <p className="font-medium">{order.phone}</p>
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    收货地址
                  </span>
                  <p className="font-medium">{order.address}</p>
                </div>
                {order.notes && (
                  <div className="sm:col-span-2 space-y-1 mt-2 p-3 bg-muted/50 rounded-md">
                    <span className="text-sm text-muted-foreground block mb-1">订单备注</span>
                    <p className="text-sm">{order.notes}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </AnimatedContainer>

        {/* 结算卡片 */}
        <AnimatedContainer animation="slideUp" delay={0.3}>
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="bg-muted/30 border-b border-border/50 py-4">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                结算明细
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">商品总计</span>
                  <span>¥{order.totalPrice.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">运费</span>
                  <span>免运费</span>
                </div>
                <div className="border-t border-border/50 pt-3 flex justify-between items-center mt-3">
                  <span className="font-medium">实付款</span>
                  <span className="text-xl font-bold text-primary">
                    ¥{order.totalPrice.toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/10 border-t border-border/50 py-4 flex justify-between">
              <Button variant="outline" onClick={() => router.push('/')}>
                返回首页
              </Button>
              <Button onClick={() => router.push('/orders')}>
                <ShoppingBag className="mr-2 h-4 w-4" />
                查看所有订单
              </Button>
            </CardFooter>
          </Card>
        </AnimatedContainer>
      </div>
    </div>
  )
}
