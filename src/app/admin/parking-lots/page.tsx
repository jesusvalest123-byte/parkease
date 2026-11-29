"use client";

import { useEffect, useState } from "react";

interface ParkingLot {
  id: number;
  name: string;
  description: string;
  address: string;
  locality: string;
  phone: string;
  opening_time: string;
  closing_time: string;
  owner_id: number;
  owner: {
    id: number;
    name: string;
    email: string;
  };
}

export default function AdminParkingLotsPage() {
  const [parkingLots, setParkingLots] = useState<ParkingLot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadParkingLots() {
      try {
        const response = await fetch("/api/admin/parking-lots");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "No se pudieron consultar los parqueaderos"
          );
        }

        setParkingLots(data.parking_lots || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Ocurrió un error inesperado"
        );
      } finally {
        setLoading(false);
      }
    }

    loadParkingLots();
  }, []);

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">
        <a
          href="/admin/dashboard"
          className="text-sm font-medium text-blue-700 hover:underline"
        >
          ← Volver al panel
        </a>

        <h1 className="mt-4 text-3xl font-bold text-gray-900">
          Parqueaderos registrados
        </h1>

        <p className="mt-2 mb-6 text-gray-600">
          Consulta los establecimientos registrados en ParkEase.
        </p>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          {loading ? (
            <p className="text-gray-600">Cargando parqueaderos...</p>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : parkingLots.length === 0 ? (
            <p className="text-gray-600">
              No hay parqueaderos registrados.
            </p>
          ) : (
            <>
              <p className="mb-4 font-semibold text-gray-800">
                Total de parqueaderos: {parkingLots.length}
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-100 text-gray-700">
                    <tr>
                      <th className="p-3">Nombre</th>
                      <th className="p-3">Localidad</th>
                      <th className="p-3">Dirección</th>
                      <th className="p-3">Teléfono</th>
                      <th className="p-3">Propietario</th>
                      <th className="p-3">Horario</th>
                    </tr>
                  </thead>

                  <tbody>
                    {parkingLots.map((lot) => (
                      <tr key={lot.id} className="border-b border-gray-200">
                        <td className="p-3 font-medium text-gray-900">
                          {lot.name}
                        </td>
                        <td className="p-3 text-gray-600">{lot.locality}</td>
                        <td className="p-3 text-gray-600">{lot.address}</td>
                        <td className="p-3 text-gray-600">
                          {lot.phone || "No registrado"}
                        </td>
                        <td className="p-3 text-gray-600">
                        <div className="font-medium text-gray-900">
                            {lot.owner?.name || "No disponible"}
                        </div>
                        <div className="text-xs text-gray-500">
                            {lot.owner?.email || ""}
                        </div>
                        </td>
                        <td className="p-3 text-gray-600">
                          {lot.opening_time} - {lot.closing_time}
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