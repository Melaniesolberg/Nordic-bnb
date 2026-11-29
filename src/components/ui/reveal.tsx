"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "span";
  once?: boolean;
  /**
   * For content at the top of the page: the same rise-in, done in CSS so it
   * starts with the first paint instead of waiting for JavaScript.
   */
  immediate?: boolean;
}

export default function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  once = true,
  immediate = false,
}: RevealProps) {
  const prefersReduced = useReducedMotion();

  if (immediate) {
    return (
      <div className={cn("rise-in", className)} style={{ "--rise-delay": `${delay}s`, "--rise-y": `${y}px` } as React.CSSProperties}>
        {children}
      </div>
    );
  }

  const variants: Variants = {
    hidden: { opacity: 0, y: prefersReduced ? 0 : y },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <motion.div
      className={cn(className)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, margin: "-10% 0px -10% 0px" }}
      variants={variants}
    >
      {children}
    </motion.div>
  );
}
