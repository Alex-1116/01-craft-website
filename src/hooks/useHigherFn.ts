"use client"

import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * 延迟更新状态值（防抖值）
 * 适用场景：搜索框输入时，延迟触发 API 请求
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}

/**
 * 按固定频率更新状态值（节流值）
 * 适用场景：需要根据高频变动的值来渲染 UI，但又不希望渲染过于频繁
 */
export function useThrottle<T>(value: T, delay: number): T {
  const [throttledValue, setThrottledValue] = useState<T>(value)
  const lastUpdated = useRef<number>(Date.now())

  useEffect(() => {
    const now = Date.now()
    const timeSinceLastUpdate = now - lastUpdated.current

    if (timeSinceLastUpdate >= delay) {
      setThrottledValue(value)
      lastUpdated.current = now
    } else {
      const timer = setTimeout(() => {
        setThrottledValue(value)
        lastUpdated.current = Date.now()
      }, delay - timeSinceLastUpdate)

      return () => clearTimeout(timer)
    }
  }, [value, delay])

  return throttledValue
}

/**
 * 对函数进行防抖（Debounce Function）
 * 适用场景：输入框停止输入后才执行保存/搜索的函数调用
 */
export function useDebounceFn<T extends (...args: any[]) => any>(fn: T, delay: number) {
  const timeout = useRef<NodeJS.Timeout | null>(null)
  const fnRef = useRef(fn)

  useEffect(() => {
    fnRef.current = fn
  }, [fn])

  useEffect(() => {
    return () => {
      if (timeout.current) clearTimeout(timeout.current)
    }
  }, [])

  return useCallback((...args: Parameters<T>) => {
    if (timeout.current) clearTimeout(timeout.current)
    timeout.current = setTimeout(() => {
      fnRef.current(...args)
    }, delay)
  }, [delay])
}

/**
 * 对函数进行节流（Throttle Function）
 * 适用场景：防止按钮被连续高频点击、限制滚动事件的回调执行频率
 */
export function useThrottleFn<T extends (...args: any[]) => any>(fn: T, delay: number) {
  const lastCall = useRef(0)
  const timeout = useRef<NodeJS.Timeout | null>(null)
  const fnRef = useRef(fn)

  useEffect(() => {
    fnRef.current = fn
  }, [fn])

  useEffect(() => {
    return () => {
      if (timeout.current) clearTimeout(timeout.current)
    }
  }, [])

  return useCallback((...args: Parameters<T>) => {
    const now = Date.now()
    if (now - lastCall.current >= delay) {
      fnRef.current(...args)
      lastCall.current = now
    } else {
      if (timeout.current) clearTimeout(timeout.current)
      timeout.current = setTimeout(() => {
        fnRef.current(...args)
        lastCall.current = Date.now()
      }, delay - (now - lastCall.current))
    }
  }, [delay])
}
