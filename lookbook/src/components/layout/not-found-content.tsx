import { ButtonLink } from "@/components/ui/button";

export function NotFoundContent() {
  return (
    <div className="container-editorial flex min-h-[80svh] flex-col justify-center pt-[var(--header-h)]">
      <p className="eyebrow">Erreur 404</p>
      <h1 className="mt-6 text-6xl md:text-8xl">Cette page s&apos;est égarée.</h1>
      <p className="mt-6 max-w-md text-taupe">Elle a peut-être changé d&apos;adresse, ou la pièce n&apos;est plus présentée.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/lookbook">Explorer le lookbook</ButtonLink>
        <ButtonLink href="/" variant="secondary">
          Accueil
        </ButtonLink>
      </div>
    </div>
  );
}
