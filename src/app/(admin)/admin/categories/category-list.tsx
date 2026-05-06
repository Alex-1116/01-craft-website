"use client"

import { useState } from "react"
import { Edit2, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createCategory, updateCategory, deleteCategory, batchDeleteCategoriesAction, getCategoriesAction } from "@/app/(admin)/admin/categories/actions"
import { useTable } from "@/components/blocks/dynamic-table/hooks/useTable"
import type { TableColumn } from "@/components/blocks/dynamic-table/types"

type Category = {
  id: number
  name: string
  sort: number
  createdAt: Date
  updatedAt: Date
}

export function CategoryList() {
  const [TableComponent, tableInstance] = useTable<Category>()
  
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectIds, setSelectIds] = useState<number[]>([])

  // Handle Add Form
  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsSubmitting(true)
    const formData = new FormData(e.currentTarget)
    const res = await createCategory(formData)

    if (res.success) {
      toast.success("分类添加成功")
      setIsAddOpen(false)
      tableInstance.reload()
    } else {
      toast.error(res.error || "添加失败")
    }
    setIsSubmitting(false)
  }

  // Handle Edit Form
  async function handleEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!currentCategory) return

    setIsSubmitting(true)
    const formData = new FormData(e.currentTarget)
    const res = await updateCategory(currentCategory.id, formData)

    if (res.success) {
      toast.success("分类更新成功")
      setIsEditOpen(false)
      tableInstance.reload()
    } else {
      toast.error(res.error || "更新失败")
    }
    setIsSubmitting(false)
  }

  // Handle Delete
  async function handleDelete() {
    if (selectIds.length === 0) return
    
    const res = selectIds.length === 1 
      ? await deleteCategory(selectIds[0])
      : await batchDeleteCategoriesAction(selectIds)

    if (res.success) {
      toast.success("分类删除成功")
      setSelectIds([])
      tableInstance.reload()
    } else {
      toast.error(res.error || "删除失败")
    }
  }

  const columns: TableColumn<Category>[] = [
    {
      key: "id",
      title: "ID",
      formItemProps: {
        label: "测试项2",
        type: "input",
        placeholder: "测试隐藏选项2"
      }
    },
    {
      key: "name",
      title: "分类名称",
      formItemProps: {
        label: "分类名称",
        type: "input",
        placeholder: "请输入分类名称"
      }
    },
    {
      key: "sort",
      title: "排序",
      formItemProps: {
        label: "状态",
        type: "select",
        options: [
          { label: "全部", value: "" },
          { label: "启用", value: "1" },
          { label: "禁用", value: "0" }
        ],
        placeholder: "请选择状态"
      }
    },
    {
      key: "createdAt",
      title: "创建时间",
      render: (value) => new Date(value as Date).toISOString().split('T')[0],
      formItemProps: {
        label: "创建时间",
        type: "dateRange",
        placeholder: "请选择时间"
      }
    },
    {
      key: "actions",
      title: "操作",
      fixed: "right",
      width: 170,
      formItemProps: {
        label: "测试项1",
        type: "input",
        placeholder: "测试隐藏选项1"
      },
      render: (_, record) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            className="px-3"
            onClick={() => {
              setCurrentCategory(record)
              setIsEditOpen(true)
            }}
          >
            <Edit2 className="w-3.5 h-3.5 mr-1" />
            编辑
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="px-3"
            onClick={() => setSelectIds([record.id])}
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            删除
          </Button>
        </div>
      )
    }
  ]

  const loadData = async (params: Record<string, any>) => {
    return await getCategoriesAction(params)
  }

  return (
    <>
      <TableComponent
        columns={columns}
        dataRequest={loadData}
        rowKey="id"
        selectable={true}
        showIndex={true}
        toolbar={{
          add: true,
          delete: true
        }}
        onAdd={() => setIsAddOpen(true)}
        onDelete={(rows) => setSelectIds(rows.map(r => r.id))}
        pagination={false}
        settings={{
          refresh: true,
          fullscreen: true,
          columnVisibility: true
        }}
      />

      {/* Add Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加新分类</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="name">分类名称 *</Label>
              <Input id="name" name="name" required placeholder="如：手串" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sort">排序 (数字越小越靠前)</Label>
              <Input id="sort" name="sort" type="number" defaultValue="0" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>取消</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "保存中..." : "保存"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑分类</DialogTitle>
          </DialogHeader>
          {currentCategory && (
            <form onSubmit={handleEdit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">分类名称 *</Label>
                <Input id="edit-name" name="name" required defaultValue={currentCategory.name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-sort">排序 (数字越小越靠前)</Label>
                <Input id="edit-sort" name="sort" type="number" defaultValue={currentCategory.sort} />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>取消</Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "保存中..." : "保存"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={selectIds.length > 0} onOpenChange={(open) => !open && setSelectIds([])}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除？</AlertDialogTitle>
            <AlertDialogDescription>
              此操作不可逆，删除后与该分类相关联的商品分类将保持原名，但不再受统一管理。确认继续？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

