"use client"

import { motion } from "framer-motion"

export function SectionTitle({ title }: { title: string }) {
  return (
    <motion.div 
      className="flex items-center mb-8"
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true, margin: "-100px" }}
    >
      <h2 className="text-2xl md:text-3xl font-bold tracking-widest text-foreground">
        {title}
      </h2>
      <motion.div 
        className="ml-6 flex-1 h-px bg-border/80 origin-left"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        viewport={{ once: true }}
      />
    </motion.div>
  )
}