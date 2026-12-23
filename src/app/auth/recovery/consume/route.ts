import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { PASSWORD_RECOVERY_COOKIE } from "@/lib/supabase/recovery-cookie";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.set(PASSWORD_RECOVERY_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return new NextResponse(null, {
    status: 204,
    headers: { "Cache-Control": "no-store" },
  });
}
