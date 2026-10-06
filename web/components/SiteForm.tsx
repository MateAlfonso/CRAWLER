"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CodeEditorField } from "@/components/CodeEditorField";
import { FREQUENCY_OPTIONS, type CreateSiteInput } from "@/lib/types";

const DEFAULT_EXTRACTION_SCRIPT = `function extract(request, response) {
  let $ = ... // cargar response con Cheerio
  return [{
    name: $('title').text(),
    url: request.url,
    description: $('meta[name="description"]').attr('content') || $('p').text()
  }];
}`;

export const DEFAULT_SITE_VALUES: CreateSiteInput = {
  name: "",
  url: "",
  depth: 2,
  frequency: 24,
  active: true,
  extractionScript: DEFAULT_EXTRACTION_SCRIPT,
  pageResolverScript: "",
  accountId: "account-id-placeholder",
};

type SiteFormErrors = Partial<Record<keyof CreateSiteInput, string>>;

type SiteFormProps = {
  title: string;
  submitLabel: string;
  initialValues?: CreateSiteInput;
  onSubmit: (input: CreateSiteInput) => void;
};

export function SiteForm({ title, submitLabel, initialValues, onSubmit }: SiteFormProps) {
  // TODO (Mateo): reemplazar por un useState<CreateSiteInput> que arranque
  // con initialValues (edición) o con DEFAULT_SITE_VALUES (alta).
  const values: CreateSiteInput = initialValues ?? DEFAULT_SITE_VALUES;

  // TODO (Mateo): actualizar `values` sin mutarlo (como en updateSite).
  function setField<K extends keyof CreateSiteInput>(field: K, value: CreateSiteInput[K]) {}

  // TODO (Mateo): llenar con el mensaje de error de cada campo inválido.
  const errors: SiteFormErrors = {};

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO (Mateo): validar `values`; si está todo bien, llamar a onSubmit(values).
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-full flex-col">
      <header className="border-b border-gray-200 bg-white px-8 py-6">
        <Link
          href="/sites"
          className="flex w-fit items-center gap-1 text-xs text-gray-500 hover:text-gray-800"
        >
          <ChevronLeft className="size-3.5" />
          Volver al Dashboard
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-gray-500">
          Configurá los parámetros generales y los scripts de extracción para este sitio.
        </p>
      </header>

      <div className="grid flex-1 items-start gap-6 px-8 py-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <Card title="Información del sitio">
            <Field label="Nombre del sitio" htmlFor="site-name" error={errors.name}>
              <input
                id="site-name"
                value={values.name}
                onChange={event => setField("name", event.target.value)}
                placeholder="Hacker News"
                className={inputClass(errors.name)}
              />
            </Field>
            <Field label="URL del sitio" htmlFor="site-url" error={errors.url}>
              <input
                id="site-url"
                type="url"
                value={values.url}
                onChange={event => setField("url", event.target.value)}
                placeholder="https://news.ycombinator.com"
                className={inputClass(errors.url)}
              />
            </Field>
          </Card>

          <Card title="Parámetros de crawling">
            <Field label="Niveles a inspeccionar" htmlFor="site-depth" error={errors.depth}>
              <div className="flex items-center gap-3">
                <input
                  id="site-depth"
                  type="number"
                  min={1}
                  value={values.depth}
                  onChange={event => setField("depth", Number(event.target.value))}
                  className={`${inputClass(errors.depth)} w-20`}
                />
                <span className="text-sm text-gray-500">niveles de profundidad máxima</span>
              </div>
            </Field>
            <Field label="Frecuencia de ejecución" htmlFor="site-frequency" error={errors.frequency}>
              <select
                id="site-frequency"
                value={values.frequency}
                onChange={event => setField("frequency", Number(event.target.value))}
                className={inputClass(errors.frequency)}
              >
                {FREQUENCY_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={values.active}
                onChange={event => setField("active", event.target.checked)}
                className="mt-0.5 size-4 accent-green-600"
              />
              <span>
                <span className="block text-sm font-medium text-gray-800">Sitio activo</span>
                <span className="block text-xs text-gray-500">
                  Si está inactivo, el crawler no lo visita.
                </span>
              </span>
            </label>
          </Card>
        </div>

        <Card title="Scripts de extracción">
          <p className="-mt-2 text-xs text-gray-500">
            Se ejecutan sobre cada página crawleada.
          </p>
          <CodeEditorField
            label="Document Extractor"
            filename="extractor.js"
            required
            value={values.extractionScript}
            onChange={value => setField("extractionScript", value)}
            error={errors.extractionScript}
          />
          <CodeEditorField
            label="Page Resolver"
            filename="resolver.js"
            value={values.pageResolverScript ?? ""}
            onChange={value => setField("pageResolverScript", value)}
            error={errors.pageResolverScript}
          />
        </Card>
      </div>

      <footer className="sticky bottom-0 flex justify-end gap-3 border-t border-gray-200 bg-white px-8 py-4">
        <Link
          href="/sites"
          className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          className="rounded-full bg-green-300 px-5 py-2 text-sm font-semibold text-green-950 hover:bg-green-400"
        >
          {submitLabel}
        </button>
      </footer>
    </form>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">{title}</h2>
      {children}
    </section>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-gray-800">
        {label}
      </label>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function inputClass(error?: string) {
  return `w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:ring-2 ${
    error
      ? "border-red-500 focus:ring-red-100"
      : "border-gray-300 focus:border-green-500 focus:ring-green-100"
  }`;
}
