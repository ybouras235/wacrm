/** Pre-filled WhatsApp conversation with the brand. */
export function whatsappContactUrl(phone: string, message: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export type ShareTarget = "whatsapp" | "facebook" | "pinterest";

export function shareUrl(target: ShareTarget, url: string, text: string, image?: string): string {
  const u = encodeURIComponent(url);
  switch (target) {
    case "whatsapp":
      return `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    case "pinterest":
      return `https://www.pinterest.com/pin/create/button/?url=${u}&description=${encodeURIComponent(text)}${
        image ? `&media=${encodeURIComponent(image)}` : ""
      }`;
  }
}
