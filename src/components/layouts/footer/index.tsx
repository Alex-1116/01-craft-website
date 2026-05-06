import Link from "next/link"
import { ThemeSwitcher } from "@/components/basics/theme/theme-switcher"

export function Footer() {
  return (
    <footer className="border-t bg-background mt-auto">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-lg font-semibold tracking-widest text-primary mb-4">雅致工艺品</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              致力于传承与发扬东方美学，为您甄选精简、精美、易用的传统工艺好物。
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-4">关于我们</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="#" className="hover:text-primary transition-colors">
                  品牌故事
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-primary transition-colors">
                  工艺传承
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-4">联系方式</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>客服电话：400-888-8888</li>
              <li>工作时间：周一至周日 9:00-18:00</li>
              <li>邮箱：service@yazhicraft.com</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t flex flex-col md:flex-row items-center justify-between text-xs text-muted-foreground gap-4 md:gap-0">
          <p>&copy; {new Date().getFullYear()} 雅致工艺品. 保留所有权利。</p>
          <ThemeSwitcher />
        </div>
      </div>
    </footer>
  )
}
