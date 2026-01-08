import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import type { ApiResponse, DashboardStats, Transaction } from "@/types";

export async function GET() {
    try {
        const session = await requireAuth();

        // Get current month boundaries
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

        // Get all transactions for totals
        const allTransactions = await prisma.transaction.findMany({
            include: {
                inputBy: {
                    select: { id: true, username: true, name: true, role: true },
                },
                student: {
                    select: { id: true, username: true, name: true, role: true },
                },
            },
            orderBy: { date: "desc" },
        });

        // Calculate total saldo
        const totalPemasukan = allTransactions
            .filter((t) => t.type === "PEMASUKAN")
            .reduce((sum, t) => sum + t.amount, 0);

        const totalPengeluaran = allTransactions
            .filter((t) => t.type === "PENGELUARAN")
            .reduce((sum, t) => sum + t.amount, 0);

        const totalSaldo = totalPemasukan - totalPengeluaran;

        // Calculate this month's transactions
        const thisMonthTransactions = allTransactions.filter((t) => {
            const date = new Date(t.date);
            return date >= startOfMonth && date < endOfMonth;
        });

        const pemasukanBulanIni = thisMonthTransactions
            .filter((t) => t.type === "PEMASUKAN")
            .reduce((sum, t) => sum + t.amount, 0);

        const pengeluaranBulanIni = thisMonthTransactions
            .filter((t) => t.type === "PENGELUARAN")
            .reduce((sum, t) => sum + t.amount, 0);

        // For SISWA, calculate their personal savings
        let tabunganPribadi: number | undefined;
        if (session.role === "SISWA") {
            tabunganPribadi = allTransactions
                .filter((t) => t.type === "PEMASUKAN" && t.studentId === session.id)
                .reduce((sum, t) => sum + t.amount, 0);
        }

        // Get recent 5 transactions
        const recentTransactions = allTransactions.slice(0, 5).map((t) => ({
            ...t,
            date: t.date.toISOString(),
            inputBy: t.inputBy ? { ...t.inputBy, createdAt: "" } : undefined,
            student: t.student ? { ...t.student, createdAt: "" } : null,
        })) as Transaction[];

        const stats: DashboardStats = {
            totalSaldo,
            pemasukanBulanIni,
            pengeluaranBulanIni,
            tabunganPribadi,
            recentTransactions,
        };

        return NextResponse.json<ApiResponse<DashboardStats>>({
            success: true,
            data: stats,
        });
    } catch (error) {
        if (error instanceof Error && error.message === "Unauthorized") {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Tidak terautentikasi" },
                { status: 401 }
            );
        }
        console.error("Get dashboard stats error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}
