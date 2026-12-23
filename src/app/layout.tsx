import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CRM | Gestión de clientes",
  description: "Aplicación demostrativa de CRM con gestión segura de contraseñas",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
