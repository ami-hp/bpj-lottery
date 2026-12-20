
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type ButtonVariant =
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "danger";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
}

const variants: Record<ButtonVariant, string> = {
    primary:
        "bg-primary text-primary-foreground hover:bg-primary-strong",

    secondary:
        "bg-surface-elevated text-foreground hover:bg-surface-hover",

    outline:
        "border border-border bg-transparent text-foreground hover:border-border-strong hover:bg-surface-hover",

    ghost:
        "bg-transparent text-muted hover:bg-surface-hover hover:text-foreground",

    danger:
        "bg-danger/10 text-danger hover:bg-danger/20",
};

const sizes: Record<ButtonSize, string> = {
    sm: "h-9 gap-2 rounded-lg px-3 text-xs",
    md: "h-10 gap-2 rounded-xl px-4 text-sm",
    lg: "h-12 gap-2 rounded-xl px-5 text-sm",
    icon: "size-10 rounded-xl",
};

export function Button({
                           variant = "primary",
                           size = "md",
                           className,
                           type = "button",
                           ...props
                       }: ButtonProps) {
    return (
        <button
            type={type}
            className={cn(
                "inline-flex shrink-0 items-center justify-center font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50",
                variants[variant],
                sizes[size],
                className
            )}
            {...props}
        />
    );
}
