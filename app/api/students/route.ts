import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import type { ApiResponse, User } from "@/types";

// GET - Get all students (for BENDAHARA dropdown)
export async function GET() {
    try {
        await requireRole(["BENDAHARA", "WALI_KELAS"]);

        const students = await prisma.user.findMany({
            where: { role: "SISWA" },
            select: {
                id: true,
                username: true,
                name: true,
                role: true,
                createdAt: true,
            },
            orderBy: { name: "asc" },
        });

        return NextResponse.json<ApiResponse<User[]>>({
            success: true,
            data: students.map((s) => ({
                ...s,
                createdAt: s.createdAt.toISOString(),
            })),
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
        console.error("Get students error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}
