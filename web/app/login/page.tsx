import type { Metadata } from "next";
import { Bird } from "lucide-react";

export const metadata: Metadata = { title: "Iniciar sesión — Crawler" };

const ERROR_MESSAGES: Record<string, string> = {
  callback: "No se pudo completar el inicio de sesión. Probá de nuevo.",
  session: "Tu sesión venció. Volvé a iniciar sesión.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams;
  const message = typeof error === "string" ? ERROR_MESSAGES[error] : undefined;

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <section className="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-center gap-3">
          <Bird className="size-7 text-green-600" />
          <span className="text-sm font-bold tracking-[0.2em]">CRAWLER</span>
        </div>

        <h1 className="mt-6 text-center text-2xl font-bold tracking-tight">Te damos la bienvenida</h1>
        <p className="mt-2 text-center text-sm text-gray-500">
          Ingresá para administrar los sitios a crawlear.
        </p>

        {message && (
          <p role="alert" className="mt-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {message}
          </p>
        )}

        {/* <a> y no <Link>: estas rutas salen de la app hacia Auth0. */}
        <div className="mt-6 flex flex-col gap-3">
          <a
            href="/auth/login"
            className="rounded-full bg-green-300 px-4 py-2.5 text-center text-sm font-semibold text-green-950 hover:bg-green-400"
          >
            Iniciar sesión
          </a>
          <a
            href="/auth/login?screen_hint=signup"
            className="rounded-full bg-gray-100 px-4 py-2.5 text-center text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            Crear cuenta
          </a>
        </div>
      </section>
    </main>
  );
}
