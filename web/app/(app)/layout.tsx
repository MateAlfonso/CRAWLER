import { redirect } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { auth0 } from "@/lib/auth0";
import { SitesProvider } from "@/lib/sites-context";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth0.getSession();
  if (!session) redirect("/login");

  const { name, email } = session.user;
  const returnTo = encodeURIComponent(`${process.env.APP_BASE_URL}/login`);

  return (
    <SitesProvider>
      <Sidebar
        name={name ?? email ?? "Usuario"}
        email={email ?? ""}
        logoutHref={`/auth/logout?returnTo=${returnTo}`}
      />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </SitesProvider>
  );
}
