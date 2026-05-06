"use client"

import { useState } from "react"
import { updateOrderStatus } from "./actions"

export function StatusSelect({ 
  orderId, 
  initialStatus 
}: { 
  orderId: string, 
  initialStatus: string 
}) {
  const [status, setStatus] = useState(initialStatus)
  const [isUpdating, setIsUpdating] = useState(false)

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value
    setStatus(newStatus)
    setIsUpdating(true)
    
    try {
      const res = await updateOrderStatus(orderId, newStatus)
      if (!res.success) {
        // 如果失败，回退状态
        setStatus(initialStatus)
        alert("更新状态失败，请重试")
      }
    } catch (error) {
      setStatus(initialStatus)
      alert("系统错误")
    } finally {
      setIsUpdating(false)
    }
  }

  // 根据不同状态给不同颜色
  const getStatusColor = (s: string) => {
    switch (s) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'PAID': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'SHIPPED': return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'COMPLETED': return 'bg-green-100 text-green-800 border-green-200'
      case 'CANCELLED': return 'bg-gray-100 text-gray-800 border-gray-200'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <select
      value={status}
      onChange={handleStatusChange}
      disabled={isUpdating}
      className={`text-sm rounded-full px-3 py-1 border outline-none cursor-pointer appearance-none text-center ${getStatusColor(status)} ${isUpdating ? 'opacity-50' : ''}`}
      style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
    >
      <option value="PENDING">待处理 (PENDING)</option>
      <option value="PAID">已支付 (PAID)</option>
      <option value="SHIPPED">已发货 (SHIPPED)</option>
      <option value="COMPLETED">已完成 (COMPLETED)</option>
      <option value="CANCELLED">已取消 (CANCELLED)</option>
    </select>
  )
}
