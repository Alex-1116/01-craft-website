"use server"

import { ProductService } from "@/services/product"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function createProduct(formData: FormData) {
  try {
    // 解析表单数据
    const name = formData.get("name") as string
    const categoryId = parseInt(formData.get("categoryId") as string)
    const priceStr = formData.get("price") as string
    const originalPriceStr = formData.get("originalPrice") as string
    const stockStr = formData.get("stock") as string
    const salesStr = formData.get("sales") as string
    const description = formData.get("description") as string
    const content = formData.get("content") as string
    const imagesStr = formData.get("images") as string
    const isFeatured = formData.get("isFeatured") === "on"
    const isPublished = formData.get("isPublished") === "on"
    
    if (!name || isNaN(categoryId) || !priceStr || !imagesStr) {
      return { success: false, error: "请填写所有必填项（名称、分类、价格、图片）" }
    }

    // 数据类型转换
    const price = parseFloat(priceStr)
    const originalPrice = originalPriceStr ? parseFloat(originalPriceStr) : null
    const stock = stockStr ? parseInt(stockStr, 10) : 100
    const sales = salesStr ? parseInt(salesStr, 10) : 0
    
    // 处理图片URL，转换为 JSON 字符串格式存入数据库
    const imageArray = imagesStr.split(',').map(url => url.trim()).filter(url => url.length > 0)
    if (imageArray.length === 0) {
      return { success: false, error: "请提供至少一张有效的图片链接" }
    }

    // 调用 Service 层写入数据库
    await ProductService.admin.createProduct({
      name,
      categoryId,
      price,
      originalPrice,
      stock,
      sales,
      description,
      content,
      images: JSON.stringify(imageArray),
      isFeatured,
      isPublished,
    })

  } catch (error) {
    console.error('Failed to create product:', error)
    return { success: false, error: "商品创建失败，请检查输入或联系管理员" }
  }

  // 成功后重新验证列表页并重定向
  revalidatePath('/admin/products')
  revalidatePath('/') // 首页也可能需要更新
  redirect('/admin/products')
}

export async function updateProduct(formData: FormData) {
  try {
    const id = formData.get("id") as string
    if (!id) return { success: false, error: "缺少商品ID" }

    // 解析表单数据
    const name = formData.get("name") as string
    const categoryId = parseInt(formData.get("categoryId") as string)
    const priceStr = formData.get("price") as string
    const originalPriceStr = formData.get("originalPrice") as string
    const stockStr = formData.get("stock") as string
    const salesStr = formData.get("sales") as string
    const description = formData.get("description") as string
    const content = formData.get("content") as string
    const imagesStr = formData.get("images") as string // 逗号分隔的URL
    const isFeatured = formData.get("isFeatured") === "on"
    const isPublished = formData.get("isPublished") === "on"
    
    // 基础验证
    if (!name || isNaN(categoryId) || !priceStr || !imagesStr) {
      return { success: false, error: "请填写所有必填项（名称、分类、价格、图片）" }
    }

    // 数据类型转换
    const price = parseFloat(priceStr)
    const originalPrice = originalPriceStr ? parseFloat(originalPriceStr) : null
    const stock = stockStr ? parseInt(stockStr, 10) : 100
    const sales = salesStr ? parseInt(salesStr, 10) : 0
    
    // 处理图片URL，转换为 JSON 字符串格式存入数据库
    const imageArray = imagesStr.split(',').map(url => url.trim()).filter(url => url.length > 0)
    if (imageArray.length === 0) {
      return { success: false, error: "请提供至少一张有效的图片链接" }
    }

    // 调用 Service 层更新数据库
    await ProductService.admin.updateProduct(id, {
      name,
      categoryId,
      price,
      originalPrice,
      stock,
      sales,
      description,
      content,
      images: JSON.stringify(imageArray),
      isFeatured,
      isPublished,
    })

  } catch (error) {
    console.error('Failed to update product:', error)
    return { success: false, error: "商品更新失败，请检查输入或联系管理员" }
  }

  // 成功后重新验证并重定向
  revalidatePath('/admin/products')
  revalidatePath(`/products/${formData.get("id")}`)
  revalidatePath('/') 
  redirect('/admin/products')
}

export async function toggleProductPublishStatus(id: string, currentStatus: boolean) {
  try {
    await ProductService.admin.togglePublishStatus(id, currentStatus)
    
    revalidatePath('/admin/products')
    revalidatePath('/') 
    revalidatePath(`/products/${id}`)
    
  } catch (error) {
    console.error('Failed to toggle product status:', error)
  }
}
