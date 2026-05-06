"use server"

import { CategoryService } from "@/services/category"
import { revalidatePath } from "next/cache"

export async function getCategoriesAction(params?: Record<string, any>) {
  try {
    const query = params?.name as string | undefined
    const page = params?.pageNum ? parseInt(params.pageNum as string, 10) : 1
    const pageSize = params?.pageSize ? parseInt(params.pageSize as string, 10) : 10

    const { data, total } = await CategoryService.common.getAllCategories({
      query,
      page,
      pageSize
    })
    
    return { data, total }
  } catch (error) {
    console.error("Failed to fetch categories:", error)
    return { data: [], total: 0 }
  }
}

export async function createCategory(formData: FormData) {
  const name = formData.get("name") as string
  const sort = parseInt((formData.get("sort") as string) || "0")

  if (!name) {
    return { success: false, error: "分类名称不能为空" }
  }

  try {
    const existing = await CategoryService.admin.getCategoryByName(name)
    if (existing) {
      return { success: false, error: "该分类已存在" }
    }

    await CategoryService.admin.createCategory({ name, sort })
    revalidatePath("/admin/categories")
    return { success: true }
  } catch (error) {
    return { success: false, error: "创建分类失败" }
  }
}

export async function updateCategory(id: number, formData: FormData) {
  const name = formData.get("name") as string
  const sort = parseInt((formData.get("sort") as string) || "0")

  if (!name) {
    return { success: false, error: "分类名称不能为空" }
  }

  try {
    const existing = await CategoryService.admin.checkNameExists(name, id)
    if (existing) {
      return { success: false, error: "该分类名称已存在" }
    }

    await CategoryService.admin.updateCategory(id, { name, sort })
    revalidatePath("/admin/categories")
    revalidatePath("/admin/products")
    revalidatePath("/")
    return { success: true }
  } catch (error) {
    return { success: false, error: "更新分类失败" }
  }
}

export async function deleteCategory(id: number) {
  try {
    // 检查是否有商品使用此分类
    const category = await CategoryService.common.getCategoryById(id)
    if (!category) {
      return { success: false, error: "分类不存在" }
    }

    const productsCount = await CategoryService.admin.getProductCount(id)

    if (productsCount > 0) {
      return { success: false, error: `无法删除：该分类下还有 ${productsCount} 个商品` }
    }

    await CategoryService.admin.deleteCategory(id)
    revalidatePath("/admin/categories")
    return { success: true }
  } catch (error) {
    return { success: false, error: "删除分类失败" }
  }
}

export async function batchDeleteCategoriesAction(ids: number[]) {
  if (!ids || ids.length === 0) {
    return { success: false, error: "未选择要删除的分类" }
  }

  try {
    const productsCount = await CategoryService.admin.getProductCountByCategories(ids)

    if (productsCount > 0) {
      return { success: false, error: `无法删除：选中的分类中还有关联的商品` }
    }

    await CategoryService.admin.batchDeleteCategories(ids)
    revalidatePath("/admin/categories")
    return { success: true }
  } catch (error) {
    return { success: false, error: "批量删除分类失败" }
  }
}
