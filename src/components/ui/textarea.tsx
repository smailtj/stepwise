// src/components/ui/textarea.tsx
import * as React from "react";
import { cn } from "./utils";

function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "ios-input min-h-[110px] align-top bg-white",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
