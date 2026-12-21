"use client";

import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { LoadError, LoadingMessage } from "@/components/LoadState";
import { api } from "@/lib/api/client";
import { request } from "@/lib/api/request";
import { useLoad } from "@/lib/use-load";

const BUTTON =
  "rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200";

const loadAccount = () => request(api.GET("/accounts/me"));

export function ApiKeyPanel({ searchUrl }: { searchUrl: string }) {
  const { data: account, setData: setAccount, error, reload } = useLoad(loadAccount);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!account) return <LoadingMessage>Cargando API Key…</LoadingMessage>;

  const { apiKey } = account;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(apiKey);
      setNotice("API Key copiada.");
    } catch {
      setNotice("No se pudo copiar: seleccionala a mano.");
    }
  }

  async function handleRegenerate() {
    setConfirming(false);
    try {
      setAccount(await request(api.POST("/accounts/me/regenerate-api-key")));
      setNotice("API Key regenerada. La anterior ya no funciona.");
    } catch (error) {
      setNotice((error as Error).message);
    }
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6 px-8 py-6">
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-medium text-gray-800">Tu API Key</h2>
        <code className="mt-2 block rounded-lg bg-gray-100 px-3 py-2 text-sm break-all">{apiKey}</code>
        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={handleCopy} className={BUTTON}>
            Copiar
          </button>
          <button type="button" onClick={() => setConfirming(true)} className={BUTTON}>
            Regenerar
          </button>
          {notice && (
            <p role="status" className="text-sm text-gray-600">
              {notice}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-medium text-gray-800">Cómo buscar</h2>
        <p className="mt-1 text-sm text-gray-500">
          Devuelve los documentos que contienen todas las palabras, en el último snapshot de cada sitio.
        </p>
        <pre className="mt-3 overflow-x-auto rounded-lg bg-gray-900 p-4 text-xs text-gray-100">
          {`curl "${searchUrl}/search?q=palabra1+palabra2" \\\n  -H "Authorization: ${apiKey}"`}
        </pre>
      </section>

      <ConfirmDialog
        open={confirming}
        title="Regenerar API Key"
        message="Las aplicaciones que usen la actual van a dejar de poder buscar."
        confirmLabel="Regenerar"
        onConfirm={handleRegenerate}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
