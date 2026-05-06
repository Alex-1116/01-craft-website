import { DashboardLayout } from "@/components/admin/dashboard"

export const revalidate = 0 // 确保后台数据是最新的

export default async function AdminDashboard() {
  return (
    <div className="space-y-6">
      <DashboardLayout />
    </div>
  )
}
