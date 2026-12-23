import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Sidebar } from "@/components/dashboard/Sidebar";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }),
}));

describe("navegación del panel", () => {
  it("ofrece enlaces en español al perfil, clientes, pedidos y seguimientos", () => {
    render(<Sidebar />);

    expect(screen.getByRole("navigation", { name: "Navegación principal" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Perfil y contraseña" })).toHaveAttribute(
      "href",
      "/profile",
    );
    expect(screen.getByRole("link", { name: "Clientes" })).toHaveAttribute(
      "href",
      "/dashboard#clientes",
    );
    expect(screen.getByRole("link", { name: "Pedidos" })).toHaveAttribute(
      "href",
      "/dashboard#pedidos",
    );
    expect(screen.getByRole("link", { name: "Seguimientos" })).toHaveAttribute(
      "href",
      "/dashboard#seguimientos",
    );
  });
});
