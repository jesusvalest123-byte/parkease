"use client";

import { useEffect, useState } from "react";

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  created_at: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await fetch("/api/admin/users");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "No se pudieron consultar los usuarios");
        }

        setUsers(data.users || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Ocurrió un error inesperado"
        );
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, []);

  const roleName = (role: string) => {
    switch (role) {
      case "driver":
        return "Conductor";
      case "owner":
        return "Propietario";
      case "admin":
        return "Administrador";
      default:
        return role;
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6">
          <a
            href="/admin/dashboard"
            className="text-sm font-medium text-blue-700 hover:underline"
          >
            ← Volver al panel
          </a>

          <h1 className="mt-4 text-3xl font-bold text-gray-900">
            Usuarios registrados
          </h1>

          <p className="mt-2 text-gray-600">
            Consulta los usuarios registrados en ParkEase.
          </p>
        </div>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          {loading ? (
            <p className="text-gray-600">Cargando usuarios...</p>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : users.length === 0 ? (
            <p className="text-gray-600">No hay usuarios registrados.</p>
          ) : (
            <>
              <p className="mb-4 font-semibold text-gray-800">
                Total de usuarios: {users.length}
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-100 text-gray-700">
                    <tr>
                      <th className="p-3">Nombre</th>
                      <th className="p-3">Correo</th>
                      <th className="p-3">Teléfono</th>
                      <th className="p-3">Rol</th>
                      <th className="p-3">Fecha de registro</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b border-gray-200">
                        <td className="p-3 font-medium text-gray-900">
                          {user.name}
                        </td>
                        <td className="p-3 text-gray-600">{user.email}</td>
                        <td className="p-3 text-gray-600">
                          {user.phone || "No registrado"}
                        </td>
                        <td className="p-3 text-gray-600">
                          {roleName(user.role)}
                        </td>
                        <td className="p-3 text-gray-600">
                          {new Date(user.created_at).toLocaleDateString(
                            "es-CO"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}