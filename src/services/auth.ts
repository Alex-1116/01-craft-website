import { prisma } from "@/libs/db"
import { Prisma as PrismaTypes } from "@prisma/client"

export class AuthService {
  /**
   * 通过用户名查找用户
   */
  static async getUserByUsername(username: string) {
    return await prisma.user.findUnique({
      where: { username },
    })
  }

  /**
   * 通过邮箱查找用户
   */
  static async getUserByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
    })
  }

  /**
   * 创建新用户
   */
  static async createUser(data: PrismaTypes.UserCreateInput) {
    return await prisma.user.create({
      data,
    })
  }
}