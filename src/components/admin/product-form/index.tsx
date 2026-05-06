"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronLeft, Save, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import { ImageUploader } from "@/components/admin/image-uploader"
import { ImageWithFallback } from "@/components/basics/image-with-fallback"

type Product = {
  id?: string
  name: string
  categoryId: number
  price: number
  originalPrice?: number | null
  stock: number
  isFeatured: boolean
  isPublished: boolean
  images: string
  description?: string | null
  content?: string | null
}

interface ProductFormProps {
  initialData?: Product | null
  categories?: { id: number, name: string }[]
  onSubmit: (formData: FormData) => Promise<{ success: boolean; error?: string } | void>
  title: string
  description: string
}

export function ProductForm({ initialData, categories, onSubmit, title, description }: ProductFormProps) {
  // 解析初始图片
  let defaultImages = ""
  if (initialData?.images) {
    try {
      const parsed = JSON.parse(initialData.images)
      defaultImages = Array.isArray(parsed) ? parsed.join(", ") : initialData.images
    } catch {
      defaultImages = initialData.images
    }
  }

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [richContent, setRichContent] = useState<string>(initialData?.content || "")
  const [imagesStr, setImagesStr] = useState<string>(defaultImages)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    // 如果有初始数据ID，说明是编辑模式，带上ID
    if (initialData?.id) {
      formData.append("id", initialData.id)
    }
    
    // 添加富文本内容
    formData.append("content", richContent)

    const result = await onSubmit(formData)
    
    // 如果 result 有返回，说明报错了（因为成功会直接 redirect）
    if (result && result.error) {
      setError(result.error)
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/admin/products">
          <Button variant="outline" size="icon" type="button">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground mt-2">{description}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>基础信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">商品名称 *</Label>
                <Input id="name" name="name" defaultValue={initialData?.name} placeholder="例如：极品小叶紫檀手串" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="categoryId">商品分类 *</Label>
                <select 
                  id="categoryId" 
                  name="categoryId" 
                  defaultValue={initialData?.categoryId || ""}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                >
                  <option value="">请选择分类</option>
                  {categories && categories.length > 0 ? (
                    categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))
                  ) : (
                    <>
                      <option value="1">手串</option>
                      <option value="2">茶具</option>
                      <option value="3">香道</option>
                      <option value="4">摆件</option>
                      <option value="5">装饰画</option>
                    </>
                  )}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">当前售价 (¥) *</Label>
                <Input id="price" name="price" type="number" step="0.01" min="0" defaultValue={initialData?.price} placeholder="0.00" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="originalPrice">原价/划线价 (¥) (可选)</Label>
                <Input id="originalPrice" name="originalPrice" type="number" step="0.01" min="0" defaultValue={initialData?.originalPrice || ""} placeholder="0.00" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stock">库存数量 <span className="text-red-500">*</span></Label>
                <Input id="stock" name="stock" type="number" min="0" defaultValue={initialData?.stock ?? 0} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sales">基础销量</Label>
                <Input id="sales" name="sales" type="number" min="0" defaultValue={(initialData as { sales?: number })?.sales ?? 0} placeholder="可设置虚拟初始销量" />
              </div>

              <div className="space-y-4 flex flex-col justify-center">
                <Label className="mb-2">其他设置</Label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" name="isFeatured" defaultChecked={initialData?.isFeatured} className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary" />
                  <span className="text-sm font-medium">设为主推商品 (在首页轮播图展示)</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" name="isPublished" defaultChecked={initialData ? initialData.isPublished : true} className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary" />
                  <span className="text-sm font-medium">立即上架 (允许用户在商城中购买)</span>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <div className="space-y-4">
                <Label htmlFor="images">图片上传与管理 *</Label>
                <ImageUploader 
                  onUploadSuccess={(url: string) => {
                    setImagesStr(prev => prev ? `${prev}, ${url}` : url)
                  }}
                />
                
                {imagesStr && (
                  <div className="flex flex-wrap gap-3 mt-4">
                    {imagesStr.split(',').map((url, i) => {
                      const trimmedUrl = url.trim()
                      if (!trimmedUrl) return null
                      return (
                        <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden border shadow-sm bg-muted group">
                          <ImageWithFallback src={trimmedUrl} alt={`preview ${i}`} fill className="object-cover" />
                          <button
                            type="button"
                            className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-destructive"
                            onClick={() => {
                              const newUrls = imagesStr.split(',').map(u => u.trim()).filter((u, idx) => i !== idx && u)
                              setImagesStr(newUrls.join(', '))
                            }}
                            title="移除图片"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
                
                <div className="pt-2">
                  <Label htmlFor="images" className="text-xs text-muted-foreground mb-2 block">手动编辑外链图片 URL（多个链接请用逗号隔开）</Label>
                  <Textarea 
                    id="images" 
                    name="images" 
                    value={imagesStr}
                    onChange={(e) => setImagesStr(e.target.value)}
                    placeholder="输入或粘贴图片 URL" 
                    required 
                    className="h-16 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">简短描述（用于列表和卡片）</Label>
              <Textarea 
                id="description" 
                name="description" 
                defaultValue={initialData?.description || ""}
                placeholder="描述一下这个商品的材质、工艺、寓意等..." 
                className="h-20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">详细介绍（图文混排富文本）</Label>
              <RichTextEditor 
                value={richContent} 
                onChange={setRichContent} 
                placeholder="在此编辑更详细的商品介绍，支持图文混排..."
              />
            </div>

            <div className="pt-4 flex justify-end gap-4">
              <Link href="/admin/products">
                <Button variant="outline" type="button" disabled={isSubmitting}>取消</Button>
              </Link>
              <Button type="submit" disabled={isSubmitting}>
                <Save className="w-4 h-4 mr-2" />
                {isSubmitting ? "保存中..." : "保存商品"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}