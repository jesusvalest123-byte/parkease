
export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* Barra de navegación */}
      <nav className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-700">
          ParkEase
        </h1>

        <div className="flex items-center gap-4">
          <a
            href="/login"
            className="font-medium text-gray-700 hover:text-blue-700"
          >
            Iniciar sesión
          </a>

          <a
            href="/register"
            className="rounded-lg bg-blue-700 px-5 py-2 text-white hover:bg-blue-800"
          >
            Registrarse
          </a>
        </div>
      </nav>

      {/* Sección principal */}
      <section className="mx-auto flex max-w-6xl flex-col items-center px-6 py-24 text-center">
        <span className="mb-4 rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
          Tu espacio, más fácil de encontrar
        </span>

        <h2 className="max-w-3xl text-4xl font-extrabold text-gray-900 md:text-6xl">
          Encuentra tu parqueadero ideal en Bogotá
        </h2>

        <p className="mt-6 max-w-2xl text-lg text-gray-600">
          Busca parqueaderos, consulta su disponibilidad y conoce sus
          tarifas antes de llegar. Ahorra tiempo con ParkEase.
        </p>

        <a
          href="/parking-lots"
          className="mt-9 rounded-xl bg-blue-700 px-8 py-4 font-semibold text-white shadow-md transition hover:bg-blue-800"
        >
          Buscar parqueaderos
        </a>
      </section>

      {/* Beneficios */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-20 md:grid-cols-3">
        <article className="rounded-2xl bg-white p-7 shadow-sm">
          <div className="mb-4 text-3xl">📍</div>
          <h3 className="text-xl font-bold text-gray-900">
            Ubicación
          </h3>
          <p className="mt-2 text-gray-600">
            Encuentra parqueaderos según la localidad de Bogotá.
          </p>
        </article>

        <article className="rounded-2xl bg-white p-7 shadow-sm">
          <div className="mb-4 text-3xl">🅿️</div>
          <h3 className="text-xl font-bold text-gray-900">
            Disponibilidad
          </h3>
          <p className="mt-2 text-gray-600">
            Consulta los cupos disponibles antes de desplazarte.
          </p>
        </article>

        <article className="rounded-2xl bg-white p-7 shadow-sm">
          <div className="mb-4 text-3xl">💰</div>
          <h3 className="text-xl font-bold text-gray-900">
            Tarifas
          </h3>
          <p className="mt-2 text-gray-600">
            Conoce los precios por hora de cada parqueadero.
          </p>
        </article>
      </section>

      {/* Pie de página */}
      <footer className="bg-gray-900 px-6 py-6 text-center text-sm text-gray-300">
        © 2026 ParkEase. Todos los derechos reservados.
      </footer>
    </main>
  );
}
