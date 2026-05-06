"use client"

import { create } from 'zustand'

interface UIState {
  isMobileMenuOpen: boolean
  isSearchOpen: boolean
  toggleMobileMenu: () => void
  setMobileMenuOpen: (isOpen: boolean) => void
  toggleSearch: () => void
  setSearchOpen: (isOpen: boolean) => void
  closeAll: () => void
}

export const useUIStore = create<UIState>()((set) => ({
  isMobileMenuOpen: false,
  isSearchOpen: false,
  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  setMobileMenuOpen: (isOpen) => set({ isMobileMenuOpen: isOpen }),
  toggleSearch: () => set((state) => ({ isSearchOpen: !state.isSearchOpen })),
  setSearchOpen: (isOpen) => set({ isSearchOpen: isOpen }),
  closeAll: () => set({ isMobileMenuOpen: false, isSearchOpen: false }),
}))
