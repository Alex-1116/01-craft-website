"use client"

import React, { Suspense, useState, useRef, useEffect } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { Menu, ShoppingBag, Settings, User, LogOut } from "lucide-react"
import { motion } from "framer-motion"
import { useSession, signOut } from "next-auth/react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/libs/utils"

function HeaderContent({ categories }: { categories: { name: string; href: string }[] }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentCategory = searchParams.get("category")
  const { data: session, status } = useSession()

  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const [scrolled, setScrolled] = useState(false)

  // 监听滚动事件，实现导航栏悬浮胶囊效果
  useEffect(() => { 
    let rafId: number | null = null; 
    let lastScrolled = scrolled; 

    const onScroll = () => { 
      // 当页面向下滚动超过 10px 时触发状态改变
      const isScrolled = window.scrollY > 10; 
      if (isScrolled === lastScrolled) return; 

      lastScrolled = isScrolled; 
      // 使用 requestAnimationFrame 节流，确保动画流畅且避免频繁触发渲染
      if (rafId == null) { 
        rafId = window.requestAnimationFrame(() => { 
          setScrolled(lastScrolled); 
          rafId = null; 
        }); 
      } 
    }; 

    // 初始检测，避免首屏刷新时状态不一致（例如已经在页面中间刷新）
    onScroll(); 
    window.addEventListener('scroll', onScroll, { passive: true }); 
    return () => { 
      window.removeEventListener('scroll', onScroll); 
      if (rafId != null) { 
        window.cancelAnimationFrame(rafId); 
      } 
    }; 
    // eslint-disable-next-line react-hooks/exhaustive-deps 
  }, []);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setUserMenuOpen(true)
  }

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setUserMenuOpen(false)
    }, 150)
  }

  // 判断是否为激活状态
  const isActive = (href: string) => {
    if (pathname !== "/") return false
    if (href === "/") return !currentCategory || currentCategory === "全部"
    return href === `/?category=${currentCategory}`
  }

  return (
    // 外层容器：始终保持 sticky 定位，高度为 64px（未滚动 64px，滚动时 56px + pt-2 即 8px = 64px），避免页面内容产生跳动
    <header className={cn(
      "sticky top-0 z-50 w-full transition-all duration-300 flex justify-center",
      scrolled
      ? "pt-4"
      : "border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    )}>
      {/* 内层悬浮胶囊：滚动时缩小宽度、高度并增加圆角和阴影；未滚动时占满全宽 */}
      <div className={cn(
        "transition-all duration-300 flex items-center px-4",
        scrolled 
          ? "h-14 w-[calc(100%-2rem)] max-w-5xl rounded-full bg-background/80 backdrop-blur-md shadow-md md:shadow-lg shadow-primary/10 border border-primary/10" 
          : "h-16 w-full container mx-auto"
      )}>
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <span className="hidden font-bold sm:inline-block text-xl tracking-widest text-primary">
              雅致工艺品
            </span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            {categories.map((category) => (
              <Link
                key={category.href}
                href={category.href}
                className={cn(
                  "transition-colors hover:text-primary relative py-1",
                  isActive(category.href)
                    ? "text-foreground font-semibold"
                    : "text-foreground/60"
                )}
              >
                {category.name}
                {isActive(category.href) && (
                  <motion.span
                    layoutId="navbar-indicator"
                    className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary rounded-full"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            ))}
          </nav>
        </div>
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="mr-2 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
              />
            }
          >
            <Menu className="h-6 w-6" />
            <span className="sr-only">Toggle Menu</span>
          </SheetTrigger>
          <SheetContent side="left" className="flex flex-col border-r-primary/10">
            <Link href="/" className="flex items-center space-x-2 px-2">
              <span className="font-bold text-2xl font-serif tracking-widest text-primary">雅致工艺品</span>
            </Link>
            <div className="flex flex-col space-y-2 px-1">
              {categories.map((category) => (
                <Link
                  key={category.href}
                  href={category.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "group relative flex items-center justify-between transition-colors active:scale-[0.98]",
                    isActive(category.href)
                      ? "text-primary"
                      : "text-foreground/70 hover:text-primary"
                  )}
                >
                  <div className="flex items-center space-x-3 z-10">
                    {/* 菱形装饰点，契合东方美学 */}
                    <div className={cn(
                      "w-1.5 h-1.5 rotate-45 transition-all duration-300",
                      isActive(category.href) ? "bg-primary scale-100" : "bg-transparent scale-0 group-hover:bg-primary/40 group-hover:scale-100"
                    )} />
                    <span className={cn(
                      "text-base tracking-widest z-10",
                      isActive(category.href) ? "font-serif font-semibold" : "font-medium"
                    )}>
                      {category.name}
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {/* 底部装饰 */}
            <div className="mt-auto mb-6 px-4">
              <div className="w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent mb-6"></div>
              <p className="text-center text-xs text-muted-foreground/50 font-serif tracking-widest">
                传承东方美学
              </p>
            </div>
          </SheetContent>
        </Sheet>
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            {/* Can add search here if needed */}
          </div>
          <nav className="flex items-center space-x-2">
            {/* Login / User Status */}
            {status === "loading" ? (
              <div className="h-10 w-10 animate-pulse rounded-full bg-muted"></div>
            ) : session ? (
              <div onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
                <DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen}>
                  <DropdownMenuTrigger render={
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                      <Avatar className="h-10 w-10 border border-primary/20">
                        <AvatarImage src="" alt={session.user?.name || "User avatar"} />
                        <AvatarFallback className="bg-primary/5 text-primary font-serif">
                          {session.user?.name?.charAt(0).toUpperCase() || "雅"}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  } />
                  <DropdownMenuContent
                    className="w-40 p-1.5 bg-background/80 backdrop-blur-xl shadow-lg rounded-lg"
                    align="end"
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="font-normal px-2 py-1.5">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none font-serif tracking-wide text-primary">
                            {session.user?.name || "雅致来客"}
                          </p>
                          <p className="text-[11px] leading-none text-muted-foreground/80">
                            {session.user?.email || "欢迎探索东方美学"}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator className="bg-primary/10 mx-1 my-1" />

                    <div>
                      {session.user?.role === "ADMIN" && (
                        <>
                          <DropdownMenuItem
                            className="cursor-pointer rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-primary/5 focus:bg-primary/5 focus:text-primary"
                            render={<Link href="/admin" className="w-full flex items-center" />}
                          >
                            <Settings className="mr-2 h-3.5 w-3.5 text-primary/70" />
                            <span className="font-medium tracking-wide">后台管理</span>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-primary/10 mx-1 my-1" />
                        </>
                      )}

                      <DropdownMenuItem
                        className="cursor-pointer rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-primary/5 focus:bg-primary/5 focus:text-primary"
                        render={<Link href="/orders" className="w-full flex items-center" />}
                      >
                        <ShoppingBag className="mr-2 h-3.5 w-3.5 text-primary/70" />
                        <span className="font-medium tracking-wide">我的订单</span>
                      </DropdownMenuItem>
                    </div>

                    <DropdownMenuSeparator className="bg-primary/10 mx-1 my-1" />

                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive cursor-pointer w-full flex items-center rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-destructive/5 focus:bg-destructive/10"
                      onClick={() => signOut({ callbackUrl: "/" })}
                    >
                      <LogOut className="mr-2 h-3.5 w-3.5" />
                      <span className="font-medium tracking-wide">退出登录</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-accent hover:text-accent-foreground h-10 px-4 text-muted-foreground"
              >
                <User className="h-5 w-5 mr-2" />
                登录/注册
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}

export function Header({ categories }: { categories: { name: string; href: string }[] }) {
  return (
    <Suspense fallback={<header className="sticky top-0 z-50 w-full h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60" />}>
      <HeaderContent categories={categories} />
    </Suspense>
  )
}

