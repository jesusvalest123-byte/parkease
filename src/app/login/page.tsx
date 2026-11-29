"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type UserRole = "driver" | "owner" | "admin";

type LoginResponse = {
  success: boolean;
  message: string;
  user?: {
    id: number;
    name: string;
    email: string;
    role: UserRole;
  };
};

function isLoginResponse(value: unknown): value is LoginResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;
  if (
    typeof response.success !== "boolean" ||
    typeof response.message !== "string"
  ) {
    return false;
  }

  if (!response.success) {
    return true;
  }

  if (typeof response.user !== "object" || response.user === null) {
    return false;
  }

  const user = response.user as Record<string, unknown>;
  return (
    typeof user.id === "number" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    (user.role === "driver" || user.role === "owner" || user.role === "admin")
  );
}

const roleDestinations: Record<UserRole, string> = {
  driver: "/driver/dashboard",
  owner: "/owner/dashboard",
  admin: "/admin/dashboard",
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const normalizedEmail = email.trim();
    if (!normalizedEmail || !password) {
      setErrorMessage("Ingresa tu correo electrónico y contraseña.");
      return;
    }

    setIsSubmitting(true);

    let response: Response;
    try {
      response = await fetch("/api/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
    } catch (error) {
      setIsSubmitting(false);
      if (error instanceof TypeError) {
        setErrorMessage(
          "No pudimos conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.",
        );
        return;
      }

      throw error;
    }

    let responseBody: unknown;
    try {
      responseBody = await response.json();
    } catch (error) {
      setIsSubmitting(false);
      if (error instanceof SyntaxError) {
        setErrorMessage("El servidor devolvió una respuesta inválida.");
        return;
      }

      throw error;
    }

    if (!isLoginResponse(responseBody)) {
      setErrorMessage("El servidor devolvió una respuesta inválida.");
      setIsSubmitting(false);
      return;
    }

    const result = responseBody;
    if (!response.ok || !result.success || !result.user) {
      setErrorMessage(
        response.status === 401
          ? "El correo o la contraseña no son correctos."
          : result.message || "No fue posible iniciar sesión. Inténtalo de nuevo.",
      );
      setIsSubmitting(false);
      return;
    }

    if (!Object.hasOwn(roleDestinations, result.user.role)) {
      setErrorMessage("Tu cuenta no tiene un tipo de usuario válido.");
      setIsSubmitting(false);
      return;
    }

    try {
      window.sessionStorage.setItem(
        "parkease_user",
        JSON.stringify(result.user),
      );
    } catch {
      setErrorMessage("No fue posible guardar los datos de tu sesión.");
      setIsSubmitting(false);
      return;
    }

    router.replace(roleDestinations[result.user.role]);
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-36 -top-32 h-96 w-96 rounded-full bg-blue-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -right-32 h-[32rem] w-[32rem] rounded-full bg-sky-100/80 blur-3xl"
      />

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-slate-200/70 ring-1 ring-slate-200 lg:min-h-[620px] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 p-10 text-white lg:flex xl:p-14">
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-12 h-56 w-56 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-28 -left-24 h-80 w-80 rounded-full bg-blue-400/15 blur-2xl"
          />

          <Link
            href="/"
            className="relative inline-flex w-fit items-center gap-3 rounded-xl text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-6 w-6"
              >
                <path
                  d="M5 19V7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5V19M3 19h18M8 19v-3h8v3M9 9h6v4H9z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="text-xl font-bold tracking-tight">ParkEase</span>
          </Link>

          <div className="relative max-w-md py-12">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-blue-100">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
              TU CIUDAD, A TU RITMO
            </span>
            <h1 className="mt-6 text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
              Tu próximo espacio está más cerca.
            </h1>
            <p className="mt-5 max-w-sm text-base leading-7 text-blue-100/85">
              Encuentra y reserva parqueaderos en Bogotá con la tranquilidad
              de tener todo bajo control.
            </p>
            <div className="mt-9 flex items-center gap-3 text-sm text-blue-100">
              <span className="flex -space-x-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-blue-900 bg-sky-200 text-xs font-bold text-blue-900">
                  P
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-blue-900 bg-blue-200 text-xs font-bold text-blue-900">
                  E
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-blue-900 bg-indigo-200 text-xs font-bold text-blue-900">
                  +
                </span>
              </span>
              <span>Una forma más fácil de parquear.</span>
            </div>
          </div>

          <p className="relative text-xs text-blue-100/70">
            © 2026 ParkEase · Bogotá, Colombia
          </p>
        </section>

        <section className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div className="mb-9 flex items-center justify-between lg:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-lg text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                >
                  <path
                    d="M5 19V7.5A2.5 2.5 0 0 1 7.5 5h9A2.5 2.5 0 0 1 19 7.5V19M3 19h18M8 19v-3h8v3M9 9h6v4H9z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-lg font-bold tracking-tight">ParkEase</span>
            </Link>
            <Link
              href="/"
              className="text-sm font-medium text-slate-500 transition hover:text-blue-700"
            >
              Inicio
            </Link>
          </div>

          <div className="mb-8">
            <p className="text-sm font-semibold tracking-wide text-blue-700">
              BIENVENIDO DE NUEVO
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Inicia sesión
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Ingresa tus datos para continuar en ParkEase.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Correo electrónico
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nombre@correo.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Contraseña
                </label>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Ingresa tu contraseña"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 animate-spin"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeOpacity="0.35"
                      strokeWidth="3"
                    />
                    <path
                      d="M21 12a9 9 0 0 0-9-9"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                  Iniciando sesión...
                </>
              ) : (
                "Iniciar sesión"
              )}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-600">
            ¿Aún no tienes una cuenta?{" "}
            <Link
              href="/register"
              className="font-semibold text-blue-700 underline-offset-4 transition hover:text-blue-900 hover:underline"
            >
              Regístrate
            </Link>
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-700"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4"
            >
              <path
                d="M12.5 4.5 7 10l5.5 5.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Volver al inicio
          </Link>
        </section>
      </div>
    </main>
  );
}
