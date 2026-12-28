import { NextRequest, NextResponse } from "next/server";
import { pickAddress, NO_ADDRESS } from "@/lib/address";

export const maxDuration = 30;

const PLUTO_URL = "https://data.cityofnewyork.us/resource/64uk-42ks.json";
const HPD_REG_URL = "https://data.cityofnewyork.us/resource/tesw-yqqr.json";

async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8500);
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "NYCRentCheck/1.0" },
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: NextRequest) {
  const address = request.nextUrl.searchParams.get("address")?.trim();
  if (!address) {
    return NextResponse.json({ error: "Enter an NYC address." }, { status: 400 });
  }

  try {
    const geo = await fetchJson<{
      features?: Array<{
        properties?: {
          label?: string;
          borough?: string;
          postalcode?: string;
          addendum?: { pad?: { bbl?: string; bin?: string } };
        };
      }>;
    }>(`https://geosearch.planninglabs.nyc/v2/search?text=${encodeURIComponent(address)}&size=10`);

    const feat = pickAddress(address, geo.features);
    if (!feat?.properties?.label) {
      return NextResponse.json({ error: NO_ADDRESS }, { status: 404 });
    }

    const bbl = feat.properties.addendum?.pad?.bbl;
    const bin = feat.properties.addendum?.pad?.bin;

    const [plutoRes, hpdRes] = await Promise.allSettled([
      bbl
        ? fetchJson<Array<Record<string, string>>>(
            `${PLUTO_URL}?$where=${encodeURIComponent(`bbl=${Number(bbl)}`)}&$limit=1`
          )
        : Promise.resolve([]),
      bin
        ? fetchJson<Array<Record<string, string>>>(
            `${HPD_REG_URL}?$where=${encodeURIComponent(`bin='${bin}'`)}&$limit=1`
          )
        : Promise.resolve([]),
    ]);

    const pluto = plutoRes.status === "fulfilled" ? plutoRes.value[0] : undefined;
    const hpd = hpdRes.status === "fulfilled" ? hpdRes.value[0] : undefined;

    const yearBuilt = pluto?.yearbuilt ? Number(pluto.yearbuilt) : null;
    const unitsRes = pluto?.unitsres ? Number(pluto.unitsres) : null;
    const numFloors = pluto?.numfloors ? Number(pluto.numfloors) : null;
    const bldgClass = pluto?.bldgclass || null;
    const ownerName = pluto?.ownername || null;

    let status: "likely" | "check" | "unlikely" = "check";
    let verdict = "Check Tax Abatement / DHCR History";
    let explanation =
      "Could not confirm pre-1974 stabilization from PLUTO alone. Request your official rent history from NY HCR.";

    if (yearBuilt && unitsRes !== null) {
      if (yearBuilt > 0 && yearBuilt < 1974 && unitsRes >= 6) {
        status = "likely";
        verdict = "Likely Rent-Stabilized (Pre-1974, 6+ Units)";
        explanation = `Built in ${yearBuilt} with ${unitsRes} residential units. Buildings in NYC built before 1974 with 6+ units are generally covered by Rent Stabilization unless legally deregulated (e.g., co-op/condo conversion).`;
      } else if (yearBuilt >= 1974 && unitsRes >= 6) {
        status = "check";
        verdict = "Post-1974 Building: Check 421-a / J-51 Tax Breaks";
        explanation = `Built in ${yearBuilt} with ${unitsRes} residential units. Not pre-1974 stabilized, but many post-1974 buildings are temporarily rent-stabilized under 421-a or J-51 tax abatements.`;
      } else {
        status = "unlikely";
        verdict = `Fewer Than 6 Units (${unitsRes} Residential Units)`;
        explanation = `Built in ${yearBuilt} with ${unitsRes} residential unit${unitsRes === 1 ? "" : "s"}. Buildings with under 6 units are usually market-rate unless they received J-51 or 421-a tax benefits.`;
      }
    }

    const feedsOk = {
      pluto: plutoRes.status === "fulfilled",
      hpd: hpdRes.status === "fulfilled",
    };

    return NextResponse.json(
      {
        address: feat.properties.label,
        borough: feat.properties.borough || "NYC",
        bbl: bbl || null,
        bin: bin || null,
        yearBuilt,
        unitsRes,
        numFloors,
        bldgClass,
        ownerName,
        hpdRegistered: Boolean(hpd),
        hpdRegEnd: hpd?.registrationenddate?.slice(0, 10) || null,
        status,
        verdict,
        explanation,
        feedsOk,
      },
      {
        headers: {
          "Cache-Control":
            feedsOk.pluto && feedsOk.hpd
              ? "public, s-maxage=3600, stale-while-revalidate=7200"
              : "no-store",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lookup failed" },
      { status: 500 }
    );
  }
}
