import { redirect } from "next/navigation";
import { getLooks } from "@/lib/content/queries";

/** /lookbook opens the first published look. */
export default async function LookbookIndex() {
  const [first] = await getLooks();
  if (!first) redirect("/collections");
  redirect(`/lookbook/${first.slug}`);
}
