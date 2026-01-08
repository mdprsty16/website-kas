import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import type { ApiResponse, User } from "@/types";
import { Role } from "@/generated/prisma";

// PATCH - Update user (WALI_KELAS only)
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(["WALI_KELAS"]);
        const { id } = await params;
        const body = await request.json();
        const { name, role, password } = body;

        const updateData: { name?: string; role?: Role; password?: string } = {};
        if (name) updateData.name = name;
        if (role) updateData.role = role as Role;
        if (password) updateData.password = await hash(password, 12);

        const user = await prisma.user.update({
            where: { id },
            data: updateData,
            select: {
                id: true,
                username: true,
                name: true,
                role: true,
                createdAt: true,
            },
        });

        return NextResponse.json<ApiResponse<User>>({
            success: true,
            data: { ...user, createdAt: user.createdAt.toISOString() },
            message: "User berhasil diupdate",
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
        console.error("Update user error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}

// DELETE - Delete user (WALI_KELAS only)
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireRole(["WALI_KELAS"]);
        const { id } = await params;

        await prisma.user.delete({
            where: { id },
        });

        return NextResponse.json<ApiResponse>({
            success: true,
            message: "User berhasil dihapus",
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
        console.error("Delete user error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}
