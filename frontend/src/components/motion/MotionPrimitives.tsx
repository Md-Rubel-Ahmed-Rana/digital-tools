"use client";

import React, { useEffect, useRef, useState } from "react";
import { animate, motion, type HTMLMotionProps } from "framer-motion";
import { formatBdt } from "@/apps/hisably/utils/money";
import { cn } from "@/lib/utils";

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export function FadeInView({
  children,
  className,
  delay = 0,
  y = 18,
  x = 0,
  duration = 0.5,
  ...props
}: HTMLMotionProps<"div"> & {
  delay?: number;
  y?: number;
  x?: number;
  duration?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration, delay, ease: MOTION_EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className,
  staggerDelay = 0.06,
  delayChildren = 0.04,
  immediate = false,
  ...props
}: HTMLMotionProps<"div"> & {
  staggerDelay?: number;
  delayChildren?: number;
  immediate?: boolean;
}) {
  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren,
      },
    },
  };

  if (immediate) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={variants}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={variants}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  y = 16,
  ...props
}: HTMLMotionProps<"div"> & { y?: number }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.45, ease: MOTION_EASE },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function HoverLift({
  children,
  className,
  y = -4,
  scale = 1.01,
  ...props
}: HTMLMotionProps<"div"> & { y?: number; scale?: number }) {
  return (
    <motion.div
      whileHover={{ y, scale }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={cn("h-full", className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function FloatAmbient({
  children,
  className,
  distance = 8,
  duration = 5,
  ...props
}: HTMLMotionProps<"div"> & { distance?: number; duration?: number }) {
  return (
    <motion.div
      animate={{ y: [-distance / 2, distance / 2, -distance / 2] }}
      transition={{
        duration,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function PageTransition({
  children,
  className,
  ...props
}: HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: MOTION_EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedBdt({
  value,
  showSign = false,
  className,
}: {
  value: number;
  showSign?: boolean;
  className?: string;
}) {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const prevRef = useRef<number>(0);

  useEffect(() => {
    const start = prevRef.current;
    prevRef.current = value;

    const controls = animate(start, value, {
      duration: 0.65,
      ease: MOTION_EASE,
      onUpdate(latest) {
        setDisplayValue(Math.round(latest * 100) / 100);
      },
      onComplete() {
        setDisplayValue(value);
      },
    });

    return () => controls.stop();
  }, [value]);

  return (
    <span className={className}>{formatBdt(displayValue, showSign)}</span>
  );
}
