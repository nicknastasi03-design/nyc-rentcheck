import { NextRequest, NextResponse } from "next/server";
import { pickAddress, outsideNyc, NO_ADDRESS, OUTSIDE_NYC } from "@/lib/address";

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

  if (outsideNyc(address)) {
    return NextResponse.json({ error: OUTSIDE_NYC }, { status: 404 });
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
    const rawBin = feat.properties.addendum?.pad?.bin;
    const bin = /^[1-5]0{6}$/.test(rawBin ?? "") ? undefined : rawBin; // 1000000 and the like mean no known building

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

    const yearBuilt = Number(pluto?.yearbuilt) || null;
    // Only a real 0 may read as "no homes": a missing, blank or unreadable count stays unknown.
    const units = pluto?.unitsres?.trim() ? Number(pluto.unitsres) : NaN;
    const unitsRes = Number.isInteger(units) && units >= 0 ? units : null;
    const numFloors = pluto?.numfloors ? Number(pluto.numfloors) : null;
    const bldgClass = pluto?.bldgclass || null;
    const ownerName = pluto?.ownername || null;

    let status: "likely" | "check" | "unlikely" = "check";
    let verdict = "Check tax abatement and DHCR history";
    let explanation =
      "Could not confirm pre-1974 stabilization from PLUTO alone. Request your official rent history from NY HCR.";

    if (yearBuilt && unitsRes !== null) {
      const facts = `Built in ${yearBuilt} with ${unitsRes} residential unit${unitsRes === 1 ? "" : "s"}.`;
      if (unitsRes === 0) {
        verdict = "No apartments listed in city records";
        explanation = `City property records list no homes in this building. Check that the address is right, then ask NY HCR for your rent history.`;
      } else if (yearBuilt < 1974 && unitsRes >= 6) {
        status = "likely";
        verdict = "Likely rent-stabilized (pre-1974, 6+ units)";
        explanation =
          yearBuilt < 1947
            ? `${facts} In a building from before February 1947 with 6 or more units, tenants who moved in after June 30, 1971 are generally rent-stabilized. Someone living there continuously since before July 1, 1971 may be rent controlled instead. An apartment or building may also have been legally deregulated, for example by a co-op or condo conversion.`
            : `${facts} Buildings with 6 or more units built from February 1947 through 1973 are generally rent-stabilized, unless an apartment or building was legally deregulated (for example by a co-op or condo conversion).`;
        if (/^(C6|C8|D0|D4|R)/.test(bldgClass || "")) {
          status = "check";
          verdict = "Co-op or condo: check the rent history";
          explanation = `${facts} City records class this building as a co-op or condo. A rent-regulated tenant who lived there before a non-eviction conversion and did not buy stays regulated. Other apartments may not be. Your rent history from NY HCR settles it.`;
        }
      } else if (yearBuilt >= 1974 && unitsRes >= 3) {
        verdict = "Built 1974 or later: check for tax breaks";
        explanation = `${facts} A building this new with 3 or more units can be rent-stabilized if it got special tax benefits such as 421-a or J-51, generally while they last. This check does not see tax benefits.`;
      } else {
        status = "unlikely";
        verdict = `Probably not: ${unitsRes} residential unit${unitsRes === 1 ? "" : "s"}`;
        explanation = `${facts} Stabilization generally needs 6 or more units, or 3 or more in a building built or heavily renovated since 1974 with special tax benefits.`;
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
