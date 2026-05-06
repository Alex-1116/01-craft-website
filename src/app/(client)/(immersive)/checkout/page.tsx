"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ChevronLeft, ShieldCheck } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { AnimatedContainer } from "@/components/ui/animated-container"
import { RegionSelect } from "@/components/business/region-select"
import { ImageWithFallback } from "@/components/basics/image-with-fallback"

interface CheckoutItem {
  productId: string
  name: string
  price: number
  quantity: number
  total: number
  image?: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const [item, setItem] = React.useState<CheckoutItem | null>(null)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [region, setRegion] = React.useState<{ province: string; city: string; district: string }>({
    province: "",
    city: "",
    district: ""
  })

  React.useEffect(() => {
    // 从 sessionStorage 获取购买信息
    const storedItem = sessionStorage.getItem('checkout_item')
    if (storedItem) {
      setItem(JSON.parse(storedItem))
    } else {
      // 如果没有购买信息，返回首页
      router.push('/')
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!item) return

    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)

    if (!region.province || !region.city || !region.district) {
      toast.error("请选择完整的省市区信息")
      setIsSubmitting(false)
      return
    }

    const address = formData.get('address') as string
    const fullAddress = `${region.province}${region.city}${region.district}${address}`

    const orderData = {
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.price,
      totalPrice: item.total,
      customerName: formData.get('customerName'),
      phone: formData.get('phone'),
      address: fullAddress,
      notes: formData.get('notes'),
    }

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      })

      if (!res.ok) throw new Error('Failed to submit order')

      const order = await res.json()

      // 保存订单ID到本地存储，以便用户查看历史订单
      const existingOrders = JSON.parse(localStorage.getItem('my_orders') || '[]')
      if (!existingOrders.includes(order.id)) {
        localStorage.setItem('my_orders', JSON.stringify([order.id, ...existingOrders]))
      }

      // 订单提交成功
      toast.success('订单已提交', {
        description: '感谢您的购买，页面即将跳转到订单详情。',
        duration: 3000,
      })

      // 清除购买信息并跳转到订单详情页
      sessionStorage.removeItem('checkout_item')
      setTimeout(() => {
        router.push(`/orders/${order.id}`)
      }, 1500)

    } catch (error) {
      toast.error('订单提交失败', {
        description: '抱歉，系统出现错误，请稍后再试。',
      })
      setIsSubmitting(false)
    }
  }

  if (!item) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 pb-28 md:pb-12 max-w-6xl overflow-hidden">
      <AnimatedContainer animation="fade" className="mb-6">
        <Link
          href={`/products/${item.productId}`}
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <ChevronLeft className="mr-1 h-4 w-4" />
          返回商品详情
        </Link>
      </AnimatedContainer>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <AnimatedContainer animation="slideRight" delay={0.1} className="lg:col-span-2 order-2 lg:order-1">
          <Card className="border-border/50 shadow-sm pt-0 overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border/50 py-4">
              <CardTitle className="text-lg tracking-widest">收货信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form id="checkout-form" onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="customerName" className="text-foreground/80">收货人姓名 <span className="text-destructive">*</span></Label>
                    <Input
                      id="customerName"
                      name="customerName"
                      required
                      placeholder="请输入真实姓名"
                      className="bg-background"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-foreground/80">联系电话 <span className="text-destructive">*</span></Label>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      placeholder="请输入手机号码"
                      className="bg-background"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-foreground/80">所在地区 <span className="text-destructive">*</span></Label>
                    <RegionSelect onRegionChange={setRegion} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address" className="text-foreground/80">详细地址 <span className="text-destructive">*</span></Label>
                    <Textarea
                      id="address"
                      name="address"
                      required
                      placeholder="请输入详细街道门牌号"
                      className="resize-none bg-background min-h-[80px]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-foreground/80">订单备注 (可选)</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    placeholder="如有特殊需求，请在此留言..."
                    className="resize-none bg-background"
                  />
                </div>
              </form>
            </CardContent>
          </Card>
        </AnimatedContainer>

        <AnimatedContainer animation="slideLeft" delay={0.2} className="lg:col-span-1 order-1 lg:order-2">
          <Card className="border-border/50 shadow-sm pt-0 overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border/50 py-4">
              <CardTitle className="text-lg tracking-widest">订单摘要</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="pb-4 border-b border-border/50">
                <div className="flex gap-4 mb-4">
                  <div className="relative w-16 h-16 rounded-md overflow-hidden bg-muted flex-shrink-0">
                    {item.image ? (
                      <ImageWithFallback
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">无图</div>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-center">
                    <h3 className="font-medium text-foreground line-clamp-2">{item.name}</h3>
                  </div>
                </div>
                
                <div className="flex justify-between text-sm text-muted-foreground mt-2">
                  <span>单价</span>
                  <span>¥{item.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground mt-1">
                  <span>数量</span>
                  <span>x{item.quantity}</span>
                </div>
              </div>

              <div className="pt-2 pb-4 border-b border-border/50">
                <div className="flex justify-between items-center">
                  <span className="font-medium">商品总价</span>
                  <span className="font-medium">¥{item.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center mt-2 text-sm text-muted-foreground">
                  <span>运费</span>
                  <span>包邮</span>
                </div>
              </div>

              <div className="pt-2 flex justify-between items-center">
                <span className="font-bold text-lg">应付总额</span>
                <span className="font-bold text-2xl text-primary">¥{item.total.toFixed(2)}</span>
              </div>

              <div className="mt-6 flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 p-3 rounded-md">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <p>我们承诺保护您的个人隐私信息安全。本平台暂不支持在线支付，提交订单后客服将与您联系完成购买。</p>
              </div>
            </CardContent>
            {/* 桌面端正常显示的 Footer */}
            <CardFooter className="hidden md:flex px-6 py-4">
              <Button
                type="submit"
                form="checkout-form"
                className="w-full text-base tracking-widest h-14 rounded-xl shadow-md hover:shadow-lg transition-all"
                disabled={isSubmitting}
              >
                {isSubmitting ? "正在提交..." : "提交订单"}
              </Button>
            </CardFooter>
          </Card>
        </AnimatedContainer>
      </div>

      {/* 移动端底部悬浮提交区域 */}
      <div className="fixed md:hidden bottom-0 left-0 right-0 z-[100] bg-background/80 backdrop-blur-xl border-t border-border/50 p-4">
        <Button
          type="submit"
          form="checkout-form"
          className="w-full text-base tracking-widest h-12 rounded-xl shadow-lg transition-all"
          disabled={isSubmitting}
        >
          {isSubmitting ? "正在提交..." : "提交订单"}
        </Button>
      </div>
    </div>
  )
}
