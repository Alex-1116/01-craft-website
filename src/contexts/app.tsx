"use client"

import React, { createContext, useContext, useState, ReactNode } from 'react'

interface AppContextType {
  currency: string
  setCurrency: (currency: string) => void
  language: string
  setLanguage: (lang: string) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppContextProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState('CNY')
  const [language, setLanguage] = useState('zh-CN')

  return (
    <AppContext.Provider value={{ currency, setCurrency, language, setLanguage }}>
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppContextProvider')
  }
  return context
}
