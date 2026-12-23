import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/auth/callback/route";
import { PASSWORD_RECOVERY_COOKIE } from "@/lib/supabase/recovery-cookie";

const exchangeCodeForSession = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({
    auth: { exchangeCodeForSession },
  }),
}));

vi.mock("@/lib/supabase/config", () => ({
  getSupabaseConfig: () => ({
    url: "https://example.supabase.co",
    key: "public-test-key",
  }),
}));

describe("callback de autenticación", () => {
  beforeEach(() => exchangeCodeForSession.mockReset());

  it("marca la sesión y redirige solo para un enlace de recuperación válido", async () => {
    exchangeCodeForSession.mockResolvedValue({
      data: { redirectType: "recovery" },
      error: null,
    });

    const response = await GET(
      new NextRequest("https://crm.example.com/auth/callback?code=valid"),
    );

    expect(response.headers.get("location")).toBe(
      "https://crm.example.com/reset-password",
    );
    expect(response.cookies.get(PASSWORD_RECOVERY_COOKIE)?.value).toBe("verified");
    expect(response.cookies.get(PASSWORD_RECOVERY_COOKIE)?.httpOnly).toBe(true);
  });

  it("no marca una sesión de inicio de sesión común como recuperación", async () => {
    exchangeCodeForSession.mockResolvedValue({
      data: { redirectType: "sign-in" },
      error: null,
    });

    const response = await GET(
      new NextRequest("https://crm.example.com/auth/callback?code=valid"),
    );

    expect(response.headers.get("location")).toContain(
      "/reset-password?error=invalid_or_expired",
    );
    expect(response.cookies.get(PASSWORD_RECOVERY_COOKIE)?.value).toBe("");
  });
});
