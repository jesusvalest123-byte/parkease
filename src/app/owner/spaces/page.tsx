"use client";

import { useEffect, useState } from "react";

interface ParkingLot {
  id: number;
  name: string;
  address: string;
  locality: string;
}

interface ParkingSpace {
  id: number;
  parking_lot_id: number;
  vehicle_type: string;
  total_spaces: number;
  available_spaces: number;
  hourly_rate: number;
}

export default function OwnerSpacesPage() {
  const [parkingLots, setParkingLots] = useState<ParkingLot[]>([]);
  const [parkingLotId, setParkingLotId] = useState("");
  const [vehicleType, setVehicleType] = useState("automovil");
  const [totalSpaces, setTotalSpaces] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [parkingSpaces, setParkingSpaces] = useState<ParkingSpace[]>([]);
  const [loadingSpaces, setLoadingSpaces] = useState(false);

  useEffect(() => {
    loadParkingLots();
  }, []);

  async function loadParkingLots() {
    try {
      const response = await fetch("/api/owner/parking-lots");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "No se pudieron cargar los parqueaderos");
      }

      setParkingLots(data.parking_lots || []);
      console.log("Parqueaderos recibidos:", data.parking_lots);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al cargar los parqueaderos"
      );
    } finally {
      setLoading(false);
    }
  }

    async function loadParkingSpaces(lotId: string) {
  if (!lotId) {
    setParkingSpaces([]);
    return;
  }

  setLoadingSpaces(true);

  try {
    const response = await fetch(
      `/api/owner/parking-lots/${lotId}/spaces`
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "No se pudieron consultar los cupos.");
    }

    setParkingSpaces(data.parking_spaces || []);
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Error al consultar los cupos."
    );
  } finally {
    setLoadingSpaces(false);
  }
}

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!parkingLotId || !totalSpaces || !hourlyRate) {
      setError("Completa todos los campos.");
      return;
    }

    if (Number(totalSpaces) <= 0 || Number(hourlyRate) <= 0) {
      setError("La cantidad de cupos y la tarifa deben ser mayores que cero.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/protected/parking-lots/spaces", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          parking_lot_id: Number(parkingLotId),
          vehicle_type: vehicleType,
          total_spaces: Number(totalSpaces),
          hourly_rate: Number(hourlyRate),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "No se pudieron registrar los cupos.");
      }

      setMessage("¡Cupos registrados correctamente!");
      setTotalSpaces("");
      setHourlyRate("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ocurrió un error al registrar."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <a
          href="/owner/dashboard"
          className="text-sm font-medium text-blue-700 hover:underline"
        >
          ← Volver al panel
        </a>

        <h1 className="mt-6 text-3xl font-bold text-gray-900">
          Gestión de cupos
        </h1>

        <p className="mt-2 text-gray-600">
          Registra la cantidad de espacios disponibles y su tarifa por hora.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Selecciona un parqueadero
            </label>

            {loading ? (
              <p className="text-sm text-gray-500">Cargando parqueaderos...</p>
            ) : (
              <select
                value={parkingLotId}
                onChange={(e) => {
                const id = e.target.value;
                setParkingLotId(id);
                setError("");
                setMessage("");
                loadParkingSpaces(id);
                }}
                required
                className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
              >
                <option value="">Selecciona un parqueadero</option>
                {parkingLots.map((lot) => (
                  <option key={lot.id} value={lot.id}>
                    {lot.name} - {lot.locality}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Tipo de vehículo
            </label>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
            >
              <option value="automovil">Automóvil</option>
              <option value="motocicleta">Motocicleta</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Cantidad total de cupos
            </label>
            <input
              type="number"
              min="1"
              value={totalSpaces}
              onChange={(e) => setTotalSpaces(e.target.value)}
              required
              placeholder="Ej. 50"
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Tarifa por hora (COP)
            </label>
            <input
              type="number"
              min="1"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              required
              placeholder="Ej. 5000"
              className="w-full rounded-lg border border-gray-300 p-3 text-gray-900"
            />
          </div>

          {message && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || loading || parkingLots.length === 0}
            className="w-full rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Registrando..." : "Registrar cupos"}
          </button>
        </form>

        <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Cupos registrados
          </h2>

          {!parkingLotId ? (
            <p className="mt-4 text-sm text-gray-500">
              Selecciona un parqueadero para consultar sus cupos.
            </p>
          ) : loadingSpaces ? (
            <p className="mt-4 text-sm text-gray-500">
              Consultando cupos...
            </p>
          ) : parkingSpaces.length === 0 ? (
            <p className="mt-4 text-sm text-gray-500">
              Este parqueadero todavía no tiene cupos registrados.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="p-3">Vehículo</th>
                    <th className="p-3">Total</th>
                    <th className="p-3">Disponibles</th>
                    <th className="p-3">Tarifa por hora</th>
                  </tr>
                </thead>
                <tbody>
                  {parkingSpaces.map((space) => (
                    <tr key={space.id} className="border-b">
                      <td className="p-3">
                        {space.vehicle_type === "automovil"
                          ? "Automóvil"
                          : "Motocicleta"}
                      </td>
                      <td className="p-3">{space.total_spaces}</td>
                      <td className="p-3">{space.available_spaces}</td>
                      <td className="p-3">
                        {new Intl.NumberFormat("es-CO", {
                          style: "currency",
                          currency: "COP",
                          maximumFractionDigits: 0,
                        }).format(space.hourly_rate)}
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

