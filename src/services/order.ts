import { prisma } from "@/libs/db"
import { Order, Product } from "@prisma/client"

export type OrderWithProduct = Order & { product: Product }

export const OrderService = {
  common: {
    /** 获取单条订单详情 */
    async getOrderById(id: string): Promise<OrderWithProduct | null> {
      return await prisma.order.findUnique({
        where: { id },
        include: { product: true },
      })
    }
  },

  admin: {
    /** 获取所有订单及关联商品信息（后台管理用，按创建时间倒序） */
    async getAllOrders(): Promise<OrderWithProduct[]> {
      return await prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        include: { product: true }
      })
    }
  },

  client: {
    /** 根据订单 IDs 批量获取订单 */
    async getOrdersByIds(ids: string[]): Promise<OrderWithProduct[]> {
      return await prisma.order.findMany({
        where: {
          id: { in: ids },
        },
        include: { product: true },
        orderBy: { createdAt: "desc" },
      })
    }
  }
}