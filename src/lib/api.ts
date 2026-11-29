export function fetchProtectedApi(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const normalizedPath = path.replace(/^\/+/, "");

  if (
    !normalizedPath ||
    normalizedPath.split("/").some((segment) => segment === "." || segment === "..")
  ) {
    throw new Error("La ruta de la API protegida no es válida.");
  }

  return fetch(`/api/protected/${normalizedPath}`, {
    ...init,
    cache: "no-store",
    credentials: "same-origin",
  });
}
