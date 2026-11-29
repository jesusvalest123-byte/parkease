"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);

    try {
      const response = await fetch("/api/users/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("No fue posible cerrar la sesión.");
      }

      sessionStorage.removeItem("parkease_user");

      router.replace("/login");
      router.refresh();
    } catch {
      setLoading(false);
      alert("Ocurrió un error al cerrar sesión. Inténtalo nuevamente.");
    }
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-red-600 shadow-sm ring-1 ring-red-200 transition hover:bg-red-50 disabled:opacity-50"
    >
      {loading ? "Cerrando sesión..." : "Cerrar sesión"}
    </button>
  );
}
