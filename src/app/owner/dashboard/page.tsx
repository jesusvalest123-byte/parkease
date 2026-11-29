import LogoutButton from "@/components/LogoutButton";

export default function OwnerDashboard() {
  return (
    <main className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between bg-green-700 px-6 py-5 text-white">
     <div>
          <h1 className="text-2xl font-bold">ParkEase</h1>
          <p className="text-sm">Panel del propietario</p>
        </div>

        <LogoutButton />
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="text-3xl font-bold text-gray-900">
          Panel de administración
        </h2>

        <p className="mt-2 text-gray-600">
          Administra tus parqueaderos y consulta el rendimiento de tu negocio.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <a
            href="/owner/parking-lots"
            className="rounded-xl bg-white p-6 shadow transition hover:shadow-md"
          >
            <h3 className="text-xl font-semibold text-gray-900">
              Mis parqueaderos
            </h3>
            <p className="mt-2 text-gray-600">
              Registra y administra tus establecimientos.
            </p>
          </a>

          <a
            href="/owner/spaces"
            className="rounded-xl bg-white p-6 shadow transition hover:shadow-md"
          >
            <h3 className="text-xl font-semibold text-gray-900">
              Administrar cupos
            </h3>
            <p className="mt-2 text-gray-600">
              Gestiona la disponibilidad y las tarifas.
            </p>
          </a>

          <a
            href="/owner/commissions"
            className="rounded-xl bg-white p-6 shadow transition hover:shadow-md"
          >
            <h3 className="text-xl font-semibold text-gray-900">
              Mis comisiones
            </h3>
            <p className="mt-2 text-gray-600">
              Consulta las comisiones generadas por tus reservas.
            </p>
          </a>
        </div>
      </section>
    </main>
  );
}
