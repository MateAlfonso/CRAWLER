import { ApiKeyPanel } from "@/components/ApiKeyPanel";
import { PageHeader } from "@/components/PageHeader";

export default function AccountPage() {
  return (
    <div className="min-h-full">
      <PageHeader
        title="API Key"
        subtitle="Autoriza las búsquedas sobre los sitios de tu cuenta desde otras aplicaciones."
      />
      {/* Se lee en el servidor, al atender el pedido: no queda fija en el build. */}
      <ApiKeyPanel searchUrl={process.env.SEARCH_URL ?? "http://localhost:3002"} />
    </div>
  );
}
