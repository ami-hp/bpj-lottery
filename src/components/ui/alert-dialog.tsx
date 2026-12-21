
"use client";

import * as AlertDialogPrimitive from "@radix-ui/react-alert-dialog";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

export const AlertDialog = AlertDialogPrimitive.Root;
export const AlertDialogTrigger = AlertDialogPrimitive.Trigger;
export const AlertDialogCancel = AlertDialogPrimitive.Cancel;
export const AlertDialogAction = AlertDialogPrimitive.Action;

type AlertDialogContentProps =
    ComponentProps<typeof AlertDialogPrimitive.Content>;

export function AlertDialogContent({
                                       className,
                                       children,
                                       ...props
                                   }: AlertDialogContentProps) {
    return (
        <AlertDialogPrimitive.Portal>
            <AlertDialogPrimitive.Overlay
                className="fixed inset-0 z-[110] bg-overlay/75 backdrop-blur-sm"
            />

            <AlertDialogPrimitive.Content
                className={cn(
                    "fixed left-1/2 top-1/2 z-[111] w-[calc(100%-32px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-surface p-6 shadow-2xl outline-none sm:max-w-md",
                    className
                )}
                {...props}
            >
                {children}
            </AlertDialogPrimitive.Content>
        </AlertDialogPrimitive.Portal>
    );
}

export const AlertDialogTitle = AlertDialogPrimitive.Title;
export const AlertDialogDescription =
    AlertDialogPrimitive.Description;
