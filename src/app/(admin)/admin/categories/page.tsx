import { CategoryList } from "./category-list"

export default async function CategoriesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">分类管理</h1>
          <p className="text-muted-foreground mt-2">管理系统中的商品分类信息。</p>
        </div>
      </div>
      
      <CategoryList />
    </div>
  )
}
