import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(req: NextRequest) {
  // Use a fallback secret for development if NEXTAUTH_SECRET is not set
  const secret = process.env.NEXTAUTH_SECRET || "default_development_secret_please_change"
  const token = await getToken({ req, secret })
  const { pathname } = req.nextUrl

  // 1. 保护后台路由
  if (pathname.startsWith('/admin')) {
    if (!token) {
      // 未登录，去后台专用登录页
      const loginUrl = new URL('/admin-login', req.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }
    if (token.role !== 'ADMIN') {
      // 登录了但不是管理员，拒绝访问，重定向到首页
      return NextResponse.redirect(new URL('/', req.url))
    }
  }

  // 2. 保护 C端需要登录的路由 (如结算、个人中心)
  const protectedRoutes = ['/checkout', '/profile', '/orders']
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
  
  if (isProtectedRoute && !token) {
    // 携带 callbackUrl，登录后跳回原页面
    return NextResponse.redirect(new URL(`/login?callbackUrl=${encodeURIComponent(pathname)}`, req.url))
  }

  // 3. 已登录用户禁止访问登录/注册页面
  const authRoutes = ['/login', '/register', '/admin-login']
  const isAuthRoute = authRoutes.some(route => pathname === route)

  if (isAuthRoute && token) {
    // 如果是管理员且在后台登录页，跳回后台；否则跳回首页
    if (token.role === 'ADMIN' && pathname === '/admin-login') {
      return NextResponse.redirect(new URL('/admin', req.url))
    }
    return NextResponse.redirect(new URL('/', req.url))
  }

  return NextResponse.next()
}

// 配置需要被中间件拦截的路由
export const config = {
  matcher: ['/admin/:path*', '/admin', '/checkout', '/profile', '/orders', '/login', '/register', '/admin-login'],
}
