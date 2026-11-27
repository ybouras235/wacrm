const formatters = new Map<string, Intl.NumberFormat>();

export function formatPrice(amount: number, currency = "EUR", locale = "fr-FR"): string {
  const key = `${locale}:${currency}`;
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
    formatters.set(key, f);
  }
  return f.format(amount);
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
