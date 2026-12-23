import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/components/auth/LoginForm";

const signInWithPassword = vi.fn();
const push = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createSupabaseBrowserClient: () => ({
    auth: { signInWithPassword },
  }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
  useSearchParams: () => ({ get: () => null }),
}));

describe("LoginForm", () => {
  beforeEach(() => {
    signInWithPassword.mockReset();
    push.mockReset();
  });

  it("muestra validaciones cuando los campos están vacíos", async () => {
    render(<LoginForm />);
    await userEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    expect(await screen.findByText("El correo electrónico es obligatorio.")).toBeInTheDocument();
  });

  it("inicia sesión y redirige al dashboard", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    render(<LoginForm />);
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "crm@example.com");
    await userEvent.type(screen.getByLabelText("Contraseña"), "ClaveSegura123");
    await userEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    expect(signInWithPassword).toHaveBeenCalledWith({
      email: "crm@example.com",
      password: "ClaveSegura123",
    });
    expect(push).toHaveBeenCalledWith("/dashboard");
  });

  it("muestra un error para credenciales inválidas", async () => {
    signInWithPassword.mockResolvedValue({ error: new Error("Credenciales inválidas") });
    render(<LoginForm />);
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "crm@example.com");
    await userEvent.type(screen.getByLabelText("Contraseña"), "ClaveSegura123");
    await userEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("correo o la contraseña no son válidos");
  });
});
