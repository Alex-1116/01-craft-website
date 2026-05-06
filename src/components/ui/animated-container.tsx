"use client"

import { motion, HTMLMotionProps } from "framer-motion"

interface AnimatedContainerProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode
  delay?: number
  animation?: "fade" | "slideUp" | "slideRight" | "slideLeft"
}

export function AnimatedContainer({ 
  children, 
  delay = 0, 
  animation = "slideUp",
  ...props 
}: AnimatedContainerProps) {
  const variants = {
    fade: {
      hidden: { opacity: 0 },
      show: { opacity: 1 }
    },
    slideUp: {
      hidden: { opacity: 0, y: 30 },
      show: { opacity: 1, y: 0 }
    },
    slideRight: {
      hidden: { opacity: 0, x: -30 },
      show: { opacity: 1, x: 0 }
    },
    slideLeft: {
      hidden: { opacity: 0, x: 30 },
      show: { opacity: 1, x: 0 }
    }
  }

  return (
    <motion.div
      variants={variants[animation]}
      initial="hidden"
      animate="show"
      transition={{ duration: 0.6, ease: "easeOut", delay }}
      {...props}
    >
      {children}
    </motion.div>
  )
}