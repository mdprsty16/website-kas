"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface SelectProps {
    label?: string;
    error?: string;
    children: ReactNode;
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    className?: string;
    disabled?: boolean;
    id?: string;
}

export default function Select({
    label,
    error,
    children,
    value,
    onChange,
    className,
    disabled,
    id,
}: SelectProps) {
    const selectId = id || label?.toLowerCase().replace(/\s/g, "-");

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={selectId}
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
                >
                    {label}
                </label>
            )}
            <select
                id={selectId}
                value={value}
                onChange={onChange}
                disabled={disabled}
                className={cn(
                    "w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white transition-all duration-200",
                    "focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                    error && "border-rose-500 focus:ring-rose-500",
                    className
                )}
            >
                {children}
            </select>
            {error && <p className="mt-1.5 text-sm text-rose-500">{error}</p>}
        </div>
    );
}
