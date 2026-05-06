import { notFound } from "next/navigation"
import { ProductService } from "@/services/product"
import { CategoryService } from "@/services/category"
import { ProductForm } from "@/components/admin/product-form"
import { updateProduct } from "../../actions"

interface EditProductPageProps {
  params: Promise<{
    id: string
  }>
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params
  
  const [product, { data: categories }] = await Promise.all([
    ProductService.admin.getProductById(id),
    CategoryService.common.getAllCategories({ pageSize: 1000 })
  ])

  if (!product) {
    notFound()
  }

  return (
    <ProductForm 
      initialData={product}
      categories={categories}
      title="编辑商品"
      description="修改商品信息并保存。"
      onSubmit={updateProduct}
    />
  )
}