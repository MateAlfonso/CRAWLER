// openapi-fetch no tira error en 4xx/5xx (devuelve data undefined) y sí cuando
// no hay conexión. Acá unificamos: o devuelve los datos, o tira un Error legible.
export async function request<T>(
  call: Promise<{ data?: T; response: Response }>,
  messages: Record<number, string> = {},
): Promise<T> {
  let result: { data?: T; response: Response };
  try {
    result = await call;
  } catch {
    throw new Error("No se pudo conectar con la API.");
  }
  if (!result.response.ok || result.data === undefined) {
    const { status } = result.response;
    throw new Error(messages[status] ?? messageForStatus(status));
  }
  return result.data;
}

function messageForStatus(status: number): string {
  switch (status) {
    case 400:
      return "La API rechazó los datos enviados.";
    case 401:
      return "Tu sesión venció.";
    case 404:
      return "El sitio ya no existe.";
    case 409:
      return "La URL ya está siendo utilizada por otro sitio.";
    default:
      return `Error inesperado de la API (${status}).`;
  }
}
