import { StatusBadge, StatusBadgeVariant } from "@/components/basics/status-badge"

interface OrderStatusBadgeProps {
  status: string
  className?: string
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  let variant: StatusBadgeVariant = "default"
  let label = status

  switch (status) {
    case 'PENDING':
      variant = "warning"
      label = "待处理"
      break
    case 'PAID':
      variant = "info"
      label = "已支付"
      break
    case 'SHIPPED':
      variant = "info" // 或者新增一个 purple variant，这里用 info 代替
      label = "已发货"
      break
    case 'COMPLETED':
      variant = "success"
      label = "已完成"
      break
    case 'CANCELLED':
      variant = "destructive"
      label = "已取消"
      break
  }

  return (
    <StatusBadge variant={variant} className={className}>
      {label}
    </StatusBadge>
  )
}

interface ProductStockBadgeProps {
  stock: number
  className?: string
}

export function ProductStockBadge({ stock, className }: ProductStockBadgeProps) {
  if (stock > 10) {
    return <span className={`text-emerald-600 font-medium ${className || ''}`}>{stock}</span>
  }
  
  return (
    <span className={`text-rose-600 font-bold ${className || ''}`}>
      {stock} (库存紧张)
    </span>
  )
}

interface ProductFeatureBadgeProps {
  isFeatured: boolean
  className?: string
}

export function ProductFeatureBadge({ isFeatured, className }: ProductFeatureBadgeProps) {
  if (isFeatured) {
    return <StatusBadge variant="info" className={className}>主推展示</StatusBadge>
  }
  return <StatusBadge variant="default" className={className}>普通商品</StatusBadge>
}

interface ProductPublishBadgeProps {
  isPublished: boolean
  className?: string
}

export function ProductPublishBadge({ isPublished, className }: ProductPublishBadgeProps) {
  if (isPublished) {
    return <StatusBadge variant="success" className={className}>已上架</StatusBadge>
  }
  return <StatusBadge variant="warning" className={className}>已下架</StatusBadge>
}