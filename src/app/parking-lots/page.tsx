
"use client";

import { useEffect, useState } from "react";

interface ParkingSpace {
  id: number;
  parking_lot_id: number;
  vehicle_type: string;
  total_spaces: number;
  available_spaces: number;
  hourly_rate: number;
}

interface ParkingLot {
  id: number;
  name: string;
  address: string;
  locality: string;
  description?: string;
  phone?: string;
  opening_time: string;
  closing_time: string;
  spaces: ParkingSpace[];
}

async function fetchParkingLots(): Promise<ParkingLot[]> {
  const response = await fetch("/api/parking-lots");
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error al cargar parqueaderos.");
  }

  return Promise.all(
    (data.parking_lots ?? []).map(async (lot: Omit<ParkingLot, "spaces">) => {
      const spacesResponse = await fetch(
        `/api/parking-lots/${lot.id}/spaces`
      );

      const spacesData = await spacesResponse.json();

      if (!spacesResponse.ok) {
        throw new Error("No se pudieron cargar los espacios.");
      }

      return {
        ...lot,
        spaces: spacesData.parking_spaces ?? [],
      };
    })
  );
}

function formatCurrency(value: number) {
  return value.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });
}

function getLocalDateTime() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function ParkingLotsPage() {
  const [parkingLots, setParkingLots] = useState<ParkingLot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSpace, setSelectedSpace] = useState<ParkingSpace | null>(null);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchParkingLots()
      .then(setParkingLots)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const duration =
    startTime && endTime
      ? new Date(endTime).getTime() - new Date(startTime).getTime()
      : 0;

  const hours =
    duration > 0 ? Math.ceil(duration / (1000 * 60 * 60)) : 0;

  const estimatedTotal = selectedSpace
    ? hours * selectedSpace.hourly_rate
    : 0;

  async function handleReservation() {
    if (!selectedSpace || !startTime || !endTime) {
      setMessage("Completa las fechas de tu reserva.");
      return;
    }

    if (duration <= 0 || new Date(startTime).getTime() <= Date.now()) {
      setMessage("Verifica que la entrada sea futura y la salida posterior.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          parking_space_id: selectedSpace.id,
          start_time: new Date(startTime).toISOString(),
          end_time: new Date(endTime).toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "No se pudo realizar la reserva.");
      }

      setMessage("¡Reserva realizada correctamente!");

      setParkingLots((currentLots) =>
        currentLots.map((lot) => ({
          ...lot,
          spaces: lot.spaces.map((space) =>
            space.id === selectedSpace.id
              ? {
                  ...space,
                  available_spaces: space.available_spaces - 1,
                }
              : space
          ),
        }))
      );

      setSelectedSpace(null);
      setStartTime("");
      setEndTime("");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Ocurrió un error."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-gray-900">
          Encuentra tu parqueadero
        </h1>

        <p className="mt-2 text-gray-600">
          Consulta ubicación, disponibilidad y tarifas en Bogotá.
        </p>

        {loading && (
          <p className="mt-8 text-gray-600">
            Cargando parqueaderos...
          </p>
        )}

        {error && (
          <p className="mt-8 text-red-600">{error}</p>
        )}

        {message && (
          <p className="mt-6 rounded-lg bg-blue-50 p-4 text-blue-800">
            {message}
          </p>
        )}

        {!loading && !error && parkingLots.length === 0 && (
          <p className="mt-8 rounded-xl bg-white p-6 text-gray-600">
            Todavía no hay parqueaderos registrados.
          </p>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {parkingLots.map((lot) => (
            <article
              key={lot.id}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold text-gray-900">
                {lot.name}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                {lot.locality} · {lot.address}
              </p>

              <p className="mt-2 text-sm text-gray-600">
                Horario: {lot.opening_time} - {lot.closing_time}
              </p>

              {lot.description && (
                <p className="mt-2 text-sm text-gray-600">
                  {lot.description}
                </p>
              )}

              <div className="mt-6 border-t pt-5">
                <h3 className="mb-4 font-semibold text-gray-900">
                  Disponibilidad y tarifas
                </h3>

                <div className="space-y-4">
                  {lot.spaces.map((space) => (
                    <div
                      key={space.id}
                      className="rounded-xl bg-gray-50 p-4"
                    >
                      <div className="flex justify-between">
                        <span className="font-semibold capitalize">
                          {space.vehicle_type}
                        </span>

                        <span className="text-sm text-green-700">
                          {space.available_spaces} disponibles
                        </span>
                      </div>

                      <div className="mt-2 flex justify-between text-sm">
                        <span className="text-gray-500">
                          {space.total_spaces} cupos en total
                        </span>

                        <strong>
                          {formatCurrency(space.hourly_rate)}/hora
                        </strong>
                      </div>

                      <button
                        onClick={() => {
                          setSelectedSpace(space);
                          setMessage("");
                          setStartTime("");
                          setEndTime("");
                        }}
                        disabled={space.available_spaces <= 0}
                        className="mt-4 w-full rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:bg-gray-400"
                      >
                        {space.available_spaces > 0
                          ? "Reservar este cupo"
                          : "Sin disponibilidad"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        {selectedSpace && (
          <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900">
              Realizar reserva
            </h2>

            <p className="mt-2 text-gray-600">
              Vehículo: {selectedSpace.vehicle_type}
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Fecha y hora de entrada
                </label>

                <input
                  type="datetime-local"
                  value={startTime}
                  min={getLocalDateTime()}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Fecha y hora de salida
                </label>

                <input
                  type="datetime-local"
                  value={endTime}
                  min={startTime || getLocalDateTime()}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-gray-50 p-4">
              <p className="text-sm text-gray-600">
                Horas a cobrar: {hours}
              </p>

              <p className="mt-2 text-xl font-bold text-gray-900">
                Total estimado: {formatCurrency(estimatedTotal)}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                El cálculo se realiza por horas iniciadas.
                El pago del estacionamiento se realiza directamente
                en el parqueadero.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={handleReservation}
                disabled={submitting || !startTime || !endTime || hours <= 0}
                className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:bg-gray-400"
              >
                {submitting ? "Procesando..." : "Confirmar reserva"}
              </button>

              <button
                onClick={() => {
                  setSelectedSpace(null);
                  setMessage("");
                }}
                className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700"
              >
                Cancelar
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
