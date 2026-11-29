"use client";

import { useEffect, useState } from "react";

interface Commission {
  id: number;
  reservation_id: number;
  parking_lot_id: number;
  reservation_amount: number;
  commission_rate: number;
  commission_amount: number;
  parking_lot_amount: number;
  status: string;
  created_at: string;
}

interface CommissionResponse {
  success: boolean;
  total: number;
  commissions: Commission[];
  summary?: {
    total_reservations?: number;
    total_reservation_amount?: number;
    total_commission?: number;
    total_parking_lot_amount?: number;
  };
}

const currency = (value: number) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value || 0);

export default function OwnerCommissionsPage() {
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadCommissions();
  }, []);

  async function loadCommissions() {
    try {
      const response = await fetch(
        "/api/protected/commissions/my-commissions",
        { cache: "no-store" }
      );

      const data: CommissionResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          (data as { message?: string }).message ||
            "No se pudieron consultar las comisiones."
        );
      }

      setCommissions(data.commissions || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al consultar las comisiones."
      );
    } finally {
      setLoading(false);
    }
  }

    const activeCommissions = commissions.filter(
    (item) => item.status !== "cancelled"
    );

    const totalReservations = activeCommissions.reduce(
    (sum, item) => sum + item.reservation_amount,
    0
    );

    const totalCommission = activeCommissions.reduce(
    (sum, item) => sum + item.commission_amount,
    0
    );

    const totalOwner = activeCommissions.reduce(
    (sum, item) => sum + item.parking_lot_amount,
    0
    );

  const pending = commissions
    .filter((item) => item.status === "pending")
    .reduce((sum, item) => sum + item.commission_amount, 0);

  const paid = commissions
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + item.commission_amount, 0);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <a
          href="/owner/dashboard"
          className="text-sm font-medium text-blue-700 hover:underline"
        >
          ← Volver al panel
        </a>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Mis comisiones
        </h1>

        <p className="mt-2 text-gray-600">
          Consulta los ingresos de tus reservas y las comisiones de ParkEase.
        </p>

        {loading ? (
          <p className="mt-8 text-gray-500">Cargando comisiones...</p>
        ) : error ? (
          <p className="mt-8 rounded-lg bg-red-50 p-4 text-red-700">
            {error}
          </p>
        ) : (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Valor de las reservas</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {currency(totalReservations)}
                </p>
              </div>

              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Comisión ParkEase (5%)</p>
                <p className="mt-2 text-2xl font-bold text-blue-700">
                  {currency(totalCommission)}
                </p>
              </div>

              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Valor para el propietario</p>
                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {currency(totalOwner)}
                </p>
              </div>

              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <p className="text-sm text-gray-500">Comisión pendiente</p>
                <p className="mt-2 text-2xl font-bold text-amber-600">
                  {currency(pending)}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl border bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Comisión pagada</p>
              <p className="mt-2 text-xl font-bold text-green-700">
                {currency(paid)}
              </p>
            </div>

            <section className="mt-8 overflow-hidden rounded-xl border bg-white shadow-sm">
              <div className="border-b p-5">
                <h2 className="text-xl font-bold text-gray-900">
                  Historial de comisiones
                </h2>
              </div>

              {commissions.length === 0 ? (
                <p className="p-6 text-gray-500">
                  Todavía no tienes comisiones registradas.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-100 text-gray-700">
                      <tr>
                        <th className="p-4">Reserva</th>
                        <th className="p-4">Valor reserva</th>
                        <th className="p-4">Comisión</th>
                        <th className="p-4">Valor propietario</th>
                        <th className="p-4">Estado</th>
                        <th className="p-4">Fecha</th>
                      </tr>
                    </thead>

                    <tbody>
                      {commissions.map((item) => (
                        <tr key={item.id} className="border-t">
                          <td className="p-4">#{item.reservation_id}</td>
                          <td className="p-4">
                            {currency(item.reservation_amount)}
                          </td>
                          <td className="p-4">
                            {currency(item.commission_amount)}
                          </td>
                          <td className="p-4">
                            {currency(item.parking_lot_amount)}
                          </td>
                          <td className="p-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                item.status === "paid"
                                  ? "bg-green-100 text-green-700"
                                  : item.status === "cancelled"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {item.status === "paid"
                                ? "Pagada"
                                : item.status === "cancelled"
                                  ? "Cancelada"
                                  : "Pendiente"}
                            </span>
                          </td>
                          <td className="p-4">
                            {new Date(item.created_at).toLocaleDateString(
                              "es-CO"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
