import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signToken } from "@/lib/auth";
import type { ApiResponse, User } from "@/types";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { username, password } = body;

        if (!username || !password) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Username dan password wajib diisi" },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { username },
        });

        if (!user) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Username atau password salah" },
                { status: 401 }
            );
        }

        const isValid = await compare(password, user.password);
        if (!isValid) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Username atau password salah" },
                { status: 401 }
            );
        }

        const token = await signToken({
            id: user.id,
            username: user.username,
            name: user.name,
            role: user.role,
        });

        const userData: User = {
            id: user.id,
            username: user.username,
            name: user.name,
            role: user.role,
            createdAt: user.createdAt.toISOString(),
        };

        const response = NextResponse.json<ApiResponse<User>>(
            { success: true, data: userData, message: "Login berhasil" },
            { status: 200 }
        );

        response.cookies.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: "/",
        });

        return response;
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}
