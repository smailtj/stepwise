// src/components/ui/button.tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot@1.1.2";
import { cn } from "./utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
  variant?: "primary" | "secondary" | "destructive" | "ghost" | "outline";
};

const base =
  "ios-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[rgba(10,132,255,.25)]";

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary: "ios-btn-primary",
  secondary: "ios-btn-secondary",
  destructive: "ios-btn-danger",
  ghost: "bg-transparent text-ios-label",
  outline: "bg-transparent text-ios-label border border-[rgba(0,0,0,0.06)]",
};

export function Button({
  asChild,
  className,
  variant = "primary",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp className={cn(base, variants[variant], className)} {...props} />
  );
}
