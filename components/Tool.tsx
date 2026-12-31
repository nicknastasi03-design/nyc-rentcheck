"use client";

import { BASE } from "@/lib/base";
import { steadyFetch } from "@/lib/load";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import GetHelp from "@/components/GetHelp";
import MotionShell from "@/components/MotionShell";
import ToolModel, { ToolLcd } from "@/components/ToolModel";
import { nice, niceAddress } from "@/lib/names";
import {
  ArrowUpRight,
  Building,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Loader2,
  Search,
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
    <div className="min-h-screen overflow-x-hidden">
      <MotionShell />
      
      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
        <section className="nn-hero">
          <div className="space-y-3">
            <div className="text-[0.8125rem] font-semibold text-[var(--c-accent)]">
              NYC rent stabilization check
            </div>
            <h1 data-reveal-text className="dk-display text-[2.6rem] font-semibold text-[var(--c-ink)] sm:text-5xl">
              <span className="line-mask">
                <span className="reveal-item">Is your apartment</span>
              </span>{" "}
              <span className="line-mask">
                <span className="reveal-item">rent-stabilized?</span>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--c-muted)]">
              Usually yes if the building has 6 or more apartments and was built before 1974, with exceptions.
              Type your address to see both numbers. Your rent history from the state confirms it.
            </p>
          </div>

          <ToolModel slug="rent" />
          <div className="nn-deck">
            {loading ? (
              <ToolLcd value="Checking" note="Type an address to check it" busy />
            ) : !report ? (
              <ToolLcd value="Which building?" note="Type an address to check it" />
            ) : report.feedsOk?.pluto === false ? (
              <ToolLcd label={niceAddress(report.address)} value="Not available" note="City records didn't load. Try again." />
            ) : report.unitsRes === 0 ? (
              <ToolLcd label={niceAddress(report.address)} value="No homes listed" note="in city records for this address" />
            ) : (
              <ToolLcd label={niceAddress(report.address)} value={{ likely: "Likely", check: "Maybe", unlikely: "Unlikely" }[report.status]} note={report.status === "check" ? "Could be rent-stabilized" : "to be rent-stabilized"} />
            )}
            <div className="nn-ctl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                lookup(query);
              }}
              className="nn-field"
            >
              <Search className="ml-2.5 h-4 w-4 shrink-0 text-[var(--c-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter NYC street address..."
                aria-label="NYC street address"
                className="w-full bg-transparent py-2 text-sm text-[var(--c-ink)] placeholder-[var(--c-subtle)] outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                data-magnetic="0.28"
                className="shrink-0 rounded-lg nn-key px-4 py-2 text-[0.8125rem] font-semibold text-[var(--c-surface)] hover:opacity-90 disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Check"}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => lookup(p)}
                  className="nn-k"
                >
                  {p.replace(", Brooklyn, NY", " · BK").replace(", Bronx, NY", " · BX").replace(", New York, NY", "")}
                </button>
              ))}
            </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="nn-note mt-6 bg-[var(--c-bad-soft)] p-4 text-sm text-[var(--c-bad)]">
            {error}
          </div>
        )}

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
          <section
            aria-live="polite"
            aria-busy={loading}
            className="nn-sheet mt-10 space-y-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--c-border)] pb-4">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold ${
                    report.status === "likely"
                      ? "text-[var(--c-accent)]"
                      : report.status === "check"
                      ? "text-[var(--c-warn)]"
                      : "text-[var(--c-muted)]"
                  }`}
                >
                  {report.status === "likely" ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <HelpCircle className="h-4 w-4" />
                  )}
                  {report.feedsOk?.pluto === false ? "Building data unavailable" : report.verdict}
                </span>
                <h2 className="dk-display mt-1.5 text-2xl font-semibold text-[var(--c-ink)]">
                  {niceAddress(report.address)}
                </h2>
              </div>
              {report.bbl && (
                <span className="rounded bg-[var(--c-surface-2)] px-2.5 py-1 text-[0.8125rem] text-[var(--c-muted)]">
                  BBL {report.bbl}
                </span>
              )}
            </div>

            {report.feedsOk?.pluto !== false && (
              <p className="text-sm leading-relaxed text-[var(--c-muted)]">{report.explanation}</p>
            )}

            <div className="grid grid-cols-2 border-y border-[var(--c-border)] sm:grid-cols-4">
              <div className="py-4 pr-4">
                <div className="text-[0.8125rem] text-[var(--c-muted)]">Year built</div>
                <div className="mt-1 text-xl font-semibold tabular-nums">{report.feedsOk?.pluto === false ? "n/a" : report.yearBuilt ?? "n/a"}</div>
              </div>
              <div className="py-4 pr-4">
                <div className="text-[0.8125rem] text-[var(--c-muted)]">Res. units</div>
                <div className="mt-1 text-xl font-semibold tabular-nums">{report.feedsOk?.pluto === false ? "n/a" : report.unitsRes ?? "n/a"}</div>
              </div>
              <div className="py-4 pr-4">
                <div className="text-[0.8125rem] text-[var(--c-muted)]">Floors / class</div>
                <div className="mt-1 text-xl font-semibold tabular-nums">
                  {report.feedsOk?.pluto === false
                    ? "n/a"
                    : `${report.numFloors ?? "n/a"} ${report.bldgClass ? `(${report.bldgClass})` : ""}`}
                </div>
              </div>
              <div className="py-4 pr-4">
                <div className="text-[0.8125rem] text-[var(--c-muted)]">HPD registered</div>
                <div className="mt-1 text-xl font-bold">{report.feedsOk?.hpd === false || !report.bin ? "n/a" : report.hpdRegistered ? "Yes" : "No"}</div>
              </div>
            </div>

            {report.ownerName && (
              <div className="flex items-center gap-2 text-xs text-[var(--c-muted)]">
                <Building className="h-4 w-4" />
                Recorded owner (PLUTO): <span className="font-semibold text-[var(--c-ink)]">{nice(report.ownerName)}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--c-border)] pt-4">
              <span className="text-xs text-[var(--c-muted)]">
                Want official proof of your apartment&apos;s rent history?
              </span>
              <a
                href="https://portal.hcr.ny.gov/app/ask"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg nn-key px-4 py-2 text-xs font-bold text-[var(--c-surface)] hover:opacity-90"
              >
                Request official NY HCR rent history
                <ExternalLink className="h-3.5 w-3.5" />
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


        <footer className="mt-14 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--c-border)] pt-6 text-xs text-[var(--c-muted)]">
          <span>Built by Drevic. Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=rentcheck"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[var(--c-accent)] hover:underline"
          >
            drevic.com
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </footer>
      </main>
    </div>
  );
}
