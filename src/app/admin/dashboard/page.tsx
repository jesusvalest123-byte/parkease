import LogoutButton from "@/components/LogoutButton";

export default function AdminDashboard() {
  return (
    <main className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between bg-slate-900 px-6 py-5 text-white">
        <div>
         <h1 className="text-2xl font-bold">ParkEase</h1>
         <p className="text-sm text-slate-300">Panel de administración</p>
        </div>

        <LogoutButton />
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="text-3xl font-bold text-gray-900">
          Administración general
        </h2>

        <p className="mt-2 text-gray-600">
          Gestiona y supervisa el funcionamiento de la plataforma ParkEase.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <a
            href="/admin/users"
            className="rounded-xl bg-white p-6 shadow transition hover:shadow-md"
          >
            <h3 className="text-xl font-semibold text-gray-900">
              Usuarios
            </h3>
            <p className="mt-2 text-gray-600">
              Consulta y administra las cuentas registradas.
            </p>
          </a>

          <a
            href="/admin/parking-lots"
            className="rounded-xl bg-white p-6 shadow transition hover:shadow-md"
          >
            <h3 className="text-xl font-semibold text-gray-900">
              Parqueaderos
            </h3>
            <p className="mt-2 text-gray-600">
              Supervisa los establecimientos afiliados.
            </p>
          </a>

          <a
            href="/admin/commissions"
            className="rounded-xl bg-white p-6 shadow transition hover:shadow-md"
          >
            <h3 className="text-xl font-semibold text-gray-900">
              Comisiones
            </h3>
            <p className="mt-2 text-gray-600">
              Consulta y gestiona los pagos de comisiones.
            </p>
          </a>
        </div>
      </section>
    </main>
  );
}
