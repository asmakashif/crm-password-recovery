"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Alert } from "@/components/ui/Alert";

export function LogoutButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function logout() {
    setIsSubmitting(true);
    setError("");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        setError("No se pudo cerrar la sesión. Inténtalo de nuevo.");
        return;
      }
      router.refresh();
      router.replace("/login");
    } catch {
      setError("No se pudo cerrar la sesión. Inténtalo de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      {error && <div className="mb-2"><Alert type="error">{error}</Alert></div>}
      <button onClick={logout} disabled={isSubmitting} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 disabled:opacity-60">
        <LogOut size={18} />
        {isSubmitting ? "Cerrando sesión..." : "Cerrar sesión"}
      </button>
    </>
  );
}
