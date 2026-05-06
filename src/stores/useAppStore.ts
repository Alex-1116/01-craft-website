"use client"

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export type ViewMode = 'grid' | 'list'

interface AppState {
  // 偏好设置
  language: string
  currency: string
  
  // 商品列表页的视图模式：网格模式(grid) 或 列表模式(list)
  // 用于让用户在浏览商品时切换并记住他们喜欢的排版方式
  productViewMode: ViewMode
  
  // 行为配置
  animationsEnabled: boolean // 是否开启全站动画（给低配设备的降级选项）

  // 操作方法
  setLanguage: (language: string) => void
  setCurrency: (currency: string) => void
  
  // 切换商品视图模式的方法
  setProductViewMode: (mode: ViewMode) => void
  toggleAnimations: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // 默认状态
      language: 'zh-CN',
      currency: 'CNY',
      productViewMode: 'grid',
      animationsEnabled: true,

      // 更新方法
      setLanguage: (language) => set({ language }),
      setCurrency: (currency) => set({ currency }),
      setProductViewMode: (productViewMode) => set({ productViewMode }),
      toggleAnimations: () => set((state) => ({ animationsEnabled: !state.animationsEnabled })),
    }),
    {
      name: 'bbt-craft-app-prefs', // 存储在 localStorage 中的键名
      storage: createJSONStorage(() => localStorage),
      // 设置 skipHydration 为 true 是为了防止 Next.js 服务端渲染(SSR)的默认值
      // 和客户端 localStorage 读取的值不一致，导致 Hydration Error (水合错误)
      skipHydration: true,
    }
  )
)
