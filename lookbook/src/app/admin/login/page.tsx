import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/admin";
import { LoginForm } from "@/components/admin/login-form";

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  if (await getAdminSession()) redirect("/admin");
  const { next } = await searchParams;
  return (
    <div className="grid min-h-svh place-items-center px-5">
      <div className="w-full max-w-sm">
        <p className="eyebrow">Back-office</p>
        <h1 className="mt-4 text-5xl">Connexion</h1>
        <LoginForm next={next ?? "/admin"} />
      </div>
    </div>
  );
}
