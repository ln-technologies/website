"use client";

import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <MotionConfig reducedMotion="user">
      <div key={pathname} className="route-frame">
        <div className="route-content">{children}</div>
      </div>
    </MotionConfig>
  );
}
