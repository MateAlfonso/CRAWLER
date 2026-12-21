type CodeEditorFieldProps = {
  label: string;
  filename: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
};

export function CodeEditorField({
  label,
  filename,
  required = false,
  placeholder,
  value,
  onChange,
  error,
}: CodeEditorFieldProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-800">{label}</span>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            required ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"
          }`}
        >
          {required ? "Requerido" : "Opcional"}
        </span>
      </div>

      <div className={`overflow-hidden rounded-lg bg-gray-900 ${error ? "ring-2 ring-red-500" : ""}`}>
        <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
          <span className="size-2.5 rounded-full bg-red-400" />
          <span className="size-2.5 rounded-full bg-yellow-400" />
          <span className="size-2.5 rounded-full bg-green-400" />
          <span className="flex-1 text-center font-mono text-xs text-gray-500">{filename}</span>
          <span className="text-xs text-gray-500">JavaScript</span>
        </div>
        <textarea
          value={value}
          onChange={event => onChange(event.target.value)}
          aria-label={label}
          placeholder={placeholder}
          spellCheck={false}
          rows={12}
          className="block w-full resize-y bg-transparent p-4 font-mono text-xs leading-relaxed text-gray-100 outline-none placeholder:text-gray-500"
        />
      </div>

      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}
