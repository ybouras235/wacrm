"use client";

import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";
import { whatsappContactUrl } from "@/lib/share";
import { cn } from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/icons";

/** Floating WhatsApp contact (brief §8.4). */
export function WhatsAppFab({ phone, brandName }: { phone: string; brandName: string }) {
  const pathname = usePathname();
  // The lookbook has its own contextual WhatsApp call-to-action.
  if (pathname.startsWith("/lookbook")) return null;
  return (
    <a
      href={whatsappContactUrl(phone, `Bonjour ${brandName}, j'aimerais avoir des informations.`)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("whatsapp_click", { from: "fab" })}
      aria-label="Nous écrire sur WhatsApp"
      className="fixed bottom-5 right-5 z-30 grid size-14 place-items-center rounded-full bg-ink text-cream shadow-[0_10px_30px_-10px_rgba(43,38,34,0.6)] transition-transform hover:scale-105 md:bottom-8 md:right-8"
    >
      <WhatsAppIcon width={24} height={24} />
    </a>
  );
}

/** Inline WhatsApp link pre-filled with a product or look name. */
export function WhatsAppLink({
  phone,
  message,
  context,
  className,
  children,
}: {
  phone: string;
  message: string;
  context: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={whatsappContactUrl(phone, message)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("whatsapp_click", { from: context })}
      className={cn(className)}
    >
      {children}
    </a>
  );
}
