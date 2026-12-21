"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CodeEditorField } from "@/components/CodeEditorField";
import { FREQUENCY_OPTIONS, type CreateSiteInput } from "@/lib/types";
import { useState } from "react";

const DEFAULT_EXTRACTION_SCRIPT = `function extract(request, response) {
  const $ = cheerio.load(response.body);
  return [{
    name: $('title').text().trim(),
    url: request.url,
    description: $('meta[property="og:description"]').attr('content') ||
                 $('meta[name="description"]').attr('content') ||
                 $('p').text()
  }];
}`;

const PAGE_RESOLVER_PLACEHOLDER = `// Vacío: se siguen todos los <a href> del mismo sitio.
// Ejemplo:
function pageResolver(request, response) {
  const $ = cheerio.load(response.body);
  const links = [];
  $('nav a').each(function () {
    links.push(this.href);
  });
  return links;
}`;

export const DEFAULT_SITE_VALUES: CreateSiteInput = {
  name: "",
  url: "",
  depth: 2,
  frequency: 24,
  active: true,
  extractionScript: DEFAULT_EXTRACTION_SCRIPT,
  pageResolverScript: "",
};

type SiteFormErrors = Partial<Record<keyof CreateSiteInput, string>>;

type SiteFormProps = {
  title: string;
  submitLabel: string;
  initialValues?: CreateSiteInput;
  takenUrls: string[];
  onSubmit: (input: CreateSiteInput) => Promise<void>;
};

export function SiteForm({ title, submitLabel, initialValues, takenUrls, onSubmit }: SiteFormProps) {
  const [values, setValues] = useState<CreateSiteInput>(initialValues ?? DEFAULT_SITE_VALUES);
  const [errors, setErrors] = useState<SiteFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function setField<K extends keyof CreateSiteInput>(field: K, value: CreateSiteInput[K]) {
    setValues(prev => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newErrors = validate(values, takenUrls);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    setSubmitError(null);
    try {
      await onSubmit(toInput(values));
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "No se pudo guardar el sitio.");
      setSaving(false);
    }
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
            Se ejecutan sobre cada página crawleada. Disponibles: <code>request.url</code>,{" "}
            <code>response.body</code> (HTML) y <code>cheerio</code>.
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
            placeholder={PAGE_RESOLVER_PLACEHOLDER}
            value={values.pageResolverScript ?? ""}
            onChange={value => setField("pageResolverScript", value)}
            error={errors.pageResolverScript}
          />
        </Card>
      </div>

      <footer className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-gray-200 bg-white px-8 py-4">
        {submitError && (
          <p role="alert" className="mr-auto text-sm text-red-600">
            {submitError}
          </p>
        )}
        <Link
          href="/sites"
          className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-green-300 px-5 py-2 text-sm font-semibold text-green-950 hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Guardando…" : submitLabel}
        </button>
      </footer>
    </form>
  );
}

// Al editar, los valores iniciales son un Site completo: nos quedamos solo con
// los campos editables (sin _id, createdAt, etc.).
function toInput(values: CreateSiteInput): CreateSiteInput {
  const { name, url, depth, frequency, extractionScript, pageResolverScript, active } = values;
  return { name, url, depth, frequency, extractionScript, pageResolverScript, active };
}

function validate(values: CreateSiteInput, takenUrls: string[]): SiteFormErrors {
  const errors: SiteFormErrors = {};

  if (values.name.trim() === "") {
    errors.name = "El nombre del sitio es obligatorio.";
  }
  const urlError = validateUrl(values.url, takenUrls);
  if (urlError) {
    errors.url = urlError;
  }
  if (!Number.isInteger(values.depth) || values.depth < 1) {
    errors.depth = "La profundidad debe ser un número entero mayor o igual a 1.";
  }
  if (!FREQUENCY_OPTIONS.some(option => option.value === values.frequency)) {
    errors.frequency = "La frecuencia seleccionada no es válida.";
  }
  if (values.extractionScript.trim() === "") {
    errors.extractionScript = "El script de extracción es obligatorio.";
  }

  return errors;
}

function validateUrl(url: string, takenUrls: string[]): string | undefined {
  if (url.trim() === "") return "La URL del sitio es obligatoria.";

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return "La URL no es válida.";
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return "La URL tiene que empezar con http:// o https://.";
  }
  // URL.parse devuelve null en vez de tirar error si la URL guardada es inválida.
  const takenHrefs = takenUrls.map(taken => URL.parse(taken)?.href);
  if (takenHrefs.includes(parsed.href)) {
    return "La URL ya está siendo utilizada por otro sitio.";
  }
  return undefined;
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
