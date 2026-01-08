import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import type { ApiResponse, User } from "@/types";

// GET - List all users (WALI_KELAS only)
export async function GET() {
    try {
        await requireRole(["WALI_KELAS"]);

        const users = await prisma.user.findMany({
            select: {
                id: true,
                username: true,
                name: true,
                role: true,
                createdAt: true,
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json<ApiResponse<User[]>>({
            success: true,
            data: users.map((u) => ({
                ...u,
                createdAt: u.createdAt.toISOString(),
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
        console.error("Get users error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}

// POST - Create new user (WALI_KELAS only)
export async function POST(request: Request) {
    try {
        await requireRole(["WALI_KELAS"]);

        const body = await request.json();
        const { username, password, name, role } = body;

        if (!username || !password || !name || !role) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Semua field wajib diisi" },
                { status: 400 }
            );
        }

        const existingUser = await prisma.user.findUnique({
            where: { username },
        });

        if (existingUser) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Username sudah digunakan" },
                { status: 400 }
            );
        }

        const hashedPassword = await hash(password, 12);

        const user = await prisma.user.create({
            data: {
                username,
                password: hashedPassword,
                name,
                role,
            },
            select: {
                id: true,
                username: true,
                name: true,
                role: true,
                createdAt: true,
            },
        });

        return NextResponse.json<ApiResponse<User>>(
            {
                success: true,
                data: { ...user, createdAt: user.createdAt.toISOString() },
                message: "User berhasil dibuat",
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
        console.error("Create user error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}
