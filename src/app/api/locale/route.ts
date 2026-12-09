import { NextRequest, NextResponse } from "next/server";
import { countryFromHeaders, currencyForCountry, getRates } from "@/lib/currency";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const override = request.nextUrl.searchParams.get("currency")?.toUpperCase();
  const detectedCountry = countryFromHeaders(request.headers);
  const detectedCurrency = currencyForCountry(detectedCountry);
  const currency = override && ["EUR", "USD", "GBP", "NGN", "CAD", "AUD"].includes(override)
    ? override
    : detectedCurrency;
  const rates = await getRates();

  return NextResponse.json(
    { country: detectedCountry, detectedCurrency, currency, rates },
    { headers: { "Cache-Control": "private, max-age=300" } },
  );
}
