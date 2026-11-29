import LogoutButton from "@/components/LogoutButton";

export default function DriverDashboard() {
  return (
    <main className="min-h-screen bg-gray-50">
      <header className="flex items-center justify-between bg-green-700 px-6 py-5 text-white">
        <div>
           <h1 className="text-2xl font-bold">ParkEase</h1>
            <p className="text-sm">Panel del conductor</p>
        </div>

        <LogoutButton />
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <h2 className="text-3xl font-bold text-gray-900">
          ¡Bienvenido a ParkEase!
        </h2>

        <p className="mt-2 text-gray-600">  
          Encuentra y reserva tu parqueadero en Bogotá fácilmente.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <a
            href="/parking-lots"
            className="rounded-xl bg-white p-6 shadow hover:shadow-md"
          >
            <h3 className="text-xl font-semibold text-gray-900">
              Buscar parqueaderos
            </h3>
            <p className="mt-2 text-gray-600">
              Consulta ubicaciones, disponibilidad y tarifas.
            </p>
          </a>

          <a
            href="/driver/reservations"
            className="rounded-xl bg-white p-6 shadow hover:shadow-md"
          >
            <h3 className="text-xl font-semibold text-gray-900">
              Mis reservas
            </h3>
            <p className="mt-2 text-gray-600">
              Consulta tus reservas y su estado.
            </p>
          </a>
        </div>
      </section>
    </main>
  );
}
