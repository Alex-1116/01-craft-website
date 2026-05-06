import { ProductService } from "@/services/product"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ImageWithFallback } from "@/components/basics/image-with-fallback"
import Link from "next/link"
import { Plus, Edit2, PowerOff, Power } from "lucide-react"
import { ProductStockBadge, ProductFeatureBadge, ProductPublishBadge } from "@/components/business/status-badges"
import { toggleProductPublishStatus } from "./actions"
import { Button } from "@/components/ui/button"
import { PublishConfirmDialog } from "@/components/admin/publish-confirm-dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export const revalidate = 0

export default async function AdminProductsPage() {
  // 后台查询不传 onlyPublished，获取所有商品
  const products = await ProductService.admin.getAllProducts()

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">商品管理</h1>
          <p className="text-muted-foreground mt-2">查看当前系统中的所有商品信息，或添加新的商品。</p>
        </div>
        <Link href="/admin/products/add">
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors flex items-center gap-2">
            <Plus className="w-4 h-4" />
            添加新商品
          </button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>所有商品 ({products.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px] sticky left-0 z-10 bg-inherit">序号</TableHead>
                  <TableHead>商品图片</TableHead>
                  <TableHead>商品名称</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead>价格</TableHead>
                  <TableHead>销量</TableHead>
                  <TableHead>库存</TableHead>
                  <TableHead className="text-center">商品属性</TableHead>
                  <TableHead className="text-center">上架状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                      暂无商品
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((product, index) => {
                    let images: string[] = []
                    try {
                      // 数据库里的 images 是 JSON 字符串格式
                      images = JSON.parse(product.images)
                    } catch (e) {
                      images = []
                    }
                    const mainImage = images[0] || '/images/placeholder.jpg'

                    return (
                      <TableRow key={product.id}>
                        <TableCell className="sticky left-0 z-10 font-medium text-muted-foreground bg-inherit">
                          {index + 1}
                        </TableCell>
                        <TableCell>
                          <div className="relative w-12 h-12 rounded-md overflow-hidden bg-muted">
                            <ImageWithFallback
                              src={mainImage}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {product.name}
                        </TableCell>
                        <TableCell>
                          <span className="bg-secondary px-2 py-1 rounded-md text-xs">
                            {/* @ts-ignore */}
                            {product.category?.name || product.categoryId}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-destructive">¥{product.price.toLocaleString()}</div>
                          {product.originalPrice && (
                            <div className="text-xs text-muted-foreground line-through">
                              ¥{product.originalPrice.toLocaleString()}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {product.sales}
                        </TableCell>
                        <TableCell>
                          <ProductStockBadge stock={product.stock} />
                        </TableCell>
                        <TableCell className="text-center">
                          <ProductFeatureBadge isFeatured={product.isFeatured} />
                        </TableCell>
                        <TableCell className="text-center">
                          <ProductPublishBadge isPublished={product.isPublished} />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <PublishConfirmDialog 
                              productId={product.id} 
                              isPublished={product.isPublished} 
                              onConfirm={toggleProductPublishStatus} 
                            />
                            <Link href={`/admin/products/edit/${product.id}`}>
                              <Button 
                                variant="outline"
                                size="sm"
                                className="h-8 px-3 cursor-pointer hover:bg-muted"
                              >
                                <Edit2 className="w-3.5 h-3.5 mr-1.5" />
                                编辑
                              </Button>
                            </Link>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
