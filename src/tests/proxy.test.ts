import { NextRequest, NextResponse } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { proxy } from "@/proxy";

const getUser = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getUser } }),
}));

vi.mock("@/lib/supabase/config", () => ({
  getSupabaseConfig: () => ({
    url: "https://example.supabase.co",
    key: "public-test-key",
  }),
}));

describe("proxy de autenticación", () => {
  beforeEach(() => getUser.mockReset());

  it("lleva al dashboard a un usuario autenticado que abre login", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "usuario-1" } } });

    const response = await proxy(
      new NextRequest("https://crm.example.com/login"),
    );

    expect(response).toBeInstanceOf(NextResponse);
    expect(response.headers.get("location")).toBe(
      "https://crm.example.com/dashboard",
    );
  });

  it("permite el acceso directo al dashboard con sesión", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "usuario-1" } } });

    const response = await proxy(
      new NextRequest("https://crm.example.com/dashboard"),
    );

    expect(response.headers.get("location")).toBeNull();
  });

  it("conserva la protección de dashboard para usuarios sin sesión", async () => {
    getUser.mockResolvedValue({ data: { user: null } });

    const response = await proxy(
      new NextRequest("https://crm.example.com/dashboard"),
    );

    expect(response.headers.get("location")).toBe(
      "https://crm.example.com/login?next=%2Fdashboard",
    );
  });
});
