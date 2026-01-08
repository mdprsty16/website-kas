"use client";

import { useState, useCallback } from "react";
import type { Transaction, TransactionFilter, ApiResponse } from "@/types";

export function useTransactions() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchTransactions = useCallback(async (filter?: TransactionFilter) => {
        setIsLoading(true);
        setError(null);

        try {
            const params = new URLSearchParams();
            if (filter?.month !== undefined) params.set("month", filter.month.toString());
            if (filter?.year !== undefined) params.set("year", filter.year.toString());
            if (filter?.type) params.set("type", filter.type);
            if (filter?.studentId) params.set("studentId", filter.studentId);

            const res = await fetch(`/api/transactions?${params.toString()}`);
            const data: ApiResponse<Transaction[]> = await res.json();

            if (data.success && data.data) {
                setTransactions(data.data);
            } else {
                setError(data.error || "Gagal memuat transaksi");
            }
        } catch {
            setError("Terjadi kesalahan saat memuat data");
        } finally {
            setIsLoading(false);
        }
    }, []);

    const createTransaction = useCallback(
        async (data: {
            type: "PEMASUKAN" | "PENGELUARAN";
            amount: number;
            description: string;
            studentId?: string;
            proofImage?: string;
        }) => {
            setIsLoading(true);
            setError(null);

            try {
                const res = await fetch("/api/transactions", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                });
                const result: ApiResponse<Transaction> = await res.json();

                if (result.success && result.data) {
                    setTransactions((prev) => [result.data!, ...prev]);
                    return { success: true };
                } else {
                    setError(result.error || "Gagal membuat transaksi");
                    return { success: false, error: result.error };
                }
            } catch {
                setError("Terjadi kesalahan");
                return { success: false, error: "Terjadi kesalahan" };
            } finally {
                setIsLoading(false);
            }
        },
        []
    );

    const updateTransaction = useCallback(
        async (
            id: string,
            data: { amount?: number; description?: string; proofImage?: string }
        ) => {
            setIsLoading(true);
            setError(null);

            try {
                const res = await fetch(`/api/transactions/${id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(data),
                });
                const result: ApiResponse<Transaction> = await res.json();

                if (result.success && result.data) {
                    setTransactions((prev) =>
                        prev.map((t) => (t.id === id ? result.data! : t))
                    );
                    return { success: true };
                } else {
                    setError(result.error || "Gagal mengupdate transaksi");
                    return { success: false, error: result.error };
                }
            } catch {
                setError("Terjadi kesalahan");
                return { success: false, error: "Terjadi kesalahan" };
            } finally {
                setIsLoading(false);
            }
        },
        []
    );

    const deleteTransaction = useCallback(async (id: string) => {
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch(`/api/transactions/${id}`, {
                method: "DELETE",
            });
            const result: ApiResponse = await res.json();

            if (result.success) {
                setTransactions((prev) => prev.filter((t) => t.id !== id));
                return { success: true };
            } else {
                setError(result.error || "Gagal menghapus transaksi");
                return { success: false, error: result.error };
            }
        } catch {
            setError("Terjadi kesalahan");
            return { success: false, error: "Terjadi kesalahan" };
        } finally {
            setIsLoading(false);
        }
    }, []);

    return {
        transactions,
        isLoading,
        error,
        fetchTransactions,
        createTransaction,
        updateTransaction,
        deleteTransaction,
    };
}
