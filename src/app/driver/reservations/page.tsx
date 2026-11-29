
"use client";

import { useEffect, useState } from "react";

interface Reservation {
  id: number;
  parking_lot_id: number;
  parking_space_id: number;
  start_time: string;
  end_time: string;
  total_price: number;
  status: string;
  parking_lot?: {
    name: string;
    address: string;
    locality: string;
  };
  parking_space?: {
    vehicle_type: string;
    hourly_rate: number;
  };
}

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  async function loadReservations() {
    try {
      const response = await fetch("/api/reservations/my-reservations");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "No se pudieron cargar las reservas.");
      }

      setReservations(data.reservations || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al consultar las reservas."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReservations();
  }, []);

  async function handleCancel(id: number) {
    const confirmed = window.confirm(
      "¿Estás seguro de que deseas cancelar esta reserva?"
    );

    if (!confirmed) return;

    setCancellingId(id);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`/api/reservations/${id}/cancel`, {
        method: "PUT",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "No se pudo cancelar la reserva.");
      }

      setMessage(data.message || "Reserva cancelada correctamente.");

      await loadReservations();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al cancelar la reserva."
      );
    } finally {
      setCancellingId(null);
    }
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(value);

  const formatDate = (value: string) =>
    new Date(value).toLocaleString("es-CO", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const formatStatus = (status: string) => {
    const statuses: Record<string, string> = {
      confirmed: "Confirmada",
      cancelled: "Cancelada",
      completed: "Finalizada",
    };

    return statuses[status] || status;
  };

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-gray-900">
          Mis reservas
        </h1>

        <p className="mt-2 text-gray-600">
          Consulta y administra tus reservas de parqueaderos.
        </p>

        {message && (
          <p className="mt-6 rounded-lg bg-green-100 p-4 text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </p>
        )}

        {loading && (
          <p className="mt-8 text-gray-600">Cargando reservas...</p>
        )}

        {!loading && reservations.length === 0 && !error && (
          <div className="mt-8 rounded-xl bg-white p-8 text-center shadow-sm">
            <p className="text-gray-600">
              Todavía no tienes reservas.
            </p>

            <a
              href="/parking-lots"
              className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Buscar parqueaderos
            </a>
          </div>
        )}

        {!loading && (
          <div className="mt-8 space-y-5">
            {reservations.map((reservation) => (
              <article
                key={reservation.id}
                className="rounded-xl bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-bold text-gray-900">
                    {reservation.parking_lot?.name || "Parqueadero"}
                  </h2>

                  <span
                    className={`rounded-full px-3 py-1 text-sm font-semibold ${
                      reservation.status === "confirmed"
                        ? "bg-blue-100 text-blue-700"
                        : reservation.status === "cancelled"
                          ? "bg-red-100 text-red-700"
                          : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {formatStatus(reservation.status)}
                  </span>
                </div>

                <p className="mt-2 text-gray-600">
                  {reservation.parking_lot?.address || "Dirección no disponible"}
                </p>

                <p className="text-gray-600">
                  Localidad: {reservation.parking_lot?.locality || "No disponible"}
                </p>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-sm text-gray-500">Tipo de vehículo</p>
                    <p className="font-semibold text-gray-900">
                      {reservation.parking_space?.vehicle_type || "No disponible"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Valor de la reserva</p>
                    <p className="font-semibold text-gray-900">
                      {formatCurrency(reservation.total_price)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Inicio</p>
                    <p className="font-semibold text-gray-900">
                      {formatDate(reservation.start_time)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Finalización</p>
                    <p className="font-semibold text-gray-900">
                      {formatDate(reservation.end_time)}
                    </p>
                  </div>
                </div>

                {reservation.status === "confirmed" && (
                  <button
                    onClick={() => handleCancel(reservation.id)}
                    disabled={cancellingId !== null}
                    className="mt-6 rounded-lg bg-red-600 px-5 py-3 font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {cancellingId === reservation.id
                      ? "Cancelando..."
                      : "Cancelar reserva"}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
