import { prisma } from "@/libs/db"
import { Category, Prisma } from "@prisma/client"

export const CategoryService = {
  common: {
    /** 获取单个分类信息 */
    async getCategoryById(id: number): Promise<Category | null> {
      return await prisma.category.findUnique({
        where: { id }
      })
    },
    
    /** 获取所有分类（支持分页和名称搜索） */
    async getAllCategories(params?: {
      query?: string;
      page?: number;
      pageSize?: number;
    }): Promise<{ data: Category[]; total: number }> {
      const { query, page = 1, pageSize = 10 } = params || {};
      const where = query ? { name: { contains: query } } : undefined;

      const [data, total] = await Promise.all([
        prisma.category.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * pageSize,
          take: pageSize
        }),
        prisma.category.count({ where })
      ]);

      return { data, total };
    }
  },
  
  admin: {
    /** 根据名称获取分类 */
    async getCategoryByName(name: string): Promise<Category | null> {
      return await prisma.category.findUnique({
        where: { name }
      })
    },

    /** 检查分类名称是否存在（排除自身） */
    async checkNameExists(name: string, excludeId: number): Promise<boolean> {
      const existing = await prisma.category.findFirst({
        where: { name, NOT: { id: excludeId } }
      })
      return !!existing
    },

    /** 获取分类下的商品数量 */
    async getProductCount(categoryId: number): Promise<number> {
      return await prisma.product.count({
        where: { categoryId }
      })
    },

    /** 获取多个分类下的商品数量 */
    async getProductCountByCategories(categoryIds: number[]): Promise<number> {
      return await prisma.product.count({
        where: { categoryId: { in: categoryIds } }
      })
    },

    /** 创建分类 */
    async createCategory(data: Prisma.CategoryCreateInput): Promise<Category> {
      return await prisma.category.create({ data })
    },

    /** 更新分类 */
    async updateCategory(id: number, data: Prisma.CategoryUpdateInput): Promise<Category> {
      return await prisma.category.update({
        where: { id },
        data
      })
    },

    /** 删除分类 */
    async deleteCategory(id: number): Promise<Category> {
      return await prisma.category.delete({
        where: { id }
      })
    },

    /** 批量删除分类 */
    async batchDeleteCategories(ids: number[]): Promise<Prisma.BatchPayload> {
      return await prisma.category.deleteMany({
        where: { id: { in: ids } }
      })
    }
  },

  client: {}
}