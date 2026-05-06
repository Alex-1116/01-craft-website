"use client"

import { motion, Variants } from "framer-motion"
import { ProductCard } from "@/components/business/product-card"

interface Product {
  id: string
  name: string
  images: string
  price: number
  originalPrice: number | null
  sales?: number
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
}

export function ProductList({ products }: { products: Product[] }) {
  if (!products.length) {
    return (
      <motion.div 
        key="empty"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="py-20 text-center text-muted-foreground bg-card/50 rounded-2xl border border-border/50"
      >
        <p className="text-lg">暂无相关商品</p>
      </motion.div>
    )
  }

  // 生成唯一 key 以便在分类切换时重新触发动画
  const listKey = products.map(p => p.id).join('-')

  return (
    <motion.div 
      key={listKey}
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
      variants={containerVariants}
      initial="hidden"
      animate="show"
      viewport={{ once: true, margin: "-50px" }}
    >
      {products.map((product) => (
        <motion.div key={product.id} variants={itemVariants} className="h-full">
          <ProductCard {...product} />
        </motion.div>
      ))}
    </motion.div>
  )
}
