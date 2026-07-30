import { motion } from "framer-motion";
import type { ComponentProps, ReactNode } from "react";

type Props = ComponentProps<typeof motion.button> & { children: ReactNode; tone?: "primary" | "secondary" | "soft" };

export function GameButton({ children, tone = "primary", className = "", ...props }: Props) {
  return <motion.button whileHover={{ y: -3, scale: 1.01 }} whileTap={{ y: 1, scale: .97 }} className={`game-button ${tone} ${className}`} {...props}>{children}</motion.button>;
}
