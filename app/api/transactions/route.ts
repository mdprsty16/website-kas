import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireRole } from "@/lib/auth";
import type { ApiResponse, Transaction } from "@/types";

// GET - List transactions with filters
export async function GET(request: Request) {
    try {
        const session = await requireAuth();
        const { searchParams } = new URL(request.url);

        const month = searchParams.get("month");
        const year = searchParams.get("year");
        const type = searchParams.get("type") as "PEMASUKAN" | "PENGELUARAN" | null;
        const studentId = searchParams.get("studentId");

        // Build where clause
        const where: {
            type?: "PEMASUKAN" | "PENGELUARAN";
            studentId?: string;
            date?: { gte: Date; lt: Date };
        } = {};

        if (type) where.type = type;
        if (studentId) where.studentId = studentId;

        // Filter by month/year
        if (month && year) {
            const startDate = new Date(parseInt(year), parseInt(month), 1);
            const endDate = new Date(parseInt(year), parseInt(month) + 1, 1);
            where.date = { gte: startDate, lt: endDate };
        }

        const transactions = await prisma.transaction.findMany({
            where,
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

        // For SISWA, only show their own transactions or class expenses
        const filteredTransactions =
            session.role === "SISWA"
                ? transactions.filter(
                    (t) => t.studentId === session.id || t.type === "PENGELUARAN"
                )
                : transactions;

        return NextResponse.json<ApiResponse<Transaction[]>>({
            success: true,
            data: filteredTransactions.map((t) => ({
                ...t,
                date: t.date.toISOString(),
                inputBy: t.inputBy
                    ? { ...t.inputBy, createdAt: "" }
                    : undefined,
                student: t.student ? { ...t.student, createdAt: "" } : null,
            })),
        });
    } catch (error) {
        if (error instanceof Error && error.message === "Unauthorized") {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Tidak terautentikasi" },
                { status: 401 }
            );
        }
        console.error("Get transactions error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}

// POST - Create transaction (BENDAHARA only)
export async function POST(request: Request) {
    try {
        const session = await requireRole(["BENDAHARA"]);
        const body = await request.json();
        const { type, amount, description, studentId, proofImage } = body;

        if (!type || !amount || !description) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Tipe, jumlah, dan deskripsi wajib diisi" },
                { status: 400 }
            );
        }

        if (type === "PEMASUKAN" && !studentId) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Pilih siswa untuk pemasukan" },
                { status: 400 }
            );
        }

        const transaction = await prisma.transaction.create({
            data: {
                type,
                amount: parseInt(amount),
                description,
                studentId: type === "PEMASUKAN" ? studentId : null,
                proofImage: proofImage || null,
                inputById: session.id,
            },
            include: {
                inputBy: {
                    select: { id: true, username: true, name: true, role: true },
                },
                student: {
                    select: { id: true, username: true, name: true, role: true },
                },
            },
        });

        return NextResponse.json<ApiResponse<Transaction>>(
            {
                success: true,
                data: {
                    ...transaction,
                    date: transaction.date.toISOString(),
                    inputBy: transaction.inputBy
                        ? { ...transaction.inputBy, createdAt: "" }
                        : undefined,
                    student: transaction.student
                        ? { ...transaction.student, createdAt: "" }
                        : null,
                },
                message: "Transaksi berhasil dicatat",
            },
            { status: 201 }
        );
    } catch (error) {
        if (error instanceof Error) {
            if (error.message === "Unauthorized") {
                return NextResponse.json<ApiResponse>(
                    { success: false, error: "Tidak terautentikasi" },
                    { status: 401 }
                );
            }
            if (error.message === "Forbidden") {
                return NextResponse.json<ApiResponse>(
                    { success: false, error: "Akses ditolak" },
                    { status: 403 }
                );
            }
        }
        console.error("Create transaction error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}
