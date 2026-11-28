import SiteLayout from "./(site)/layout";
import { NotFoundContent } from "@/components/layout/not-found-content";

/** Unmatched URLs: render the 404 inside the regular site chrome. */
export default function GlobalNotFound() {
  return (
    <SiteLayout>
      <NotFoundContent />
    </SiteLayout>
  );
}
