"use server"

import { AuthService } from "@/services/auth"
import bcrypt from "bcryptjs"

export async function registerUser(formData: FormData) {
  try {
    const username = formData.get("username") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string

    // 1. 基础校验
    if (!username || !password || !confirmPassword) {
      return { success: false, error: "请填写带星号的必填项" }
    }
    
    if (username.length < 3) {
      return { success: false, error: "用户名至少需要3个字符" }
    }

    if (password.length < 6) {
      return { success: false, error: "密码至少需要6个字符" }
    }

    if (password !== confirmPassword) {
      return { success: false, error: "两次输入的密码不一致" }
    }

    // 2. 检查用户名是否已存在
    const existingUser = await AuthService.getUserByUsername(username)

    if (existingUser) {
      return { success: false, error: "该用户名已被注册" }
    }

    // 3. 检查邮箱是否已存在 (如果提供了邮箱)
    if (email) {
      const existingEmail = await AuthService.getUserByEmail(email)
      if (existingEmail) {
        return { success: false, error: "该邮箱已被注册" }
      }
    }

    // 4. 密码加密
    const hashedPassword = await bcrypt.hash(password, 10)

    // 5. 写入数据库
    await AuthService.createUser({
      username,
      email: email || null,
      password: hashedPassword,
      role: "USER" // 强制为普通用户
    })

    return { success: true }
  } catch (error) {
    console.error('Registration error:', error)
    return { success: false, error: "注册失败，请稍后再试或联系客服" }
  }
}