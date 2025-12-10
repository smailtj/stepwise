// src/components/ui/input.tsx
import * as React from "react";
import { cn } from "./utils";

function Input({
  className,
  type,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn("ios-input", className)}
      {...props}
    />
  );
}

export { Input };
