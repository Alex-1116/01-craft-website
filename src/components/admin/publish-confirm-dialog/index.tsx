"use client"

import { useState } from "react"
import { Power, PowerOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface PublishConfirmDialogProps {
  productId: string
  isPublished: boolean
  onConfirm: (id: string, currentStatus: boolean) => Promise<void>
}

export function PublishConfirmDialog({ productId, isPublished, onConfirm }: PublishConfirmDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)

  const handleConfirm = async () => {
    setIsPending(true)
    try {
      await onConfirm(productId, isPublished)
      setIsOpen(false)
    } catch (error) {
      console.error(error)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogTrigger render={
        <Button 
          type="button"
          variant="outline"
          size="sm"
          className={isPublished 
            ? "h-8 px-3 text-muted-foreground hover:text-orange-600 hover:border-orange-200 hover:bg-orange-50 cursor-pointer" 
            : "h-8 px-3 text-emerald-600 border-emerald-200 hover:bg-emerald-50 cursor-pointer"}
        >
          {isPublished ? (
            <><PowerOff className="w-3.5 h-3.5 mr-1.5" /> 下架</>
          ) : (
            <><Power className="w-3.5 h-3.5 mr-1.5" /> 上架</>
          )}
        </Button>
      } />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            确认{isPublished ? "下架" : "上架"}该商品吗？
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isPublished 
              ? "下架后，该商品将不会在前台商城展示，用户也无法购买。" 
              : "上架后，该商品将立即在前台商城展示，并允许用户购买。"}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>取消</AlertDialogCancel>
          <AlertDialogAction 
            onClick={(e) => {
              e.preventDefault()
              handleConfirm()
            }}
            disabled={isPending}
            className={isPublished ? "bg-orange-600 hover:bg-orange-700" : "bg-emerald-600 hover:bg-emerald-700"}
          >
            {isPending ? "处理中..." : "确认"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
