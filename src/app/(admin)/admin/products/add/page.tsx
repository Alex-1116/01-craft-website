import { CategoryService } from "@/services/category"
import { ProductForm } from "@/components/admin/product-form"
import { createProduct } from "../actions"

export default async function AddProductPage() {
  const { data: categories } = await CategoryService.common.getAllCategories({ pageSize: 1000 })

  return (
    <ProductForm 
      title="添加新商品"
      description="填写商品信息以在商城中上架。"
      categories={categories}
      onSubmit={createProduct}
    />
  )
}
