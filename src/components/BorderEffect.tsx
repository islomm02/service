import React, { type ElementType,type ReactNode } from "react";
import clsx from "clsx";

type StarBorderProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  color?: string;
  speed?: string;
};

export default function StarBorder({
  as: Component = "div",
  children,
  className,
  color = "cyan",
  speed = "4s",
}: StarBorderProps) {
  return (
    <Component
      className={clsx(
        "relative inline-flex items-center justify-center rounded-xl p-[2px] overflow-hidden",
        className
      )}
    >
      {/* animated border */}
      <span
        className="absolute inset-0 rounded-xl animate-spin-slow"
        style={{
          background: `conic-gradient(${color}, transparent 75%)`,
          animationDuration: speed,
        }}
      />

      {/* ichki oq container (border oq qilib qora chiqmasligi uchun) */}
      <span className="relative z-10 w-full h-full rounded-xl bg-white">
        {children}
      </span>
    </Component>
  );
}
