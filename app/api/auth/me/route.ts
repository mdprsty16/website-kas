import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import type { ApiResponse, User } from "@/types";

export async function GET() {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json<ApiResponse>(
                { success: false, error: "Tidak terautentikasi" },
                { status: 401 }
            );
        }

        const userData: User = {
            id: session.id,
            username: session.username,
            name: session.name,
            role: session.role,
            createdAt: "", // Not stored in JWT
        };

        return NextResponse.json<ApiResponse<User>>({
            success: true,
            data: userData,
        });
    } catch (error) {
        console.error("Get session error:", error);
        return NextResponse.json<ApiResponse>(
            { success: false, error: "Terjadi kesalahan server" },
            { status: 500 }
        );
    }
}
