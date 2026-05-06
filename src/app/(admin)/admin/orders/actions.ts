"use server"

import { prisma } from "@/libs/db"
import { revalidatePath } from "next/cache"

export async function updateOrderStatus(id: string, status: string) {
  try {
    await prisma.order.update({
      where: { id },
      data: { status }
    })
    
    // 重新验证相关页面，确保数据是最新的
    revalidatePath('/admin/orders')
    revalidatePath(`/orders/${id}`)
    
    return { success: true }
  } catch (error) {
    console.error('Failed to update order status:', error)
    return { success: false, error: '更新失败' }
  }
}
