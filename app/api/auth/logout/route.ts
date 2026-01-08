import { NextResponse } from "next/server";
import type { ApiResponse } from "@/types";

export async function POST() {
    const response = NextResponse.json<ApiResponse>({
        success: true,
        message: "Logout berhasil",
    });

    response.cookies.set("token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 0,
        path: "/",
    });

    return response;
}
