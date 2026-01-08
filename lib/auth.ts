import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || "default-secret-please-change"
);

export interface JWTPayload {
    id: string;
    username: string;
    name: string;
    role: "SISWA" | "BENDAHARA" | "WALI_KELAS";
}

export async function signToken(payload: JWTPayload): Promise<string> {
    return new SignJWT({ ...payload })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        return payload as unknown as JWTPayload;
    } catch {
        return null;
    }
}

export async function getSession(): Promise<JWTPayload | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return null;
    return verifyToken(token);
}

export async function requireAuth(): Promise<JWTPayload> {
    const session = await getSession();
    if (!session) {
        throw new Error("Unauthorized");
    }
    return session;
}

export async function requireRole(
    allowedRoles: ("SISWA" | "BENDAHARA" | "WALI_KELAS")[]
): Promise<JWTPayload> {
    const session = await requireAuth();
    if (!allowedRoles.includes(session.role)) {
        throw new Error("Forbidden");
    }
    return session;
}
