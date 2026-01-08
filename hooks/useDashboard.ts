"use client";

import { useState, useCallback, useEffect } from "react";
import type { DashboardStats, ApiResponse } from "@/types";

export function useDashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch("/api/dashboard/stats");
            const data: ApiResponse<DashboardStats> = await res.json();

            if (data.success && data.data) {
                setStats(data.data);
            } else {
                setError(data.error || "Gagal memuat statistik");
            }
        } catch {
            setError("Terjadi kesalahan saat memuat data");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    return {
        stats,
        isLoading,
        error,
        refreshStats: fetchStats,
    };
}
