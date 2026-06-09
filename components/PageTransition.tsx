"use client";

import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

// Fast fade-in on route change. We intentionally dropped the exit animation and
// `AnimatePresence mode="wait"`: waiting for the old page to fully fade out
// before the new one entered added a ~180ms "page freeze" to every click. Now
// the new page paints immediately (keyed on pathname) and fades in over 120ms,
// so navigation feels instant. The Navbar and the persistent Spline background
// live in the root layout, outside this, so they never re-mount on navigation.
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.12, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
