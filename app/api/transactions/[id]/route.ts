import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import type { ApiResponse, Transaction } from "@/types";

// PATCH - Update transaction (BENDAHARA only)
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(["BENDAHARA"]);
        const { id } = await params;
        const body = await request.json();
        const { amount, description, proofImage } = body;

        const updateData: {
            amount?: number;
            description?: string;
            proofImage?: string;
        } = {};
        if (amount !== undefined) updateData.amount = parseInt(amount);
        if (description !== undefined) updateData.description = description;
        if (proofImage !== undefined) updateData.proofImage = proofImage;

        const transaction = await prisma.transaction.update({
            where: { id },
            data: updateData,
            include: {
                inputBy: {
                    select: { id: true, username: true, name: true, role: true },
                },
                student: {
                    select: { id: true, username: true, name: true, role: true },
                },
            },
        });

        return NextResponse.json<ApiResponse<Transaction>>({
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
            message: "Transaksi berhasil diupdate",
        });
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
        console.error("Update transaction error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}

// DELETE - Delete transaction (BENDAHARA only)
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(["BENDAHARA"]);
        const { id } = await params;

        await prisma.transaction.delete({
            where: { id },
        });

        return NextResponse.json<ApiResponse>({
            success: true,
            message: "Transaksi berhasil dihapus",
        });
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
        console.error("Delete transaction error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}
