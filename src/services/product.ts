import { prisma } from "@/libs/db"
import { Product, Prisma } from "@prisma/client"

export const ProductService = {
  common: {},

  admin: {
    /** 获取所有商品（后台管理用，按创建时间倒序） */
    async getAllProducts() {
      return await prisma.product.findMany({
        orderBy: { createdAt: 'desc' },
        include: { category: true }
      })
    },

    /** 获取指定商品详情（包括未上架的） */
    async getProductById(id: string) {
      return await prisma.product.findUnique({
        where: { id },
        include: { category: true }
      })
    },

    /** 创建商品 */
    async createProduct(data: Prisma.ProductUncheckedCreateInput) {
      return await prisma.product.create({ data })
    },

    /** 更新商品 */
    async updateProduct(id: string, data: Prisma.ProductUncheckedUpdateInput) {
      return await prisma.product.update({
        where: { id },
        data
      })
    },

    /** 切换商品上架状态 */
    async togglePublishStatus(id: string, currentStatus: boolean) {
      return await prisma.product.update({
        where: { id },
        data: { isPublished: !currentStatus }
      })
    }
  },

  client: {
    /** 获取精选商品（首页 Banner 用，只查已上架） */
    async getFeaturedProducts(take: number = 6) {
      return await prisma.product.findMany({
        where: { isFeatured: true, isPublished: true },
        include: { category: true },
        take,
      })
    },

    /** 搜索/筛选商品（前端列表用，只查已上架） */
    async searchProducts(categoryName?: string, q?: string) {
      const whereClause: any = { isPublished: true }
      
      if (categoryName && categoryName !== "全部") {
        whereClause.category = { name: categoryName }
      }
      
      if (q) {
        whereClause.OR = [
          { name: { contains: q } },
          { description: { contains: q } }
        ]
      }

      return await prisma.product.findMany({
        where: Object.keys(whereClause).length > 0 ? whereClause : undefined,
        include: { category: true },
        orderBy: { createdAt: "desc" },
      })
    },
    
    /** 获取指定商品详情（强制校验 isPublished: true） */
    async getProductById(id: string) {
      return await prisma.product.findFirst({
        where: { id, isPublished: true },
        include: { category: true }
      })
    }
  }
}