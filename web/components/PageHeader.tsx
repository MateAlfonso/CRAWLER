import Link from "next/link";
import { ChevronLeft } from "lucide-react";

type PageHeaderProps = {
  title: string;
  subtitle: string;
  backHref?: string;
  backLabel?: string;
  children?: React.ReactNode;
};

export function PageHeader({ title, subtitle, backHref, backLabel, children }: PageHeaderProps) {
  return (
    <header className="flex items-end justify-between gap-4 border-b border-gray-200 bg-white px-8 py-6">
      <div className="min-w-0">
        {backHref && (
          <Link
            href={backHref}
            className="mb-2 flex w-fit items-center gap-1 text-xs text-gray-500 hover:text-gray-800"
          >
            <ChevronLeft className="size-3.5" />
            {backLabel}
          </Link>
        )}
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 truncate text-sm text-gray-500">{subtitle}</p>
      </div>
      {children}
    </header>
  );
}
