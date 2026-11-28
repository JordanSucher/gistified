import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../api/auth/[...nextauth]/authOptions";

// Returns the signed-in user's id, or null when nobody is signed in.
export async function getSignedInUserId() {
    const session = await getServerSession(authOptions)
    return session?.user?.id ?? null
}

export function unauthorized() {
    return NextResponse.json({ success: false, error: "Sign in required" }, { status: 401 })
}

// Only plain http(s) URLs may be fetched on a user's behalf.
export function isHttpUrl(value) {
    try {
        const url = new URL(value)
        return url.protocol === "https:" || url.protocol === "http:"
    } catch {
        return false
    }
}
