"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface CardProps {
    className?: string;
    children: ReactNode;
    variant?: "default" | "gradient-green" | "gradient-red" | "gradient-blue";
}

export default function Card({
    className,
    children,
    variant = "default",
}: CardProps) {
    const variantStyles = {
        default:
            "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800",
        "gradient-green":
            "bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-0",
        "gradient-red":
            "bg-gradient-to-br from-rose-500 to-red-600 text-white border-0",
        "gradient-blue":
            "bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0",
    };

    return (
        <div
            className={cn(
                "rounded-2xl p-6 shadow-lg",
                variantStyles[variant],
                className
            )}
        >
            {children}
        </div>
    );
}

interface CardHeaderProps {
    className?: string;
    children: ReactNode;
}

export function CardHeader({ className, children }: CardHeaderProps) {
    return <div className={cn("mb-4", className)}>{children}</div>;
}

interface CardTitleProps {
    className?: string;
    children: ReactNode;
}

export function CardTitle({ className, children }: CardTitleProps) {
    return (
        <h3 className={cn("text-lg font-semibold", className)}>{children}</h3>
    );
}

interface CardDescriptionProps {
    className?: string;
    children: ReactNode;
}

export function CardDescription({ className, children }: CardDescriptionProps) {
    return (
        <p className={cn("text-sm opacity-80", className)}>{children}</p>
    );
}

interface CardContentProps {
    className?: string;
    children: ReactNode;
}

export function CardContent({ className, children }: CardContentProps) {
    return <div className={cn("", className)}>{children}</div>;
}
