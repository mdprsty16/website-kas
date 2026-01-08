"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface TableProps {
    children: ReactNode;
    className?: string;
}

export default function Table({ children, className }: TableProps) {
    return (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table
                className={cn(
                    "w-full text-left text-sm text-slate-600 dark:text-slate-300",
                    className
                )}
            >
                {children}
            </table>
        </div>
    );
}

interface TableHeaderProps {
    children: ReactNode;
    className?: string;
}

export function TableHeader({ children, className }: TableHeaderProps) {
    return (
        <thead
            className={cn(
                "bg-slate-50 dark:bg-slate-800/50 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400",
                className
            )}
        >
            {children}
        </thead>
    );
}

interface TableBodyProps {
    children: ReactNode;
    className?: string;
}

export function TableBody({ children, className }: TableBodyProps) {
    return (
        <tbody className={cn("divide-y divide-slate-200 dark:divide-slate-800", className)}>
            {children}
        </tbody>
    );
}

interface TableRowProps {
    children: ReactNode;
    className?: string;
    onClick?: () => void;
}

export function TableRow({ children, className, onClick }: TableRowProps) {
    return (
        <tr
            onClick={onClick}
            className={cn(
                "bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors",
                onClick && "cursor-pointer",
                className
            )}
        >
            {children}
        </tr>
    );
}

interface TableHeadProps {
    children: ReactNode;
    className?: string;
}

export function TableHead({ children, className }: TableHeadProps) {
    return (
        <th className={cn("px-6 py-4 font-semibold", className)}>{children}</th>
    );
}

interface TableCellProps {
    children: ReactNode;
    className?: string;
}

export function TableCell({ children, className }: TableCellProps) {
    return <td className={cn("px-6 py-4", className)}>{children}</td>;
}
