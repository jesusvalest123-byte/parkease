"use client";

import { useEffect, useState } from "react";

interface Commission {
  id: number;
  reservation_id: number;
  reservation_amount: number;
  commission_rate: number;
  commission_amount: number;
  parking_lot_amount: number;
  status: string;
  paid_at: string | null;
  created_at: string;
  parking_lot?: {
    name: string;
    owner?: {
      name: string;
      email: string;
    };
  };
}

interface Summary {
  total_generated: number;
  total_pending: number;
  total_paid: number;
}

export default function AdminCommissionsPage() {
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [summary, setSummary] = useState<Summary>({
    total_generated: 0,
    total_pending: 0,
    total_paid: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [payingId, setPayingId] = useState<number | null>(null);

  const formatMoney = (value: number) =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(value);

  async function loadCommissions() {
    try {
      const response = await fetch("/api/admin/commissions");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "No se pudieron consultar las comisiones");
      }

      setCommissions(data.commissions || []);
      setSummary(data.summary);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ocurrió un error inesperado"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCommissions();
  }, []);

  async function markAsPaid(id: number) {
    const confirmed = window.confirm(
      "¿Confirmas que esta comisión fue pagada por el propietario?"
    );

    if (!confirmed) return;

    setPayingId(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/protected/commissions/${id}/pay`, {
        method: "PUT",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "No se pudo registrar el pago");
      }

      setMessage("Pago registrado correctamente.");
      await loadCommissions();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo registrar el pago"
      );
    } finally {
      setPayingId(null);
    }
  }

  const statusName = (status: string) => {
    switch (status) {
      case "pending":
        return "Pendiente";
      case "paid":
        return "Pagada";
      case "cancelled":
        return "Cancelada";
      default:
        return status;
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-7xl">
        <a
          href="/admin/dashboard"
          className="text-sm font-medium text-blue-700 hover:underline"
        >
          ← Volver al panel
        </a>

        <h1 className="mt-4 text-3xl font-bold text-gray-900">
          Gestión de comisiones
        </h1>

        <p className="mt-2 mb-6 text-gray-600">
          Consulta las comisiones generadas y registra los pagos de los propietarios.
        </p>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        <div className="mb-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total generado</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {formatMoney(summary.total_generated)}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Pendiente de pago</p>
            <p className="mt-2 text-2xl font-bold text-orange-600">
              {formatMoney(summary.total_pending)}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total pagado</p>
            <p className="mt-2 text-2xl font-bold text-green-600">
              {formatMoney(summary.total_paid)}
            </p>
          </div>
        </div>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-gray-900">
            Historial de comisiones
          </h2>

          {loading ? (
            <p className="text-gray-600">Cargando comisiones...</p>
          ) : commissions.length === 0 ? (
            <p className="text-gray-600">Todavía no hay comisiones registradas.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="p-3">Parqueadero</th>
                    <th className="p-3">Propietario</th>
                    <th className="p-3">Reserva</th>
                    <th className="p-3">Valor reserva</th>
                    <th className="p-3">Comisión</th>
                    <th className="p-3">Estado</th>
                    <th className="p-3">Acción</th>
                  </tr>
                </thead>

                <tbody>
                  {commissions.map((commission) => (
                    <tr key={commission.id} className="border-b border-gray-200">
                      <td className="p-3 font-medium text-gray-900">
                        {commission.parking_lot?.name || "No disponible"}
                      </td>

                      <td className="p-3 text-gray-600">
                        <div>
                          {commission.parking_lot?.owner?.name || "No disponible"}
                        </div>
                        <div className="text-xs text-gray-500">
                          {commission.parking_lot?.owner?.email || ""}
                        </div>
                      </td>

                      <td className="p-3 text-gray-600">
                        #{commission.reservation_id}
                      </td>

                      <td className="p-3 text-gray-600">
                        {formatMoney(commission.reservation_amount)}
                      </td>

                      <td className="p-3 font-semibold text-gray-900">
                        {formatMoney(commission.commission_amount)}
                        <div className="text-xs font-normal text-gray-500">
                          {commission.commission_rate}%
                        </div>
                      </td>

                      <td className="p-3 text-gray-600">
                        {statusName(commission.status)}
                      </td>

                      <td className="p-3">
                        {commission.status === "pending" ? (
                          <button
                            onClick={() => markAsPaid(commission.id)}
                            disabled={payingId === commission.id}
                            className="rounded-lg bg-green-600 px-3 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                          >
                            {payingId === commission.id
                              ? "Registrando..."
                              : "Registrar pago"}
                          </button>
                        ) : commission.status === "paid" ? (
                          <span className="text-green-700">Pagada</span>
                        ) : (
                          <span className="text-gray-500">Sin acción</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}