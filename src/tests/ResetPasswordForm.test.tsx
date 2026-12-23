import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

const getSession = vi.fn();
const updateUser = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createSupabaseBrowserClient: () => ({
    auth: { getSession, updateUser },
  }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => ({ get: () => null }),
}));

describe("ResetPasswordForm", () => {
  beforeEach(() => {
    getSession.mockReset();
    updateUser.mockReset();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
  });

  it("rechaza sesiones sin una marca de callback de recuperación", async () => {
    render(<ResetPasswordForm recoverySessionVerified={false} />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "El enlace ha caducado o no es válido.",
    );
    expect(getSession).not.toHaveBeenCalled();
    expect(updateUser).not.toHaveBeenCalled();
  });

  it("rechaza enlaces caducados y no llama a updateUser", async () => {
    getSession.mockResolvedValue({ data: { session: null }, error: null });
    render(<ResetPasswordForm recoverySessionVerified />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "El enlace ha caducado o no es válido.",
    );
    expect(updateUser).not.toHaveBeenCalled();
  });

  it("actualiza la contraseña solo con una sesión de recuperación válida", async () => {
    getSession.mockResolvedValue({
      data: { session: { user: { id: "usuario-1" } } },
      error: null,
    });
    updateUser.mockResolvedValue({ error: null });
    render(<ResetPasswordForm recoverySessionVerified />);

    await userEvent.type(await screen.findByLabelText("Nueva contraseña"), "NuevaClave123");
    await userEvent.type(screen.getByLabelText("Confirmar contraseña"), "NuevaClave123");
    await userEvent.click(screen.getByRole("button", { name: "Actualizar contraseña" }));

    expect(updateUser).toHaveBeenCalledWith({ password: "NuevaClave123" });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Contraseña actualizada correctamente.",
    );
  });

  it("muestra en español el rechazo de contraseña débil de Supabase", async () => {
    getSession.mockResolvedValue({
      data: { session: { user: { id: "usuario-1" } } },
      error: null,
    });
    updateUser.mockResolvedValue({
      error: { code: "weak_password" },
    });
    render(<ResetPasswordForm recoverySessionVerified />);

    await userEvent.type(await screen.findByLabelText("Nueva contraseña"), "NuevaClave123");
    await userEvent.type(screen.getByLabelText("Confirmar contraseña"), "NuevaClave123");
    await userEvent.click(screen.getByRole("button", { name: "Actualizar contraseña" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "La nueva contraseña no es lo suficientemente segura.",
    );
  });
});
