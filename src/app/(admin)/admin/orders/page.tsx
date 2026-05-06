import { OrderService } from "@/services/order"
import { StatusSelect } from "./status-select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export const revalidate = 0 // 确保后台获取最新数据

export default async function AdminOrdersPage() {
  const orders = await OrderService.admin.getAllOrders()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">订单管理</h1>
        <p className="text-muted-foreground mt-2">查看并处理用户的所有订单，可直接修改订单状态。</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>所有订单 ({orders.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px] sticky left-0 z-10 bg-inherit">序号</TableHead>
                  <TableHead>订单编号</TableHead>
                  <TableHead>客户信息</TableHead>
                  <TableHead>购买商品</TableHead>
                  <TableHead className="text-right">总价</TableHead>
                  <TableHead className="text-center">当前状态</TableHead>
                  <TableHead className="text-right">下单时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      暂无订单
                    </TableCell>
                  </TableRow>
                ) : (
                  orders.map((order, index) => (
                    <TableRow key={order.id}>
                      <TableCell className="sticky left-0 z-10 font-medium text-muted-foreground align-top bg-inherit">
                        {index + 1}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground align-top">
                        {order.id.slice(-6).toUpperCase()}
                      </TableCell>
                      <TableCell className="align-top">
                        <div className="font-medium">{order.customerName}</div>
                        <div className="text-xs text-muted-foreground">{order.phone}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[200px]" title={order.address}>
                          {order.address}
                        </div>
                      </TableCell>
                      <TableCell className="align-top">
                        <div className="font-medium line-clamp-1">{order.product.name}</div>
                        <div className="text-xs text-muted-foreground">x{order.quantity}</div>
                      </TableCell>
                      <TableCell className="text-right font-medium align-top">
                        ¥{order.totalPrice.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-center align-top">
                        <StatusSelect orderId={order.id} initialStatus={order.status} />
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground align-top">
                        {new Date(order.createdAt).toLocaleString('zh-CN', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
