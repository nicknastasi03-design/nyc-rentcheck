"use client";

import { BASE } from "@/lib/base";
import { steadyFetch } from "@/lib/load";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import GetHelp from "@/components/GetHelp";
import MotionShell from "@/components/MotionShell";
import ToolModel, { ToolLcd } from "@/components/ToolModel";
import { nice, niceAddress } from "@/lib/names";
import {
  CheckCircle2,
  ExternalLink,
  HelpCircle,
} from "lucide-react";

interface RentReport {
  address: string;
  borough: string;
  bbl: string | null;
  bin: string | null;
  yearBuilt: number | null;
  unitsRes: number | null;
  numFloors: number | null;
  bldgClass: string | null;
  ownerName: string | null;
  hpdRegistered: boolean;
  hpdRegEnd: string | null;
  status: "likely" | "check" | "unlikely";
  verdict: string;
  explanation: string;
  feedsOk?: { pluto: boolean; hpd: boolean };
}

const PRESETS = [
  "145 E 16th St, New York, NY",
  "1100 Ocean Ave, Brooklyn, NY",
  "888 Grand Concourse, Bronx, NY",
];

export default function Tool({ children }: { children?: ReactNode }) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<RentReport | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const lookup = useCallback(async (addr: string) => {
    const clean = addr.trim();
    abortRef.current?.abort();
    if (!clean) {
      setReport(null);
      setLoading(false);
      setError("Type a building number and street, like 145 E 16th St, Manhattan.");
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setQuery(clean);
    setLoading(true);
    setError(null);
    try {
      const res = await steadyFetch(`${BASE}/api/rentcheck?address=${encodeURIComponent(clean)}`, {
        signal: controller.signal,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Lookup failed");
      setReport(json as RentReport);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setReport(null); // never leave the last address's results under an error
      setError(e instanceof Error ? e.message : "Failed to check address");
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const addr = new URLSearchParams(window.location.search).get("address");
    if (!addr) return;
    const t = setTimeout(() => lookup(addr), 0);
    return () => clearTimeout(t);
  }, [lookup]);

  return (
    <div className="min-h-screen">
      <MotionShell />

      <main className="mx-auto max-w-5xl px-4 pb-10 sm:px-6">
        <section className="nn-hero">
          <div>
            <h1>Is your apartment rent-stabilized?</h1>
            <p>
              Usually yes if the building has 6 or more apartments and was built before 1974, with exceptions.
              Type your address to see both numbers. Your rent history from the state confirms it.
            </p>
          </div>

          <ToolModel slug="rent" />
          <div className="nn-deck">
            {loading ? (
              <ToolLcd value="Checking" note="Reading city building records" busy />
            ) : error ? (
              <ToolLcd value={query.trim() ? "No answer." : "Which building?"} note={error} />
            ) : !report ? (
              <ToolLcd value="Which building?" note="Type an address to check it" />
            ) : report.feedsOk?.pluto === false ? (
              <ToolLcd label={niceAddress(report.address)} value="Not available" note="City records didn't load. Try again." />
            ) : report.unitsRes === 0 ? (
              <ToolLcd label={niceAddress(report.address)} value="No homes listed" note="in city records for this address" />
            ) : (
              <ToolLcd label={niceAddress(report.address)} value={{ likely: "Likely", check: "Maybe", unlikely: "Unlikely" }[report.status]} note={report.status === "check" ? "Could be rent-stabilized" : "to be rent-stabilized"} share={{ slug: "rent", title: niceAddress(report.address), answer: { likely: "Likely rent-stabilized", check: "Maybe rent-stabilized", unlikely: "Unlikely to be rent-stabilized" }[report.status], notes: ["A read of city building records. Only the rent history from the state can confirm it."], q: `&address=${encodeURIComponent(report.address)}` }} />
            )}
            <div className="nn-ctl">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  lookup(query);
                }}
                className="nn-field"
              >
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Your street address"
                  aria-label="NYC street address"
                  autoComplete="street-address"
                  enterKeyHint="search"
                />
                <button type="submit" disabled={loading} className="nn-key">
                  Check
                </button>
              </form>
              <p role="alert" className="sr-only">{error}</p>

              <p className="nn-label">Or try one of these</p>
              <div className="nn-keys is-list" role="group" aria-label="Example addresses">
                {PRESETS.map((p) => (
                  <button key={p} type="button" onClick={() => lookup(p)} aria-pressed={query === p} className="nn-k">
                    {p.replace(", Brooklyn, NY", ", Brooklyn").replace(", Bronx, NY", ", Bronx").replace(", New York, NY", ", Manhattan")}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {report && report.feedsOk && (!report.feedsOk.pluto || !report.feedsOk.hpd) && (
          <div
            role="status"
            className="nn-note mt-6 bg-[var(--c-warn-soft)] p-4 text-sm text-[var(--c-warn)]"
          >
            Some city data didn&apos;t load (
            {[!report.feedsOk.pluto && "PLUTO building data", !report.feedsOk.hpd && "HPD registration"]
              .filter(Boolean)
              .join(", ")}
            ). Try again in a minute.
          </div>
        )}

        {report && (
          <section aria-live="polite" aria-busy={loading} className="nn-sheet space-y-5">
            <div>
              <h2 className="dk-display text-[2rem]">{niceAddress(report.address)}</h2>
              <p className="mt-2 flex items-center gap-2 text-base font-bold">
                {report.status === "likely" ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <HelpCircle className="h-5 w-5 shrink-0" />}
                {report.feedsOk?.pluto === false ? "Building data unavailable" : report.verdict}
              </p>
            </div>

            {report.feedsOk?.pluto !== false && <p className="max-w-2xl text-base leading-relaxed">{report.explanation}</p>}

            <dl className="grid grid-cols-2 gap-x-5 sm:grid-cols-4">
              {(
                [
                  ["Year built", report.feedsOk?.pluto === false ? "n/a" : report.yearBuilt ?? "n/a"],
                  ["Homes", report.feedsOk?.pluto === false ? "n/a" : report.unitsRes ?? "n/a"],
                  ["Floors and class", report.feedsOk?.pluto === false ? "n/a" : `${report.numFloors ?? "n/a"}${report.bldgClass ? ` (${report.bldgClass})` : ""}`],
                  ["HPD registered", report.feedsOk?.hpd === false || !report.bin ? "n/a" : report.hpdRegistered ? "Yes" : "No"],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="border-t border-[var(--c-border)] py-3">
                  <dt className="text-[0.875rem] text-[var(--c-muted)]">{k}</dt>
                  <dd className="text-[1.75rem] leading-tight font-extrabold tabular-nums [font-stretch:80%]">{v}</dd>
                </div>
              ))}
            </dl>

            {(report.ownerName || report.bbl) && (
              <div className="border-t border-[var(--c-border)] pt-3 text-[0.875rem] text-[var(--c-muted)]">
                {report.ownerName && <p>Recorded owner (PLUTO): <span className="font-bold text-[var(--c-ink)]">{nice(report.ownerName)}</span></p>}
                {report.bbl && <p>Tax lot (BBL) {report.bbl}</p>}
              </div>
            )}

            <div className="border-t border-[var(--c-border)] pt-4">
              <p className="mb-3 text-base font-medium">Want official proof of your apartment&apos;s rent history?</p>
              <a
                href="https://portal.hcr.ny.gov/app/ask"
                target="_blank"
                rel="noreferrer"
                className="nn-key inline-flex min-h-13 items-center gap-2 rounded-xl px-5 py-2"
              >
                Request official NY HCR rent history
                <ExternalLink className="h-4 w-4 shrink-0" />
              </a>
            </div>
          </section>
        )}

        <GetHelp
          situation={report && report.feedsOk?.pluto !== false ? (report.status === "unlikely" ? "market" : "status") : undefined}
          why={
            !report || report.feedsOk?.pluto === false
              ? undefined
              : report.status === "likely"
                ? "This building is likely to have stabilized apartments. Your rent history is what proves yours."
                : report.status === "unlikely"
                  ? "This building doesn't look stabilized, so check whether Good Cause Eviction covers you."
                  : undefined
          }
        />

        {children}


        <footer className="mt-14 flex flex-wrap items-center justify-between gap-x-6 border-t border-[var(--c-border)] pt-4 text-[0.875rem] text-[var(--c-muted)]">
          <span>Built by Drevic. Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=rentcheck"
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center font-bold text-[var(--c-ink)] underline underline-offset-4"
          >
            drevic.com
          </a>
        </footer>
      </main>
    </div>
  );
}
