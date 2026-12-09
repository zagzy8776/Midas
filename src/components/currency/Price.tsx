"use client";

import { formatPrice } from "@/lib/money";
import { useCurrency } from "./CurrencyProvider";

export default function Price({
  amount,
  currency,
  className,
}: {
  amount: number;
  currency?: string | null;
  className?: string;
}) {
  const { currency: displayCurrency, convert } = useCurrency();
  const converted = convert(amount, currency || "EUR");
  return <span className={className}>{formatPrice(converted, displayCurrency)}</span>;
}
