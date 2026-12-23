import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { PASSWORD_RECOVERY_COOKIE } from "@/lib/supabase/recovery-cookie";

export async function GET(request: NextRequest) {
  const url = request.nextUrl.clone();
  const code = url.searchParams.get("code");

  if (code) {
    const response = NextResponse.redirect(new URL("/reset-password", url.origin));
    const { url: supabaseUrl, key } = getSupabaseConfig();
    const supabase = createServerClient(
      supabaseUrl,
      key,
      {
        cookies: {
          getAll: () => request.cookies.getAll(),
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options),
            );
          },
        },
      },
    );
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && "redirectType" in data && data.redirectType === "recovery") {
      response.cookies.set(PASSWORD_RECOVERY_COOKIE, "verified", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 300,
      });
      return response;
    }
  }

  url.pathname = "/reset-password";
  url.search = "";
  url.searchParams.set("error", "invalid_or_expired");
  const response = NextResponse.redirect(url);
  response.cookies.set(PASSWORD_RECOVERY_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
