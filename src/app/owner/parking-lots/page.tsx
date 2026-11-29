"use client";

import { useEffect, useState, FormEvent } from "react";

interface ParkingLot {
  id: number;
  name: string;
  description: string;
  address: string;
  locality: string;
  phone: string;
  opening_time: string;
  closing_time: string;
  is_active: boolean;
}

const initialForm = {
  name: "",
  description: "",
  address: "",
  locality: "",
  phone: "",
  opening_time: "06:00",
  closing_time: "22:00",
};

export default function OwnerParkingLotsPage() {
  const [parkingLots, setParkingLots] = useState<ParkingLot[]>([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadParkingLots() {
    try {
      const response = await fetch("/api/owner/parking-lots");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "No se pudieron consultar los parqueaderos.");
      }

      setParkingLots(data.parking_lots || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ocurrió un error."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadParkingLots();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/owner/parking-lots", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "No se pudo registrar el parqueadero.");
      }

      setMessage("Parqueadero registrado correctamente.");
      setForm(initialForm);
      setShowForm(false);

      await loadParkingLots();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ocurrió un error al registrar."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Mis parqueaderos
            </h1>
            <p className="mt-2 text-gray-600">
              Administra los establecimientos registrados en ParkEase.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            {showForm ? "Cerrar formulario" : "Registrar parqueadero"}
          </button>
        </div>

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

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5 rounded-xl bg-white p-6 shadow-sm"
          >
            <h2 className="text-xl font-bold text-gray-900">
              Registrar nuevo parqueadero
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Nombre del parqueadero *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Ej. Parqueadero Central"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Teléfono
                </label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Número de contacto"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Descripción
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                  rows={3}
                  placeholder="Describe los servicios del parqueadero"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Dirección *
                </label>
                <input
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 p-3"
                  placeholder="Ej. Carrera 13 # 45-20"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Localidad *
                </label>
                <select
                  required
                  value={form.locality}
                  onChange={(e) => setForm({ ...form, locality: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 p-3"
                >
                  <option value="">Selecciona una localidad</option>
                  {[
                    "Usaquén",
                    "Chapinero",
                    "Santa Fe",
                    "San Cristóbal",
                    "Usme",
                    "Tunjuelito",
                    "Bosa",
                    "Kennedy",
                    "Fontibón",
                    "Engativá",
                    "Suba",
                    "Barrios Unidos",
                    "Teusaquillo",
                    "Los Mártires",
                    "Antonio Nariño",
                    "Puente Aranda",
                    "La Candelaria",
                    "Rafael Uribe Uribe",
                    "Ciudad Bolívar",
                    "Sumapaz",
                  ].map((locality) => (
                    <option key={locality} value={locality}>
                      {locality}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Hora de apertura
                </label>
                <input
                  type="time"
                  value={form.opening_time}
                  onChange={(e) =>
                    setForm({ ...form, opening_time: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Hora de cierre
                </label>
                <input
                  type="time"
                  value={form.closing_time}
                  onChange={(e) =>
                    setForm({ ...form, closing_time: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Registrando..." : "Guardar parqueadero"}
            </button>
          </form>
        )}

        <div className="mt-8">
          {loading ? (
            <p className="text-gray-600">Cargando parqueaderos...</p>
          ) : parkingLots.length === 0 ? (
            <div className="rounded-xl bg-white p-8 text-center shadow-sm">
              <p className="text-gray-600">
                Todavía no tienes parqueaderos registrados.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {parkingLots.map((lot) => (
                <article
                  key={lot.id}
                  className="rounded-xl bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-xl font-bold text-gray-900">
                      {lot.name}
                    </h2>
                    <span className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-700">
                      {lot.is_active ? "Activo" : "Inactivo"}
                    </span>
                  </div>

                  <p className="mt-3 text-gray-600">{lot.description}</p>
                  <p className="mt-3 text-gray-700">
                    <strong>Dirección:</strong> {lot.address}
                  </p>
                  <p className="mt-1 text-gray-700">
                    <strong>Localidad:</strong> {lot.locality}
                  </p>
                  <p className="mt-1 text-gray-700">
                    <strong>Teléfono:</strong> {lot.phone || "No registrado"}
                  </p>
                  <p className="mt-1 text-gray-700">
                    <strong>Horario:</strong> {lot.opening_time} - {lot.closing_time}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
