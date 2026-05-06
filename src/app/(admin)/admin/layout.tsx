"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, ShoppingCart, Package, Settings, Store, Tags, LogOut } from "lucide-react"
import { signOut } from "next-auth/react"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/admin-login" })
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Sidebar */}
      <aside className="w-64 bg-background border-r border-border/50 hidden md:block">
        <div className="h-16 flex items-center px-6 border-b border-border/50">
          <Link href="/admin" className="flex items-center gap-2 font-bold text-lg tracking-wider text-primary">
            <Settings className="w-5 h-5" />
            后台管理
          </Link>
        </div>
        <nav className="p-4 space-y-2">
          <Link 
            href="/admin" 
            className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
              pathname === "/admin" 
                ? "bg-primary text-primary-foreground shadow-sm" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            数据概览
          </Link>
          <Link 
            href="/admin/orders" 
            className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
              pathname.startsWith("/admin/orders") 
                ? "bg-primary text-primary-foreground shadow-sm" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <ShoppingCart className="w-5 h-5" />
            订单管理
          </Link>
          <Link 
            href="/admin/products" 
            className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
              pathname.startsWith("/admin/products") 
                ? "bg-primary text-primary-foreground shadow-sm" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <Package className="w-5 h-5" />
            商品管理
          </Link>
          <Link 
            href="/admin/categories" 
            className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
              pathname.startsWith("/admin/categories") 
                ? "bg-primary text-primary-foreground shadow-sm" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            <Tags className="w-5 h-5" />
            分类管理
          </Link>
            <div className="pt-8 space-y-2">
              <Link 
                href="/" 
                className="flex items-center gap-3 px-3 py-2 rounded-md text-muted-foreground hover:text-primary transition-colors"
              >
                <Store className="w-5 h-5" />
                返回前台商城
              </Link>
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-muted-foreground hover:text-red-500 hover:bg-red-50/50 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                退出登录
              </button>
            </div>
          </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="h-16 bg-background border-b border-border/50 flex items-center justify-between px-4 md:hidden">
          <span className="font-bold text-primary">后台管理</span>
          <Link href="/" className="text-sm text-muted-foreground">
            返回商城
          </Link>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-4 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
