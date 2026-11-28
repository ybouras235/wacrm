import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin";
import { logout } from "@/lib/actions/admin";
import { AdminNav } from "@/components/admin/admin-nav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  return (
    <div className="md:grid md:min-h-svh md:grid-cols-[240px_1fr]">
      <aside className="border-b border-line bg-cream md:sticky md:top-0 md:h-svh md:border-b-0 md:border-r">
        <div className="flex h-full flex-col p-5">
          <Link href="/admin" className="font-serif text-2xl uppercase tracking-[0.08em]">
            Back-office
          </Link>
          <AdminNav />
          <div className="mt-auto hidden space-y-3 border-t border-line pt-5 text-xs md:block">
            <p className="truncate text-taupe">{email}</p>
            <Link href="/" target="_blank" className="block underline underline-offset-4">
              Voir le site ↗
            </Link>
            <form action={logout}>
              <button type="submit" className="underline underline-offset-4">
                Se déconnecter
              </button>
            </form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 px-5 py-8 md:px-8 md:py-10">{children}</div>
    </div>
  );
}
